"use strict";
(function initMctScrollUI(){
  const bar=document.querySelector(".mct-scroll-progress__fill");
  if(!bar)return;
  let scheduled=false;
  const update=()=>{
    const root=document.documentElement;
    const maxScroll=Math.max(0,root.scrollHeight-root.clientHeight);
    const progress=maxScroll>0?Math.min(1,Math.max(0,root.scrollTop/maxScroll)):0;
    bar.style.transform="scaleX("+progress+")";
    scheduled=false;
  };
  const requestUpdate=()=>{
    if(scheduled)return;
    scheduled=true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll",requestUpdate,{passive:true});
  window.addEventListener("resize",requestUpdate,{passive:true});
  window.addEventListener("pageshow",requestUpdate);
  if("ResizeObserver" in window){
    const observer=new ResizeObserver(requestUpdate);
    observer.observe(document.documentElement);
    if(document.body)observer.observe(document.body);
  }
  update();
})();