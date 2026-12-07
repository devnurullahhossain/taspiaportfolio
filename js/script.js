/* =========================================================
   Taspia – Portfolio  |  script.js
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- 1. Theme toggle (remembers choice) ---------- */
  const root = document.documentElement;
  const savedTheme = safeGet("theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);

  $("#themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    safeSet("theme", next);
  });

  function safeGet(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function safeSet(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      /* ignore */
    }
  }

  /* ---------- 2. Mobile menu ---------- */
  const hamburger = $("#hamburger");
  const navMenu = $("#navMenu");

  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  hamburger.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
  $$("a", navMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) setMenu(false);
  });

  /* ---------- 3. Header style + scroll progress + back-to-top ---------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 4. Active nav link (scroll spy) ---------- */
  const links = $$(".nav-link");
  const sections = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- 5. Typing effect ---------- */
  const roles = ["Graphic Designer", "Creative Logo Design", "Brand Designer", "Freelancer"];
  const typedEl = $("#typed");
  let r = 0,
    c = 0,
    deleting = false;

  function type() {
    const word = roles[r];
    typedEl.textContent = word.slice(0, c);
    let delay = deleting ? 45 : 95;

    if (!deleting && c === word.length) {
      deleting = true;
      delay = 1400;
    } else if (deleting && c === 0) {
      deleting = false;
      r = (r + 1) % roles.length;
      delay = 350;
    } else {
      c += deleting ? -1 : 1;
    }

    setTimeout(type, delay);
  }
  type();

  /* ---------- 6. Reveal on scroll (with stagger) ---------- */
  $$(".reveal").forEach((el) => {
    const siblings = $$(".reveal", el.parentElement);
    el.style.setProperty("--d", Math.min(siblings.indexOf(el), 5) * 0.08 + "s");
  });

  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.15 },
  );
  $$(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------- 7. Skill bars + percentage counter ---------- */
  function animateNumber(el, target, duration, suffix = "") {
    const start = performance.now();
    (function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }

  const skillObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const fill = $(".bar-fill", entry.target);
        const pct = $(".skill-percent", entry.target);
        const level = Number(fill.dataset.level) || 0;
        fill.style.width = level + "%";
        animateNumber(pct, level, 1600, "%");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );
  $$(".skill").forEach((s) => skillObs.observe(s));

  /* ---------- 8. Stats counter ---------- */
  const statObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $$(".stat-num", entry.target).forEach((n) => animateNumber(n, Number(n.dataset.count), 1500));
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );
  const stats = $(".about-stats");
  if (stats) statObs.observe(stats);

  /* ---------- 9. Subtle 3D tilt on project cards (desktop only) ---------- */
  if (window.matchMedia("(hover: hover) and (min-width: 1025px)").matches) {
    $$(".project").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = `translateY(-10px) perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- 10. Contact form validation ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");

  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email."),
    subject: (v) => (v.trim().length < 3 ? "Please add a subject." : ""),
    message: (v) => (v.trim().length < 10 ? "Message must be at least 10 characters." : ""),
  };

  function validateField(input) {
    const msg = rules[input.name](input.value);
    const field = input.closest(".field");
    field.classList.toggle("invalid", Boolean(msg));
    $(".error", field).textContent = msg;
    return !msg;
  }

  $$("input, textarea", form).forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(input);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = $$("input, textarea", form).map(validateField).every(Boolean);
    status.className = "form-status";
    if (!ok) {
      status.textContent = "Please fix the highlighted fields.";
      return;
    }

    /* No backend needed: opens the visitor's email app with the message filled in.
       Your real email is read from the Email link in the Contact section. */
    const to = $("#emailLink").textContent.trim();
    const data = new FormData(form);
    const body = `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;

    status.textContent = "Thank you! Your email app is opening…";
    status.classList.add("ok");
    form.reset();
  });

  /* ---------- 11. Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
