const header = document.querySelector(".header");
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 18);
}, { passive: true });

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(opened));
    toggle.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    });
  });
}

document.querySelectorAll('.brand[href="#top"]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

/* =========================================================
   1) Typed.js — efeito de digitação no terminal line
   ========================================================= */
function initTyped() {
  const target = document.querySelector("#typed-output");
  if (!target || typeof Typed === "undefined") return;

  new Typed("#typed-output", {
    strings: [
      "suporte, automação e desenvolvimento com IA.",
      "resolução de incidentes N2 e melhoria contínua.",
      "soluções com IA aplicadas a problemas reais."
    ],
    typeSpeed: 32,
    backSpeed: 14,
    backDelay: 2600,
    startDelay: 900,
    loop: true,
    smartBackspace: true,
    showCursor: true,
    cursorChar: "▌"
  });
}

/* =========================================================
   2) motion.dev (equivalente vanilla do Framer Motion)
      - inView para o reveal com stagger
      - scroll para parallax suave do hero
   ========================================================= */
function initMotionAnimations() {
  if (typeof Motion === "undefined") return;
  const { inView, animate } = Motion;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));
    return;
  }

  /* ---------- Reveal com stagger ---------- */
  inView(".reveal", (el) => {
    animate(
      el,
      { opacity: [0, 1], y: [24, 0] },
      { duration: 0.75, easing: [0.22, 1, 0.36, 1] }
    );
  }, { amount: 0.12 });

  /* ---------- Stagger automático em grids/listas ---------- */
  const groups = [
    ".fact-strip > div",
    ".stack-group",
    ".project-card"
  ];

  groups.forEach(selector => {
    inView(selector, (el) => {
      const index = [...el.parentElement.children].indexOf(el);
      const delay = Math.min(index * 0.08, 0.4);
      animate(
        el,
        { opacity: [0, 1], y: [18, 0] },
        { duration: 0.6, delay, easing: [0.22, 1, 0.36, 1] }
      );
    }, { amount: 0.2 });
  });

  /* ---------- Contagem animada nos números do fact-strip ---------- */
  document.querySelectorAll(".fact-strip strong").forEach(el => {
    const text = el.textContent.trim();
    const match = text.match(/^(\d+)(.*)$/);
    if (!match) return; // N2, ADS, IA, SCRUM não são números puros → pula

    const targetNum = parseInt(match[1], 10);
    const suffix = match[2];

    inView(el, () => {
      const obj = { n: 0 };
      animate(obj, { n: targetNum }, {
        duration: 1.4,
        easing: [0.22, 1, 0.36, 1],
        onUpdate: () => {
          el.textContent = Math.round(obj.n) + suffix;
        }
      });
    }, { amount: 0.6 });
  });
}

/* =========================================================
   3) Botões magnéticos (vanilla — mais leve aqui)
   ========================================================= */
function initMagneticButtons() {
  const buttons = document.querySelectorAll(".button");
  if (buttons.length === 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  buttons.forEach(btn => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const maxMove = 4;
      const moveX = Math.max(-maxMove, Math.min(maxMove, x * 0.15));
      const moveY = Math.max(-maxMove, Math.min(maxMove, y * 0.15));
      btn.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.02)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

function initRevealFallback() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach(el => el.classList.add("visible"));
    return;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    elements.forEach(el => observer.observe(el));
  } else {
    elements.forEach(el => el.classList.add("visible"));
  }
}

/* =========================================================
   Inicialização
   ========================================================= */
function initInterests() {
  const carousel = document.querySelector(".interests");
  const stage = carousel.querySelector(".interest-stage");
  const cards = [...stage.children];
  const [prev, next] = carousel.querySelectorAll("button");
  const status = carousel.querySelector("[aria-live]");
  let current = 0;
  const dots = cards.map((card, index) => {
    card.draggable = false;
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", card.querySelector("h3").textContent);
    dot.onclick = () => show(index);
    carousel.querySelector(".interest-dots").append(dot);
    return dot;
  });

  function show(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      const offset = (i - current + cards.length) % cards.length;
      card.dataset.side = offset === 0 ? "center" : offset === 1 ? "right"
        : offset === cards.length - 1 ? "left" : "back";
      card.inert = i !== current;
      dots[i].setAttribute("aria-current", String(i === current));
    });
    status.textContent = cards[current].querySelector("h3").textContent;
  }

  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  carousel.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    if (stage.contains(event.target)) carousel.focus({ preventScroll: true });
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
  });

  let start;
  let dragged = false;
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    start = event;
    event.target.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointercancel", () => { start = null; });
  stage.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    dragged = Math.abs(dx) > 10;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
      show(current + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener("click", event => {
    if (dragged && event.detail) event.preventDefault();
  });
  show(0);
}

function initCurriculumReveal() {
  const btn = document.getElementById("reveal-curriculum");
  const section = document.getElementById("curriculo");
  const iframe = document.getElementById("curriculum-iframe");
  if (!btn || !section || !iframe) return;

  btn.addEventListener("click", () => {
    section.classList.remove("hidden");
    iframe.src = "assets/curriculoMelissa.pdf";
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    btn.style.display = "none";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initInterests();
  initTyped();
  initMotionAnimations();
  initMagneticButtons();
  initRevealFallback();
  initCurriculumReveal();
});
