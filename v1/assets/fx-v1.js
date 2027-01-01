/* V1 + motion: the same engine as V2, tuned to V1's calmer premium look.
   Staggered scroll reveals with a soft 3D flip that lands level, rows of the first-month plan
   coming in one by one with a gold line drawing under each, count-up numbers, and a hero that
   rises in on load. Content is visible by default: only things that start below the first
   screen are hidden for a reveal, and nothing moves for reduce-motion users. */
(function () {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fold = window.innerHeight;
  if (!reduce) document.documentElement.classList.add("fx");

  // hero rises in on load (the first screen still renders complete: this is a short intro, not a gate)
  if (!reduce) {
    [".hero-eyebrow", ".h1-main", ".h1-sub", ".hero-panel .btn-gold"].forEach((sel, i) => {
      const el = document.querySelector(sel); if (!el) return;
      el.classList.add("intro"); el.style.setProperty("--d", 80 + i * 120 + "ms");
    });
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(".intro").forEach((el) => el.classList.add("rv-in"))));
  }

  const groups = [".plainlist", ".fit", ".fit .card ul", ".give", ".howto", ".faq", ".hc-list", ".stats", ".meet > div"];
  const singles = [".block h2", ".block .kicker", ".final h2", ".final .btn-gold", ".logos .label", ".quote"];
  const targets = [];
  singles.forEach((sel) => document.querySelectorAll(sel).forEach((el) => targets.push([el, 0])));
  groups.forEach((sel) => document.querySelectorAll(sel).forEach((g) => [...g.children].forEach((el, i) => targets.push([el, i]))));
  const seen = new Set();
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(([el, i]) => {
      if (seen.has(el)) return; seen.add(el);
      if (el.getBoundingClientRect().top < fold * 0.95) { el.classList.add("rv-in", "drawn"); return; }
      el.classList.add("rv"); el.style.setProperty("--d", Math.min(i, 6) * 90 + "ms");
      io.observe(el);
    });
  }

  // count-up numbers
  function countUp(el, to, fmt) {
    if (reduce) return;
    const t0 = performance.now(), dur = 1100;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  function whenSeen(el, fn) {
    if (!("IntersectionObserver" in window) || el.getBoundingClientRect().top < fold) return fn();
    const o = new IntersectionObserver((ents) => { if (ents[0].isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.4 }); o.observe(el);
  }
  document.querySelectorAll(".cnt").forEach((el) => whenSeen(el, () => countUp(el, +el.dataset.to, String)));
  document.querySelectorAll(".stats b").forEach((b) => {
    const t = b.childNodes.length === 1 ? b.textContent : null;     // plain numbers only (80%+, 7 days)
    const m = t && t.match(/^(\D*)(\d+)(.*)$/);
    if (!m || +m[2] === 0 || t.indexOf(":") >= 0 || t.indexOf("-") >= 0) return;   // ranges (24-72 hrs) stay as written
    whenSeen(b, () => countUp(b, +m[2], (n) => m[1] + n + m[3]));
  });
})();
