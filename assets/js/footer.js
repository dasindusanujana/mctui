"use strict";
(async function loadSharedFooter(){
  const script=document.currentScript;
  const mount=document.querySelector("[data-site-footer]");
  if(!script||!mount)return;
  const scriptUrl=new URL(script.src,window.location.href);
  const siteRoot=new URL("../../",scriptUrl);
  const componentUrl=new URL("components/footer.html",siteRoot);
  const stylesheetUrl=new URL("assets/css/footer.css",siteRoot);
  if(!document.querySelector('link[data-mct-footer-styles]')){
    const link=document.createElement("link");
    link.rel="stylesheet";link.href=stylesheetUrl.href;link.dataset.mctFooterStyles="true";
    document.head.appendChild(link);
  }
  try{
    const response=await fetch(componentUrl.href,{credentials:"same-origin"});
    if(!response.ok)throw new Error("Unable to load shared footer.");
    mount.innerHTML=await response.text();
    const year=mount.querySelector("[data-mct-year]");
    if(year)year.textContent=String(new Date().getFullYear());
  }catch(error){console.error("MCT footer:",error);}
})();