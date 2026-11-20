const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

const base64url = value => {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

async function getGoogleAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: serviceAccount.token_uri || "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600
  }));
  const unsigned = header + "." + claim;
  const pem = serviceAccount.private_key.replace(/-----BEGIN PRIVATE KEY-----/g, "").replace(/-----END PRIVATE KEY-----/g, "").replace(/\s/g, "");
  const keyBytes = Uint8Array.from(atob(pem), char => char.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", keyBytes, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = unsigned + "." + base64url(signature);
  const response = await fetch(serviceAccount.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion })
  });
  if (!response.ok) throw new Error("Google authentication failed");
  const data = await response.json();
  if (!data.access_token) throw new Error("Google access token missing");
  return data.access_token;
}

async function verifyFirebaseUser(idToken) {
  if (!idToken) return null;
  const response = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyBNlKE-vEu0Ez-fEfVttvL3xAxn0zU4hE4", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken })
  });
  if (!response.ok) return null;
  const data = await response.json();
  const user = Array.isArray(data.users) ? data.users[0] : null;
  if (!user || !user.localId || user.disabled) return null;
  return { uid: user.localId, email: String(user.email || "").trim().toLowerCase(), emailVerified: user.emailVerified === true };
}

function decodeValue(value) {
  if (!value) return null;
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.timestampValue !== undefined) return value.timestampValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.booleanValue !== undefined) return value.booleanValue;
  return null;
}

export async function onRequestPost({ request, env }) {
  try {
    const requestUrl = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (!origin) return json({ error: "Request origin could not be verified." }, 403);
    const originUrl = new URL(origin);
    const allowedHosts = new Set(["mctui.pages.dev", "mctofficial.com", "www.mctofficial.com"]);
    if (originUrl.protocol !== "https:" || !allowedHosts.has(originUrl.hostname) || originUrl.host !== requestUrl.host) {
      return json({ error: "Request origin is not allowed." }, 403);
    }
    if (!env.FIREBASE_SERVICE_ACCOUNT) return json({ error: "Project tracking is not configured yet." }, 503);
    if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ error: "Invalid request format." }, 415);
    const data = await request.json();
    const user = await verifyFirebaseUser(String(data.idToken || ""));
    if (!user) return json({ error: "Please sign in again to view your projects." }, 401);

    let serviceAccount;
    try { serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT); }
    catch { return json({ error: "Secure project tracking is not configured correctly." }, 503); }
    if (serviceAccount.project_id !== "mct-project-hub" || !serviceAccount.client_email || !serviceAccount.private_key) {
      return json({ error: "Firebase service account configuration is invalid." }, 503);
    }

    const accessToken = await getGoogleAccessToken(serviceAccount);
    const queryUrl = "https://firestore.googleapis.com/v1/projects/mct-project-hub/databases/(default)/documents:runQuery";
    const filters = [{
      fieldFilter: {
        field: { fieldPath: "userId" },
        op: "EQUAL",
        value: { stringValue: user.uid }
      }
    }];
    // A separately verified account using the original submission email can also find the project.
    // Admin-edited contact email is deliberately not used as an ownership field.
    if (user.emailVerified && user.email) {
      filters.push({
        fieldFilter: {
          field: { fieldPath: "submittedEmail" },
          op: "EQUAL",
          value: { stringValue: user.email }
        }
      });
    }
    const queryResponse = await fetch(queryUrl, {
      method: "POST",
      headers: { "Authorization": "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "projects" }],
          where: filters.length === 1 ? filters[0] : {
            compositeFilter: { op: "OR", filters }
          }
        }
      })
    });
    if (!queryResponse.ok) return json({ error: "Could not retrieve your project records. Please try again later." }, 502);
    const rows = await queryResponse.json();
    const uniqueDocuments = new Map();
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row.document) continue;
      const doc = row.document;
      const fields = doc.fields || {};
      const item = {};
      for (const [key, value] of Object.entries(fields)) item[key] = decodeValue(value);
      item.projectId = doc.name.split("/").pop();
      uniqueDocuments.set(item.projectId, item);
    }
    const projects = Array.from(uniqueDocuments.values())
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

    return json({ success: true, projects });
  } catch {
    return json({ error: "Something went wrong while loading your projects. Please try again." }, 500);
  }
}
