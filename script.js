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
    ".project-card",
    ".interest-card"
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
document.addEventListener("DOMContentLoaded", () => {
  initTyped();
  initMotionAnimations();
  initMagneticButtons();
  initRevealFallback();
});