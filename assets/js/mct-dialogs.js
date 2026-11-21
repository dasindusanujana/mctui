(() => {
  "use strict";
  if (window.MCTDialog) return;

  const styles = `
    #mctDialogRoot{--mct-blue:#155eef;--mct-ink:#10264b;position:relative;z-index:2147483000}
    #mctDialogRoot dialog{width:min( min(92vw, 440px), 440px);max-width:92vw;padding:0;border:1px solid rgba(20,45,85,.12);border-radius:22px;background:#fff;color:var(--mct-ink);box-shadow:0 28px 90px rgba(5,22,52,.28);font-family:inherit;overflow:hidden}
    #mctDialogRoot dialog::backdrop{background:rgba(5,16,36,.58);backdrop-filter:blur(5px)}
    .mct-dialog-card{padding:26px}
    .mct-dialog-mark{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:#edf3ff;color:var(--mct-blue);font-size:21px;font-weight:800;margin-bottom:18px}
    .mct-dialog-eyebrow{margin:0 0 7px;color:#6680a8;font-size:10px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
    .mct-dialog-title{margin:0;color:#10264b;font-size:21px;line-height:1.25;font-weight:750}
    .mct-dialog-message{margin:11px 0 0;color:#52627b;font-size:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
    .mct-dialog-input{box-sizing:border-box;width:100%;margin-top:18px;padding:13px 14px;border:1px solid #d8e1ef;border-radius:12px;background:#f9fbff;color:#10264b;font:inherit;outline:none}
    .mct-dialog-input:focus{border-color:#155eef;box-shadow:0 0 0 3px rgba(21,94,239,.12)}
    .mct-dialog-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:25px}
    .mct-dialog-btn{min-height:43px;padding:0 19px;border:1px solid #dce4f0;border-radius:999px;background:#fff;color:#34445e;font:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:transform .18s,background .18s,box-shadow .18s}
    .mct-dialog-btn:hover{transform:translateY(-1px);background:#f5f8fd}
    .mct-dialog-btn-primary{border-color:#155eef;background:#155eef;color:#fff;box-shadow:0 7px 18px rgba(21,94,239,.2)}
    .mct-dialog-btn-primary:hover{background:#0d4ed3}
    .mct-dialog-btn-danger{border-color:#d92d20;background:#d92d20;color:#fff}
    @media(max-width:480px){#mctDialogRoot dialog{border-radius:18px}.mct-dialog-card{padding:22px}.mct-dialog-title{font-size:19px}.mct-dialog-actions{display:grid;grid-template-columns:1fr 1fr}.mct-dialog-btn{padding:0 12px}}
    @media(prefers-reduced-motion:no-preference){#mctDialogRoot dialog[open]{animation:mctDialogIn .2s ease-out}@keyframes mctDialogIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}}
  `;
  const style = document.createElement("style");
  style.id = "mct-dialog-styles";
  style.textContent = styles;
  document.head.append(style);

  const root = document.createElement("div");
  root.id = "mctDialogRoot";
  root.innerHTML = '<dialog aria-labelledby="mctDialogTitle" aria-describedby="mctDialogMessage"><div class="mct-dialog-card"><div class="mct-dialog-mark" aria-hidden="true">M</div><p class="mct-dialog-eyebrow">MCT CORPORATION</p><h2 class="mct-dialog-title" id="mctDialogTitle"></h2><p class="mct-dialog-message" id="mctDialogMessage"></p><input class="mct-dialog-input" id="mctDialogInput" hidden><div class="mct-dialog-actions" id="mctDialogActions"></div></div></dialog>';
  document.body.append(root);

  const dialog = root.querySelector("dialog");
  const title = root.querySelector("#mctDialogTitle");
  const message = root.querySelector("#mctDialogMessage");
  const input = root.querySelector("#mctDialogInput");
  const actions = root.querySelector("#mctDialogActions");
  let settle = null;
  let currentKind = "alert";
  function finish(value) {
    if (!dialog.open) return;
    dialog.close();
    const callback = settle;
    settle = null;
    if (callback) callback(value);
  }
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    finish(currentKind === "confirm" ? false : null);
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog && currentKind !== "alert") finish(currentKind === "confirm" ? false : null);
  });

  function open({kind="alert", text="", heading, defaultValue="", placeholder=""}={}) {
    return new Promise(resolve => {
      settle = resolve;
      currentKind = kind;
      title.textContent = heading || (kind === "confirm" ? "Are you sure?" : kind === "prompt" ? "Enter a value" : "Notice");
      message.textContent = String(text ?? "");
      input.hidden = kind !== "prompt";
      input.value = kind === "prompt" ? String(defaultValue ?? "") : "";
      input.placeholder = placeholder;
      actions.replaceChildren();

      if (kind !== "alert") {
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "mct-dialog-btn";
        cancel.textContent = "Cancel";
        cancel.addEventListener("click", () => finish(kind === "confirm" ? false : null));
        actions.append(cancel);
      }
      const accept = document.createElement("button");
      accept.type = "button";
      accept.className = "mct-dialog-btn mct-dialog-btn-primary" + (kind === "confirm" ? " mct-dialog-btn-danger" : "");
      accept.textContent = kind === "confirm" ? "Confirm" : kind === "prompt" ? "Continue" : "Got it";
      accept.addEventListener("click", () => finish(kind === "confirm" ? true : kind === "prompt" ? input.value : undefined));
      actions.append(accept);
      dialog.showModal();
      requestAnimationFrame(() => (kind === "prompt" ? input : accept).focus());
    });
  }

  const api = {
    alert: text => open({kind:"alert", text}),
    confirm: text => open({kind:"confirm", text}),
    prompt: (text, defaultValue="") => open({kind:"prompt", text, defaultValue})
  };
  Object.defineProperty(window, "MCTDialog", {value:api, configurable:false});
  window.alert = text => api.alert(text);
  window.confirm = text => api.confirm(text);
  window.prompt = (text, defaultValue) => api.prompt(text, defaultValue);
})();