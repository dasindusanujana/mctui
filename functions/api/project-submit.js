const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

const base64url = (value) => {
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
  const pem = serviceAccount.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");
  const binary = Uint8Array.from(atob(pem), (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    binary,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = unsigned + "." + base64url(signature);
  const tokenResponse = await fetch(serviceAccount.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  if (!tokenResponse.ok) throw new Error("Google authentication failed");
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) throw new Error("Google access token missing");
  return tokenData.access_token;
}

async function verifyFirebaseUser(idToken) {
  if (!idToken) return null;
  const response = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyBNlKE-vEu0Ez-fEfVttvL3xAxn0zU4hE4", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken })
  });
  if (!response.ok) return null;
  const result = await response.json();
  const user = Array.isArray(result.users) ? result.users[0] : null;
  if (!user || !user.localId || user.disabled) return null;
  return { uid: user.localId, email: user.email || "", emailVerified: user.emailVerified === true };
}

async function verifyTurnstile(secret, token, remoteIp, expectedHostname) {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true && result.hostname === expectedHostname;
}

export async function onRequestPost({ request, env }) {
  try {
    const requestUrl = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (!origin) return json({ error: "Request origin could not be verified." }, 403);
    const originUrl = new URL(origin);
    const allowedHosts = new Set(["mctofficial.pages.dev", "mctui.pages.dev", "mctofficial.com", "www.mctofficial.com"]);
    if (originUrl.protocol !== "https:" || !allowedHosts.has(originUrl.hostname) || originUrl.host !== requestUrl.host) {
      return json({ error: "Request origin is not allowed." }, 403);
    }

    if (!env.FIREBASE_SERVICE_ACCOUNT || !env.TURNSTILE_SECRET_KEY) {
      return json({ error: "Secure submission is not configured yet." }, 503);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.includes("application/json")) return json({ error: "Invalid request format." }, 415);

    const data = await request.json();
    const projectName = String(data.projectName || "").trim();
    const projectType = String(data.projectType || "").trim();
    const webPackage = String(data.webPackage || "").trim();
    const description = String(data.description || "").trim();
    const yourName = String(data.yourName || "").trim();
    const phone = String(data.phone || "").trim();
    const nic = String(data.nic || "").trim();
    const turnstileToken = String(data.turnstileToken || "").trim();
    const idToken = String(data.idToken || "").trim();

    if (!projectName || projectName.length > 100 ||
        !["Website", "Windows App"].includes(projectType) ||
        !description || description.length > 1500 ||
        description.split(/\s+/).length > 200 ||
        !yourName || yourName.length > 100 ||
        !phone || phone.length > 20 ||
        nic.length > 20 ||
        (projectType === "Website" && !["Starter Website", "Business Pro", "Enterprise", "Custom Solution"].includes(webPackage)) ||
        (projectType !== "Website" && webPackage)) {
      return json({ error: "Please check the form details and try again." }, 400);
    }
    if (!idToken) return json({ error: "Please sign in with your MCT account before submitting." }, 401);
    const authenticatedUser = await verifyFirebaseUser(idToken);
    if (!authenticatedUser) return json({ error: "Your sign-in session is invalid or expired. Please sign in again." }, 401);\n    if (!authenticatedUser.emailVerified) return json({ error: "Email verification is required before you can submit a project. Please verify your email address and sign in again." }, 403);
    if (!turnstileToken) return json({ error: "Please complete the security verification." }, 400);

    const verified = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, request.headers.get("CF-Connecting-IP"), requestUrl.hostname);
    if (!verified) return json({ error: "Security verification failed. Please try again." }, 400);

    let serviceAccount;
    try {
      serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
    } catch {
      return json({ error: "Secure submission is not configured correctly." }, 503);
    }
    if (serviceAccount.project_id !== "mct-project-hub" || !serviceAccount.client_email || !serviceAccount.private_key) {
      return json({ error: "Secure account configuration is invalid." }, 503);
    }

    const accessToken = await getGoogleAccessToken(serviceAccount);
    const random = new Uint8Array(12);
    crypto.getRandomValues(random);
    const randomCode = Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
    const trackingCode = "MCT-" + new Date().getUTCFullYear() + "-" + randomCode;
    const documentId = crypto.randomUUID().replace(/-/g, "");
    const fields = {
      projectName: { stringValue: projectName },
      projectType: { stringValue: projectType },
      description: { stringValue: description },
      yourName: { stringValue: yourName },
      phone: { stringValue: phone },
      trackingCode: { stringValue: trackingCode },
      userId: { stringValue: authenticatedUser.uid },
      userEmail: { stringValue: authenticatedUser.email },
      submittedEmail: { stringValue: authenticatedUser.email },
      status: { stringValue: "New" },
      createdAt: { timestampValue: new Date().toISOString() }
    };
    if (webPackage) fields.webPackage = { stringValue: webPackage };
    if (nic) fields.nic = { stringValue: nic };

    const firestoreUrl = "https://firestore.googleapis.com/v1/projects/mct-project-hub/databases/(default)/documents/projects?documentId=" + documentId;
    const saveResponse = await fetch(firestoreUrl, {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + accessToken,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ fields })
    });
    if (!saveResponse.ok) {
      return json({ error: "We could not save your enquiry right now. Please try again later." }, 502);
    }

    return json({ success: true, trackingCode });
  } catch {
    return json({ error: "Something went wrong while submitting your project. Please try again." }, 500);
  }
}