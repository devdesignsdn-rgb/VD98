// Case-study runtime.
// ?panel=<id>  → only that panel, end-state, for PNG export.
// otherwise    → panels scale to the window, and scroll motion runs:
//   reveal-on-scroll (data-anim), split-letter headlines (.split), count-up (data-count),
//   parallax (data-parallax), a progress bar, and a duplicated marquee track.
(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const only = params.get("panel");
  // ?motion=1 previews the animations even when the OS asks for reduced motion
  const force = params.has("motion");
  if (force) root.classList.add("force-motion");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches && !force;

  // split headlines into letters (done in both modes so layout is identical)
  document.querySelectorAll(".split").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    let i = 0;
    words.forEach((w, wi) => {
      const wrap = document.createElement("span");
      wrap.className = "split-wrap";
      [...w].forEach((c) => {
        const s = document.createElement("span");
        s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i++);
        wrap.appendChild(s);
      });
      el.appendChild(wrap);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  // measure stroke lengths for draw-on paths
  document.querySelectorAll('[data-anim="draw"] .dr').forEach((p) => {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  // marquee: duplicate content so the loop is seamless
  document.querySelectorAll(".marquee .track").forEach((t) => { t.innerHTML += t.innerHTML; });

  // stagger delays
  document.querySelectorAll('[data-anim="stagger"]').forEach((g) => {
    [...g.children].forEach((c, i) => { c.style.transitionDelay = `${0.08 * i + 0.1}s`; });
  });

  const counts = [...document.querySelectorAll("[data-count]")];
  const finishCount = (el) => { el.textContent = el.dataset.count; };

  if (only) {
    root.classList.add("export");
    document.querySelectorAll(".panel").forEach((p) => { if (p.id !== only) p.remove(); });
    document.querySelectorAll("[data-anim], .split").forEach((el) => el.classList.add("in"));
    counts.forEach(finishCount);
    return;
  }

  // back link to the portfolio's My Work section
  const back = document.createElement("a");
  back.className = "cs-back"; back.href = "../../index.html#mywork"; back.textContent = "← All work";
  document.body.appendChild(back);

  const fit = () => { document.body.style.zoom = String(Math.min(1, window.innerWidth / 1400)); };
  fit();
  addEventListener("resize", fit);

  if (reduce) {
    document.querySelectorAll("[data-anim], .split").forEach((el) => el.classList.add("in"));
    counts.forEach(finishCount);
    return;
  }

  const runCount = (el) => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (end * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.dataset.count) runCount(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-anim], .split, [data-count]").forEach((el) => io.observe(el));

  // parallax + progress
  const par = [...document.querySelectorAll("[data-parallax]")];
  const bar = document.createElement("div");
  bar.className = "cs-progress";
  document.body.appendChild(bar);
  const onScroll = () => {
    const z = parseFloat(document.body.style.zoom) || 1;
    const vh = innerHeight;
    par.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const mid = (r.top + r.height / 2) - vh / 2;
      el.style.transform = `translate3d(0, ${(-mid * parseFloat(el.dataset.parallax)) / z}px, 0)`;
    });
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();
})();
