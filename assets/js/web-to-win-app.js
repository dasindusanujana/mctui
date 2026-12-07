"use strict";
(() => {
 const form=document.getElementById("webToWinForm");if(!form)return;
 const button=document.getElementById("wtwSubmit"),message=document.getElementById("wtwMessage");
 const show=(text,error=false)=>{message.textContent=text;message.classList.toggle("is-error",error);message.hidden=!text;};
 const phoneOK=v=>/^\+?[0-9]{7,15}$/.test(v.trim().replace(/[().\s-]/g,""));
 const nicOK=v=>/^(?:[0-9]{9}[vVxX]|[0-9]{12})$/.test(v.trim());
 const urlOK=v=>{try{const u=new URL(v.trim());return ["https:","http:"].includes(u.protocol)&&u.hostname.includes(".");}catch{return false;}};
 form.addEventListener("submit",async e=>{
  e.preventDefault();show("");if(!form.reportValidity())return;
  const data={fullName:form.elements.fullName.value.trim(),nic:form.elements.nic.value.trim(),phoneNumber:form.elements.phoneNumber.value.trim(),whatsappNumber:form.elements.whatsappNumber.value.trim(),websiteUrl:form.elements.websiteUrl.value.trim(),turnstileToken:form.querySelector('[name="cf-turnstile-response"]')?.value||""};
  if(!nicOK(data.nic))return show("Please enter a valid Sri Lankan NIC number.",true);
  if(!phoneOK(data.phoneNumber)||!phoneOK(data.whatsappNumber))return show("Please enter valid phone and WhatsApp numbers.",true);
  if(!urlOK(data.websiteUrl))return show("Please enter a valid website URL starting with https:// or http://.",true);
  if(!data.turnstileToken)return show("Please complete the security verification.",true);
  button.disabled=true;button.querySelector("span").textContent="Submitting…";
  try{const response=await fetch("/api/web-to-win",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"Your enquiry could not be submitted.");show("Your enquiry has been submitted successfully. The MCT team will contact you after reviewing your details.");form.reset();if(window.turnstile)window.turnstile.reset();}
  catch(error){show(error.message||"Something went wrong. Please try again.",true);if(window.turnstile)window.turnstile.reset();}
  finally{button.disabled=false;button.querySelector("span").textContent="Submit Enquiry";}
 });
 if(window.lucide)window.lucide.createIcons();
})();