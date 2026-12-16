/* Show the Ninnada '26 champions announcement on every homepage visit. */
(() => {
  const modal=document.getElementById("ninnada26Popup");
  if(!modal)return;
  const closeButtons=modal.querySelectorAll("[data-ninnada-close]");
  let previousFocus=null;
  const close=()=>{
    modal.hidden=true;
    document.body.classList.remove("ninnada26-open");
    if(previousFocus&&typeof previousFocus.focus==="function")previousFocus.focus();
  };
  const open=()=>{
    previousFocus=document.activeElement;
    modal.hidden=false;
    document.body.classList.add("ninnada26-open");
    const closeButton=modal.querySelector(".ninnada26-close");
    if(closeButton)closeButton.focus();
  };
  closeButtons.forEach(button=>button.addEventListener("click",close));
  document.addEventListener("keydown",event=>{
    if(!modal.hidden&&event.key==="Escape")close();
  });
  window.setTimeout(open,450);
})();
