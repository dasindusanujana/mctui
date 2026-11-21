"use strict";
const yearElement = document.getElementById("current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

/* GSAP ScrollTrigger homepage reveals — scroll-linked, reversible and responsive */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heroItems = document.querySelectorAll(".hero-copy > *");
  heroItems.forEach((item) => item.classList.add("hero-reveal"));

  const revealSelectors = [
    ".home-stats-section .home-stat",
    ".intro-strip-inner",
    ".about-section .section-heading",
    ".about-section .section-copy",
    ".value-card",
    ".services-section .section-topline",
    ".deliverables-section .section-topline",
    ".deliverable-card",
    ".audience-heading",
    ".audience-card",
    ".start-project-intro",
    ".start-steps article",
    ".service-card",
    ".process-section .section-heading",
    ".process-list li",
    ".why-layout > *",
    ".benefit-list article",
    ".projects-section .section-topline",
    ".portfolio-empty",
    ".faq-layout > *",
    ".closing-inner > *"
  ];

  const revealItems = [...new Set(revealSelectors.flatMap((selector) =>
    Array.from(document.querySelectorAll(selector))
  ))];

  if (reduceMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  revealItems.forEach((item, index) => {
    item.classList.add("reveal-item");
    const siblings = item.parentElement
      ? [...item.parentElement.children].filter((el) => el.classList.contains("reveal-item"))
      : [];
    item.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(item), 5) * 75}ms`);
  });

  const useGSAP = window.gsap && window.ScrollTrigger;
  if (useGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    document.body.classList.add("motion-ready", "gsap-scroll-ready");

    const mobile = window.matchMedia("(max-width: 760px)").matches;
    revealItems.forEach((item) => {
      const siblings = [...item.parentElement.children].filter((el) => el.classList.contains("reveal-item"));
      const stagger = Math.max(0, siblings.indexOf(item)) * (mobile ? 0.045 : 0.075);
      gsap.fromTo(item,
        {
          autoAlpha: 0,
          y: mobile ? 48 : 76,
          scale: mobile ? 0.84 : 0.78,
          rotationX: mobile ? 0 : -13,
          transformOrigin: "50% 80%"
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          duration: mobile ? 0.58 : 0.76,
          delay: stagger,
          ease: "back.out(1.65)",
          clearProps: "transform",
          scrollTrigger: {
            trigger: item,
            start: "top 86%",
            toggleActions: "play reverse play reverse",
            invalidateOnRefresh: true
          }
        }
      );
    });

    // A slim page progress indicator follows the reader's scroll position.
    const progress = document.createElement("div");
    progress.className = "mct-scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    progress.innerHTML = '<span></span>';
    document.body.appendChild(progress);
    gsap.to(progress.firstElementChild, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.25 }
    });

    // Gentle image parallax adds depth without moving the surrounding layout.
    gsap.utils.toArray(".about-photo-band > img, .deliverable-art-photo").forEach((image) => {
      gsap.fromTo(image, { yPercent: -7, scale: 1.08 }, {
        yPercent: 7, scale: 1.08, ease: "none",
        scrollTrigger: { trigger: image, start: "top bottom", end: "bottom top", scrub: 0.7 }
      });
    });

    // Process timeline draws forward as the visitor scrolls through the steps.
    const processList = document.querySelector(".process-list");
    if (processList) {
      const line = document.createElement("span");
      line.className = "process-scroll-line";
      line.setAttribute("aria-hidden", "true");
      processList.prepend(line);
      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: processList, start: "top 72%", end: "bottom 58%", scrub: 0.5 }
      });
      gsap.utils.toArray(".process-list li").forEach((step, index) => {
        gsap.fromTo(step, { x: index % 2 ? 22 : -22, opacity: 0.55 }, {
          x: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: step, start: "top 88%", end: "top 62%", scrub: 0.45 }
        });
      });
    }

    // Section backgrounds drift subtly at different scroll speeds.
    gsap.utils.toArray(".intro-strip, .audience-section, .closing-section").forEach((section) => {
      gsap.fromTo(section, { backgroundPosition: "50% 0%" }, {
        backgroundPosition: "50% 18%", ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 }
      });
    });

    ScrollTrigger.refresh();
    return;
  }

  // Graceful fallback if the animation CDN is unavailable.
  document.body.classList.add("motion-ready");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
  revealItems.forEach((item) => observer.observe(item));
})();

/* Count up the homepage statistics once when they enter the viewport */
(() => {
  const stats = document.querySelectorAll(".home-stats-section .home-stat-number[data-count]");
  if (!stats.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const animateStat = (element) => {
    if (element.dataset.animated === "true") return;
    element.dataset.animated = "true";
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    const duration = 1050;
    const start = performance.now();
    const plus = element.querySelector("span");
    element.classList.add("is-counting");

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.firstChild.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else {
        element.firstChild.textContent = String(target);
        window.setTimeout(() => element.classList.remove("is-counting"), 600);
      }
    };
    if (plus) plus.textContent = "+";
    element.firstChild.textContent = "0";
    requestAnimationFrame(tick);
  };

  const section = document.querySelector(".home-stats-section");
  if (!section) return;
  if (!("IntersectionObserver" in window)) {
    stats.forEach(animateStat);
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    stats.forEach(animateStat);
    currentObserver.disconnect();
  }, { threshold: 0.35 });
  observer.observe(section);
})();


/* Interactive dots-only field — WHO WE WORK WITH */
(() => {
  const section = document.querySelector(".audience-section");
  const canvas = section?.querySelector(".audience-network");
  if (!section || !canvas) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let points = [];
  let frame = 0;
  let active = false;
  const pointer = { x: -1000, y: -1000, active: false };
  const spacing = window.matchMedia("(max-width: 700px)").matches ? 21 : 26;
  const pointerRadius = 185;

  const resize = () => {
    const bounds = section.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    points = [];
    const columns = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        points.push({
          x: column * spacing + (Math.random() - .5) * 10,
          y: row * spacing + (Math.random() - .5) * 10,
          phase: Math.random() * Math.PI * 2,
          orbitRadius: 2.5 + Math.random() * 4.5,
          orbitSpeed: .00028 + Math.random() * .00042,
          size: .85 + Math.random() * .55
        });
      }
    }
  };

  const draw = (time) => {
    if (!active) return;
    context.clearRect(0, 0, width, height);

    for (const point of points) {
      // A calm travelling wave moves the dot field like a gently rolling ocean.
      const waveTime = time * 0.00105;
      const primaryWave = Math.sin(point.x * 0.0105 + waveTime + point.phase * 0.22);
      const secondaryWave = Math.sin(point.x * 0.017 - waveTime * 0.78 + point.y * 0.006);
      const sideDrift = Math.cos(point.y * 0.01 + waveTime * 0.72 + point.phase) * 3.4;
      let x = point.x + sideDrift;
      let y = point.y + primaryWave * 15 + secondaryWave * 6;
      let proximity = 0;

      if (pointer.active) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < pointerRadius && distance > 0) {
          proximity = 1 - distance / pointerRadius;
          const force = proximity * proximity * 17;
          x += (dx / distance) * force;
          y += (dy / distance) * force;
        }
      }

      const pulse = (Math.sin(time * .0011 + point.phase) + 1) * .5;
      const radius = point.size + pulse * .28 + proximity * 1.25;
      const alpha = .2 + pulse * .12 + proximity * .38;

      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(39, 101, 226, ${alpha})`;
      context.fill();
    }

    frame = window.requestAnimationFrame(draw);
  };

  const start = () => {
    if (active) return;
    active = true;
    frame = window.requestAnimationFrame(draw);
  };

  const stop = () => {
    active = false;
    if (frame) window.cancelAnimationFrame(frame);
    context.clearRect(0, 0, width, height);
  };

  section.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
  }, { passive: true });

  section.addEventListener("pointerleave", () => {
    pointer.active = false;
  }, { passive: true });

  resize();

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(section);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) start();
      else stop();
    }, { threshold: 0.02 });
    observer.observe(section);
  } else {
    start();
  }
})();