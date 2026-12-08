document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Año del pie
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Barra: borde al desplazar ----------
const nav = document.querySelector(".nav");

// ---------- Aparición al entrar en pantalla ----------
// Escalonado corto y no uniforme por grupo (choreograph: los huecos se acortan)
const STEPS = [0, 70, 120, 160];
const reveals = document.querySelectorAll(".reveal, .title-reveal");
const counters = new Map();
document.querySelectorAll(".reveal").forEach((el) => {
  const i = counters.get(el.parentElement) ?? 0;
  el.style.setProperty("--delay", `${STEPS[Math.min(i, STEPS.length - 1)]}ms`);
  counters.set(el.parentElement, i + 1);
});

const onReveal = (el) => {
  el.classList.add("is-in");
  el.querySelectorAll("[data-count]").forEach(countUp);
};

const showAll = () => reveals.forEach(onReveal);
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        onReveal(entry.target);
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
  );
  reveals.forEach((el) => io.observe(el));
  window.addEventListener("beforeprint", showAll);
} else {
  showAll();
}

// ---------- Conteo de cifras ----------
const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
function countUp(el) {
  if (el.dataset.counted) return;
  el.dataset.counted = "1";
  const to = Number(el.dataset.count);
  const from = Number(el.dataset.from ?? 0);
  if (reduceMotion) { el.textContent = to; return; }
  const dur = 1400;
  const delay = 150;
  const start = performance.now() + delay;
  el.textContent = from;
  const tick = (now) => {
    const p = Math.max(0, Math.min((now - start) / dur, 1));
    el.textContent = Math.round(from + (to - from) * easeOutExpo(p));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- Hero: palabra que rota ----------
const words = [...document.querySelectorAll(".rotator__word")];
const rotator = document.querySelector(".rotator");
// el contenedor toma el ancho de la palabra visible para que la frase se recentre
const fitRotator = (w) => { rotator.style.width = `${w.getBoundingClientRect().width}px`; };
if (words.length && !reduceMotion) {
  let i = 0;
  fitRotator(words[0]);
  window.addEventListener("resize", () => fitRotator(words[i]));
  document.fonts?.ready.then(() => fitRotator(words[i]));
  setInterval(() => {
    if (document.hidden) return;
    const prev = words[i];
    i = (i + 1) % words.length;
    prev.classList.remove("is-on");
    prev.classList.add("is-out");
    setTimeout(() => prev.classList.remove("is-out"), 320);
    words[i].classList.add("is-on");
    fitRotator(words[i]);
  }, 2200);
}

// ---------- Manifiesto: dividir en palabras y encenderlas con el scroll ----------
const wordBlocks = [...document.querySelectorAll("[data-words]")];
wordBlocks.forEach((el) => {
  el.setAttribute("aria-label", el.textContent);
  el.innerHTML = el.textContent
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w" aria-hidden="true">${w}</span>`)
    .join(" ");
});
const manifesto = document.querySelector(".manifesto");
const allWords = [...document.querySelectorAll("[data-words] .w")];
function updateManifesto() {
  if (!manifesto) return;
  if (reduceMotion) { allWords.forEach((w) => w.classList.add("on")); return; }
  const r = manifesto.getBoundingClientRect();
  const vh = window.innerHeight;
  // empieza cuando la sección entra al 85% y termina cuando su final llega al 55%
  const p = Math.max(0, Math.min((vh * 0.85 - r.top) / r.height, 1));
  const lit = Math.round(p * allWords.length * 1.15);
  allWords.forEach((w, k) => w.classList.toggle("on", k < lit));
}

// ---------- Banda de cursos: duplicar para el bucle continuo ----------
document.querySelectorAll(".marquee__track").forEach((track) => {
  [...track.children].forEach((li) => {
    const copy = li.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
  });
});

// ---------- Carrusel de testimonios (scroll nativo con snap: arrastre 1:1 e inercia) ----------
document.querySelectorAll("[data-carousel]").forEach((root) => {
  const viewport = root.querySelector(".quotes__viewport");
  const slides = [...root.querySelectorAll(".quote")];
  const dotsBox = root.querySelector(".quotes__dots");
  const prev = root.querySelector('[data-dir="-1"]');
  const next = root.querySelector('[data-dir="1"]');
  const dots = slides.map((_, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Testimonio ${k + 1} de ${slides.length}`);
    b.addEventListener("click", () => go(k));
    dotsBox.appendChild(b);
    return b;
  });
  let active = 0;
  let target = null;      // destino de un desplazamiento programático en curso
  let settleTimer;
  let anim = 0;
  function cancelAnim() {
    if (!anim) return;
    cancelAnimationFrame(anim);
    anim = 0;
    viewport.style.scrollSnapType = "";
  }
  // Desplazamiento propio (no depende de behavior:"smooth"); parte del valor actual, así se puede interrumpir
  function scrollToX(to) {
    cancelAnim();
    const max = viewport.scrollWidth - viewport.clientWidth;
    to = Math.max(0, Math.min(to, max));
    if (reduceMotion) { viewport.scrollLeft = to; return; }
    const from = viewport.scrollLeft;
    const dur = 520;
    const t0 = performance.now();
    viewport.style.scrollSnapType = "none"; // el snap pelearía con la animación
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      viewport.scrollLeft = from + (to - from) * ease(p);
      if (p < 1) { anim = requestAnimationFrame(step); }
      else { anim = 0; viewport.style.scrollSnapType = ""; target = null; sync(); }
    };
    anim = requestAnimationFrame(step);
  }
  function go(k) {
    k = Math.max(0, Math.min(k, slides.length - 1));
    target = k;
    paint(k);             // respuesta inmediata en puntos y botones
    scrollToX(slides[k].offsetLeft - slides[0].offsetLeft);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { if (!anim) { target = null; sync(); } }, 900);
  }
  function paint(k) {
    active = k;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === k));
    dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === k)));
    prev.disabled = k === 0;
    next.disabled = k === slides.length - 1;
  }
  function sync() {
    if (target !== null) return; // no pisar el destino mientras el carrusel se desliza
    const x = viewport.scrollLeft;
    let best = 0, dist = Infinity;
    slides.forEach((s, k) => {
      const d = Math.abs(s.offsetLeft - slides[0].offsetLeft - x);
      if (d < dist) { dist = d; best = k; }
    });
    // al final del recorrido, el último siempre es el activo aunque no pueda alinearse a la izquierda
    const atEnd = x + viewport.clientWidth >= viewport.scrollWidth - 2;
    paint(atEnd && x > 0 ? slides.length - 1 : best);
  }
  // si el usuario arrastra con el dedo, el scroll manda
  viewport.addEventListener("pointerdown", () => { cancelAnim(); target = null; clearTimeout(settleTimer); }, { passive: true });
  viewport.addEventListener("wheel", () => { if (anim) { cancelAnim(); target = null; } }, { passive: true });
  viewport.addEventListener("scrollend", () => { if (!anim) { target = null; sync(); } });
  prev.addEventListener("click", () => go(active - 1));
  next.addEventListener("click", () => go(active + 1));
  viewport.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
  window.addEventListener("resize", sync);
  sync();
  if (slides.length < 2) root.querySelector(".quotes__controls").hidden = true;
});

// ---------- Línea de tiempo ligada al scroll ----------
const timeline = document.querySelector(".timeline");
const roles = [...document.querySelectorAll(".role")];
function updateTimeline() {
  if (!timeline) return;
  const r = timeline.getBoundingClientRect();
  const anchor = window.innerHeight * 0.6; // el "lápiz" va al 60% de la ventana
  const p = Math.max(0, Math.min((anchor - r.top) / r.height, 1));
  timeline.style.setProperty("--p", p.toFixed(4));
  roles.forEach((role) => {
    const dot = role.getBoundingClientRect().top + 38;
    role.classList.toggle("is-lit", dot <= anchor);
  });
}

// ---------- Sección activa en la barra ----------
const links = [...document.querySelectorAll(".nav__links a")];
const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
function updateCurrent() {
  const y = window.innerHeight * 0.35;
  let current = -1;
  targets.forEach((t, i) => {
    const r = t.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) current = i;
  });
  links.forEach((a, i) => a.classList.toggle("is-current", i === current));
}

// ---------- Barra oscura sobre secciones negras ----------
const darkSections = [...document.querySelectorAll(".section--dark, .contact")];
function updateNavTone() {
  const y = nav.offsetHeight + 1; // cambia cuando la sección negra toca el borde inferior de la barra
  nav.classList.toggle("is-dark", darkSections.some((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= y && r.bottom > y;
  }));
}

// Un solo manejador de scroll, agrupado por frame
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    nav.classList.toggle("is-scrolled", window.scrollY > 4);
    updateTimeline();
    updateCurrent();
    updateNavTone();
    updateManifesto();
    ticking = false;
  });
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

// ---------- Copiar correo ----------
const toast = document.querySelector(".toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
}
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast("Correo copiado");
    } catch {
      showToast(btn.dataset.copy);
    }
  });
});
