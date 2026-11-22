"use strict";
/* MCT multilingual layer. English source copy is retained verbatim; translations are applied only at runtime. */
(() => {
  const dictionaries = {
    si: {
      "Home":"මුල් පිටුව","About":"අප ගැන","Services":"සේවා","Solutions":"විසඳුම්","Apps":"යෙදුම්","Contact":"සම්බන්ධ වන්න","Sign in":"පිවිසෙන්න","My Account":"මගේ ගිණුම","Enquire Now":"විමසීමක් කරන්න",
      "Thoughtful websites and digital technology solutions.":"සැලකිලිමත්ව නිර්මාණය කළ වෙබ් අඩවි සහ ඩිජිටල් තාක්ෂණික විසඳුම්.",
      "Explore":"ගවේෂණය","About MCT":"MCT ගැන","MCT Aether":"MCT Aether","Web to Windows App":"වෙබ් අඩවිය Windows යෙදුමක් බවට","Project Unit":"ව්‍යාපෘති ඒකකය","Track a Project":"ව්‍යාපෘතියක් නිරීක්ෂණය කරන්න",
      "Get in touch":"අප හා සම්බන්ධ වන්න","Contact page ↗":"සම්බන්ධතා පිටුව ↗","Legal information":"නීතිමය තොරතුරු","All rights reserved.":"සියලු හිමිකම් ඇවිරිණි.",
      "Skip to content":"අන්තර්ගතයට යන්න","Open navigation":"සංචාලනය විවෘත කරන්න","Close navigation":"සංචාලනය වසන්න",
      "Digital experiences built around ":"ඔබේ ව්‍යාපාරය වටා ගොඩනැගුණු ඩිජිටල් අත්දැකීම් ","your business.":"ඔබේ ව්‍යාපාරය වෙනුවෙන්.",
      "MCT Corporation creates thoughtful websites and digital technology solutions that help businesses present themselves clearly, serve people better and move forward with confidence.":"MCT Corporation විසින් ව්‍යාපාරවලට තම සේවාවන් පැහැදිලිව ඉදිරිපත් කිරීමට, පාරිභෝගිකයන්ට වඩා හොඳ සේවාවක් සැපයීමට සහ විශ්වාසයෙන් ඉදිරියට යාමට උපකාරී වන වෙබ් අඩවි සහ ඩිජිටල් තාක්ෂණික විසඳුම් නිර්මාණය කරයි.",
      "Submit a Project Request":"ව්‍යාපෘති ඉල්ලීමක් යොමු කරන්න","Explore our services ":"අපගේ සේවා ගවේෂණය කරන්න ","Want a website? Submit the Project Unit form to get started.":"වෙබ් අඩවියක් අවශ්‍යද? ආරම්භ කිරීමට Project Unit පෝරමය යොමු කරන්න.",
      "Years of Experience":"වසරක පළපුරුද්ද","Projects Completed":"සම්පූර්ණ කළ ව්‍යාපෘති","Turning ideas into practical digital solutions":"අදහස් ප්‍රායෝගික ඩිජිටල් විසඳුම් බවට පත් කිරීම",
      "Good technology should make things ":"හොඳ තාක්ෂණය දේවල් ","clearer, easier and more useful.":"වඩාත් පැහැදිලි, පහසු සහ ප්‍රයෝජනවත් කළ යුතුය.",
      "Technology with a ":"අරමුණක් සහිත ","clear purpose.":"තාක්ෂණය.",
      "More about MCT ":"MCT ගැන තවදුරටත් ","A trusted technology partner.":"විශ්වාසදායක තාක්ෂණික හවුල්කරුවෙක්.",
      "Digital solutions for":"ඩිජිටල් විසඳුම්","real-world needs.":"සැබෑ අවශ්‍යතා සඳහා.",
      "This service is not available yet.":"මෙම සේවාව තවමත් ලබාගත නොහැක.","We’re working on bringing this service to you. Please check back later for updates.":"මෙම සේවාව ඔබ වෙත ලබාදීමට අපි කටයුතු කරමින් සිටිමු. යාවත්කාලීන කිරීම් සඳහා පසුව නැවත පරීක්ෂා කරන්න.",
      "Back to Home ":"මුල් පිටුවට යන්න ","This page doesn’t exist.":"මෙම පිටුව නොපවතී.","Back to homepage ":"මුල් පිටුවට යන්න ",
      "My Projects":"මගේ ව්‍යාපෘති","See the projects you submitted to MCT and follow each project's progress with your personal account.":"ඔබ MCT වෙත යොමු කළ ව්‍යාපෘති බලන්න සහ ඔබගේ ගිණුම හරහා ඒවායේ ප්‍රගතිය නිරීක්ෂණය කරන්න.",
      "Welcome to MCT":"MCT වෙත සාදරයෙන් පිළිගනිමු","Sign in or create your MCT account using Google or your email and password.":"Google හෝ ඔබගේ විද්‍යුත් තැපෑල සහ මුරපදය භාවිතයෙන් MCT ගිණුමට පිවිසෙන්න හෝ නව ගිණුමක් සාදන්න.",
      "Continue with Google":"Google සමඟ ඉදිරියට යන්න","OR CONTINUE WITH EMAIL":"හෝ විද්‍යුත් තැපෑලෙන් ඉදිරියට යන්න","Email address":"විද්‍යුත් තැපැල් ලිපිනය","Password":"මුරපදය","Sign in with Email":"විද්‍යුත් තැපෑලෙන් පිවිසෙන්න",
      "Create a new account":"නව ගිණුමක් සාදන්න","Forgot password?":"මුරපදය අමතකද?","Continue":"ඉදිරියට යන්න","Sign out":"ඉවත් වන්න","You're signed in":"ඔබ සාර්ථකව පිවිසී ඇත","Verify your email address":"ඔබගේ විද්‍යුත් තැපැල් ලිපිනය තහවුරු කරන්න","Got it":"හරි"
    },
    ta: {
      "Home":"முகப்பு","About":"எங்களைப் பற்றி","Services":"சேவைகள்","Solutions":"தீர்வுகள்","Apps":"செயலிகள்","Contact":"தொடர்பு","Sign in":"உள்நுழை","My Account":"எனது கணக்கு","Enquire Now":"விசாரிக்கவும்",
      "Thoughtful websites and digital technology solutions.":"கவனமாக வடிவமைக்கப்பட்ட இணையதளங்கள் மற்றும் டிஜிட்டல் தொழில்நுட்பத் தீர்வுகள்.",
      "Explore":"ஆராயுங்கள்","About MCT":"MCT பற்றி","MCT Aether":"MCT Aether","Web to Windows App":"இணையதளத்தை Windows செயலியாக","Project Unit":"திட்டப் பிரிவு","Track a Project":"திட்டத்தைக் கண்காணிக்க",
      "Get in touch":"எங்களுடன் தொடர்புகொள்ள","Contact page ↗":"தொடர்புப் பக்கம் ↗","Legal information":"சட்டத் தகவல்","All rights reserved.":"அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      "Skip to content":"உள்ளடக்கத்திற்குச் செல்ல","Open navigation":"வழிசெலுத்தலைத் திற","Close navigation":"வழிசெலுத்தலை மூடு",
      "Digital experiences built around ":"உங்கள் வணிகத்தை மையமாகக் கொண்ட டிஜிட்டல் அனுபவங்கள் ","your business.":"உங்கள் வணிகத்திற்காக.",
      "MCT Corporation creates thoughtful websites and digital technology solutions that help businesses present themselves clearly, serve people better and move forward with confidence.":"MCT Corporation வணிகங்கள் தங்களைத் தெளிவாக வெளிப்படுத்தவும், மக்களுக்கு சிறந்த சேவை வழங்கவும், நம்பிக்கையுடன் முன்னேறவும் உதவும் இணையதளங்களையும் டிஜிட்டல் தொழில்நுட்பத் தீர்வுகளையும் உருவாக்குகிறது.",
      "Submit a Project Request":"திட்டக் கோரிக்கையைச் சமர்ப்பிக்கவும்","Explore our services ":"எங்கள் சேவைகளை ஆராயுங்கள் ","Want a website? Submit the Project Unit form to get started.":"இணையதளம் வேண்டுமா? தொடங்க Project Unit படிவத்தைச் சமர்ப்பிக்கவும்.",
      "Years of Experience":"ஆண்டு அனுபவம்","Projects Completed":"நிறைவு செய்யப்பட்ட திட்டங்கள்","Turning ideas into practical digital solutions":"யோசனைகளை நடைமுறை டிஜிட்டல் தீர்வுகளாக மாற்றுதல்",
      "Good technology should make things ":"நல்ல தொழில்நுட்பம் விடயங்களை ","clearer, easier and more useful.":"மேலும் தெளிவாகவும் எளிதாகவும் பயனுள்ளதாகவும் மாற்ற வேண்டும்.",
      "Technology with a ":"தெளிவான நோக்கத்துடன் கூடிய ","clear purpose.":"தொழில்நுட்பம்.",
      "More about MCT ":"MCT பற்றி மேலும் ","A trusted technology partner.":"நம்பகமான தொழில்நுட்பக் கூட்டாளர்.",
      "Digital solutions for":"டிஜிட்டல் தீர்வுகள்","real-world needs.":"உண்மையான தேவைகளுக்கு.",
      "This service is not available yet.":"இந்தச் சேவை இன்னும் கிடைக்கவில்லை.","We’re working on bringing this service to you. Please check back later for updates.":"இந்தச் சேவையை உங்களுக்கு வழங்க நாங்கள் பணியாற்றி வருகிறோம். புதுப்பிப்புகளுக்கு பின்னர் மீண்டும் பார்க்கவும்.",
      "Back to Home ":"முகப்புக்குத் திரும்பு ","This page doesn’t exist.":"இந்தப் பக்கம் இல்லை.","Back to homepage ":"முகப்புப் பக்கத்திற்குத் திரும்பு ",
      "My Projects":"எனது திட்டங்கள்","See the projects you submitted to MCT and follow each project's progress with your personal account.":"நீங்கள் MCT-க்கு சமர்ப்பித்த திட்டங்களைப் பார்த்து, உங்கள் தனிப்பட்ட கணக்கின் மூலம் அவற்றின் முன்னேற்றத்தைக் கண்காணிக்கவும்.",
      "Welcome to MCT":"MCT-க்கு வரவேற்கிறோம்","Sign in or create your MCT account using Google or your email and password.":"Google அல்லது உங்கள் மின்னஞ்சல் மற்றும் கடவுச்சொல்லைப் பயன்படுத்தி MCT கணக்கில் உள்நுழையவும் அல்லது புதிய கணக்கை உருவாக்கவும்.",
      "Continue with Google":"Google மூலம் தொடரவும்","OR CONTINUE WITH EMAIL":"அல்லது மின்னஞ்சல் மூலம் தொடரவும்","Email address":"மின்னஞ்சல் முகவரி","Password":"கடவுச்சொல்","Sign in with Email":"மின்னஞ்சல் மூலம் உள்நுழை",
      "Create a new account":"புதிய கணக்கை உருவாக்கு","Forgot password?":"கடவுச்சொல்லை மறந்துவிட்டீர்களா?","Continue":"தொடரவும்","Sign out":"வெளியேறு","You're signed in":"நீங்கள் உள்நுழைந்துள்ளீர்கள்","Verify your email address":"உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும்","Got it":"சரி"
    }
  };
  const style = document.createElement("style");
  style.textContent = "\n/* MCT language selector */\n.mct-language-switch{display:inline-flex;align-items:center;margin-inline-start:10px;padding:0 8px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(255,255,255,.08)}\n.mct-language-switch select{appearance:none;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:700;padding:8px 2px;cursor:pointer}\n.mct-language-switch option{color:#10213c;background:#fff}\nhtml[data-mct-language=\"si\"] body,html[data-mct-language=\"ta\"] body{font-family:\"HONOR Sans\",\"Noto Sans Sinhala\",\"Noto Sans Tamil\",\"Iskoola Pota\",\"Nirmala UI\",sans-serif}\n@media(max-width:900px){.mct-language-switch{margin:10px 0 0 12px;align-self:flex-start}}\n";
  document.head.appendChild(style);
  const key = "mct-site-language";
  const original = new WeakMap();
  let current = "en";
  const remember = node => { if (!original.has(node)) original.set(node, node.nodeValue); };
  const translateText = node => {
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue.trim()) return;
    remember(node);
    const source = original.get(node);
    const trimmed = source.trim();
    const translated = dictionaries[current]?.[trimmed];
    if (translated) node.nodeValue = source.replace(trimmed, translated);
    else if (current === "en") node.nodeValue = source;
  };
  const translateElement = root => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) translateText(node);
    const attrs = ["placeholder","aria-label","title"];
    const els = root.querySelectorAll ? [root, ...root.querySelectorAll("*")] : [];
    els.forEach(el => attrs.forEach(attr => {
      if (!el.hasAttribute?.(attr)) return;
      const marker = "data-mct-original-" + attr;
      if (!el.hasAttribute(marker)) el.setAttribute(marker, el.getAttribute(attr));
      const src = el.getAttribute(marker);
      el.setAttribute(attr, current === "en" ? src : (dictionaries[current]?.[src] || src));
    }));
  };
  const apply = lang => {
    current = dictionaries[lang] ? lang : "en";
    document.documentElement.lang = current === "si" ? "si" : current === "ta" ? "ta" : "en";
    document.documentElement.dataset.mctLanguage = current;
    translateElement(document.body);
    document.querySelectorAll("[data-mct-language]").forEach(el => { el.value = current; });
    try { localStorage.setItem(key, current); } catch (_) {}
  };
  const addSelector = () => {
    const nav = document.querySelector(".nav-links");
    if (!nav || nav.querySelector("[data-mct-language]")) return;
    const wrap = document.createElement("label");
    wrap.className = "mct-language-switch";
    wrap.setAttribute("aria-label", "Website language");
    const select = document.createElement("select");
    select.setAttribute("data-mct-language", "");
    select.setAttribute("aria-label", "Website language");
    select.innerHTML = '<option value="en">EN</option><option value="si">සිං</option><option value="ta">த</option>';
    select.addEventListener("change", () => apply(select.value));
    wrap.appendChild(select);
    nav.appendChild(wrap);
    apply(current);
  };
  const boot = () => {
    try { current = localStorage.getItem(key) || "en"; } catch (_) { current = "en"; }
    addSelector();
    apply(current);
    const observer = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) translateElement(node);
        else translateText(node);
      }));
      addSelector();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("change", event => {
      if (event.target.matches("[data-mct-language]")) apply(event.target.value);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true }); else boot();
})();