/* MCT homepage hero carousel */
(() => {
  const carousel=document.querySelector("[data-hero-carousel]");
  if(!carousel)return;
  const slides=[...carousel.querySelectorAll("[data-hero-slide]")];
  const dots=[...carousel.querySelectorAll("[data-hero-dot]")];
  const current=carousel.querySelector("[data-hero-current]");
  const previous=carousel.querySelector("[data-hero-prev]");
  const next=carousel.querySelector("[data-hero-next]");
  if(slides.length<2)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const interval=5500;
  let active=0,timer=0;
  const show=(index)=>{
    active=(index+slides.length)%slides.length;
    slides.forEach((slide,i)=>{
      const selected=i===active;
      slide.classList.toggle("is-active",selected);
      slide.setAttribute("aria-hidden",String(!selected));
      slide.inert=!selected;
    });
    dots.forEach((dot,i)=>{
      const selected=i===active;
      dot.classList.toggle("is-active",selected);
      if(selected)dot.setAttribute("aria-current","true");
      else dot.removeAttribute("aria-current");
    });
    if(current)current.textContent=String(active+1).padStart(2,"0");
    const nextImage=slides[(active+1)%slides.length].querySelector("img");
    if(nextImage&&nextImage.loading==="lazy")nextImage.loading="eager";
  };
  const stop=()=>{if(timer)window.clearInterval(timer);timer=0};
  const start=()=>{stop();if(!reduced&&!document.hidden&&!carousel.matches(":hover")&&!carousel.contains(document.activeElement))timer=window.setInterval(()=>show(active+1),interval)};
  const move=(step)=>{show(active+step);start()};
  previous?.addEventListener("click",()=>move(-1));
  next?.addEventListener("click",()=>move(1));
  dots.forEach((dot)=>dot.addEventListener("click",()=>{show(Number(dot.dataset.heroDot)||0);start()}));
  carousel.addEventListener("mouseenter",stop);
  carousel.addEventListener("mouseleave",start);
  carousel.addEventListener("focusin",stop);
  carousel.addEventListener("focusout",start);
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  carousel.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft"){event.preventDefault();move(-1)}
    if(event.key==="ArrowRight"){event.preventDefault();move(1)}
  });
  show(0);start();
})();
