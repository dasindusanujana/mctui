(() => {
  const hero = document.querySelector("body.homepage .hero-section");
  if (!hero) return;

  const canvas = document.createElement("canvas");
  canvas.className = "hero-snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  let width = 0, height = 0, frame = 0, flakes = [], last = 0, wind = 0, windTarget = 0;
  const mobile = () => window.innerWidth < 700;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const makeFlake = (initial = false) => {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -8,
      radius: .7 + depth * (mobile() ? 1.8 : 2.7),
      speed: (reducedMotion ? .18 : .35) + depth * (reducedMotion ? .35 : 1.05),
      drift: (Math.random() - .5) * .55,
      phase: Math.random() * Math.PI * 2,
      alpha: .28 + depth * .58,
      depth
    };
  };
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(reducedMotion ? (mobile() ? 12 : 22) : (mobile() ? 34 : 78), Math.max(reducedMotion ? 10 : 18, Math.round(width / (mobile() ? 11 : 17))));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  };
  const draw = (time) => {
    if (document.hidden) { frame = 0; return; }
    const delta = Math.min((time - (last || time)) / 16.67, 2);
    last = time;
    if (Math.random() < .004) windTarget = (Math.random() - .5) * .8;
    wind += (windTarget - wind) * .008;
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.phase += .012 * delta;
      f.x += (f.drift + wind + Math.sin(f.phase) * .22) * delta * (0.6 + f.depth);
      f.y += f.speed * delta;
      if (f.y > height + 8) Object.assign(f, makeFlake());
      if (f.x < -8) f.x = width + 8;
      if (f.x > width + 8) f.x = -8;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
      ctx.shadowColor = "rgba(190,220,255,.45)";
      ctx.shadowBlur = f.depth > .72 ? 5 : 0;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    frame = requestAnimationFrame(draw);
  };
  const start = () => { if (!frame && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); } };
  const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
  resize();
  start();
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero);
  else window.addEventListener("resize", resize, { passive: true });
})();
