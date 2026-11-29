(function () {
  var EN = {
    "skip": "Skip to content",
    "nav.about": "About", "nav.exp": "Experience", "nav.projects": "Projects", "nav.skills": "Skills", "nav.contact": "Contact",
    "hero.hi": "Hi, I'm",
    "hero.lead": "I'm a software developer building end-to-end solutions for enterprise CRM projects. I currently work at Sinpaş Yapı Tasarruf Sandığı with Microsoft Dynamics CRM, .NET Web API, SQL Server and SSRS, and in my spare time I build open-source CRM and sales tools.",
    "hero.cta1": "See my projects", "hero.cta2": "Get in touch",
    "stat.years": "years of experience", "stat.companies": "companies", "stat.projects": "enterprise CRM projects",
    "hero.status": "Sinpaş YTS · Istanbul",
    "about.title": "About",
    "about.p1": "I've been building software since 2019. On enterprise-scale CRM projects I analyse business processes, turn them into technical architecture, and build applications that are fast, maintainable and scalable.",
    "about.p2": "My core areas are CRM development with .NET, SQL-based reporting and data modelling, API integrations and data flows between systems. Working on server-client optimisation, service architectures and integration layers, I aim to add value on both performance and scalability.",
    "about.p3": "I combine my technical background with the business-analysis mindset from my Management Information Systems studies: I want to be someone who understands, improves and transforms the process, not just writes the code. In my spare time I'm building a Dynamics 365-style open-source CRM platform (OpenXrm) and a Sales Copilot for sales teams.",
    "exp.title": "Experience",
    "exp.uzman.when": "Oct 2024 — Feb 2026", "exp.istanbul": "Istanbul",
    "exp.uzman.desc": "CRM, backend, reporting and integration projects for enterprise clients across industries: SQL reports and .NET features at Penti, CRM field configuration and server-client performance at Koton, automated store-performance reporting at Ayakkabı Dünyası, and authorisation & security configuration at Borusan Group.",
    "exp.yore.when": "Jul 2023 — Jul 2024",
    "exp.yore.desc": "New CRM modules and improvements; performance optimisation through data and network traffic analysis; workflow modules on eBA Workflow and their integration with enterprise systems; SQL-based reporting.",
    "exp.afe.desc": "Development and customisation on Microsoft Dynamics 365 CRM projects; reusable JavaScript libraries for CRM forms, a QR-code integration framework, SQL reporting and hosting/SSL configuration.",
    "exp.gokbim.desc": "Developing C#-based applications, fixing bugs, testing and user support.",
    "proj.title": "Featured projects", "proj.sub": "Products I've built and open-source work.",
    "proj.wip": "In progress", "proj.code": "View code →",
    "proj.openxrm": "A Dynamics 365-style open-source CRM platform in C#: plugin pipeline, role-based access control, CRM web UI and a Vue field app.",
    "proj.copilot": "A Vue 3 app that brings customers, quotes, follow-ups and meeting insights together for sales teams; includes a Chrome extension that generates live suggestions from Google Meet captions, dynamic permissions and a TR/EN UI.",
    "proj.finans": "A personal finance app for tracking income, expenses, loans and savings goals, with trend analysis and saving tips.",
    "proj.salon.t": "Salon Tracker",
    "proj.salon": "Calendar, appointments, customers, tasks and revenue tracking for hair and barber salons.",
    "proj.jobbot": "A Node.js automation that scans LinkedIn and Kariyer.net for developer jobs, filters them and sends WhatsApp notifications.",
    "proj.ent.t": "Enterprise CRM work",
    "proj.ent": "Reporting, integration, authorisation and performance work on CRM and portal systems for companies such as Penti, Koton, Ayakkabı Dünyası, Borusan Group and Multinet.",
    "skills.title": "Skills", "skills.backend": "Backend", "skills.data": "Data", "skills.reporting": "Data modelling",
    "skills.ent": "Enterprise", "skills.tools": "Tools", "skills.lang": "Languages",
    "skills.tr": "Turkish — native", "skills.en": "English — B2", "skills.de": "German — A1",
    "edu.title": "Education & certificates",
    "edu.mis": "Management Information Systems (BSc)", "edu.cp": "Computer Programming (Associate)",
    "edu.udemy": "REST API Development with .NET Core & SQL",
    "contact.title": "Let's work together",
    "contact.sub": "If you'd like to talk about CRM, integrations, backend or product development, drop me a line.",
    "contact.copy": "Copy email", "contact.copied": "Copied!",
    "exp.sinpas.when": "Feb 2026 — Present",
    "exp.sinpas.role": "Associate Software Development Specialist",
    "exp.istanbul2": "Istanbul",
    "exp.sinpas.desc": "Developing, integrating and reporting on enterprise CRM systems. C# plug-ins, JavaScript form logic and process automation on Microsoft Dynamics CRM; .NET Web API services for mobile apps and internal systems; parametric management reports with SSRS; REST/SOAP and RabbitMQ integrations; root-cause analysis in production and CI/CD improvements.",
    "exp.afe.when": "Jan 2023 — Jun 2023",
    "exp.gokbim.when": "Sep 2022 — Oct 2022",
    "exp.sarica.when": "Aug 2019 — Aug 2021",
    "exp.sarica.desc": "Custom web applications with C# and .NET, SQL database optimisation, dynamic websites with PHP and user interfaces with CSS.",
    "footer": "Hosted on GitHub Pages."
  };

  var root = document.documentElement;
  var nodes = document.querySelectorAll("[data-i18n]");
  var TR = {};
  nodes.forEach(function (n) { TR[n.getAttribute("data-i18n")] = n.textContent; });
  TR["contact.copied"] = "Kopyalandı!";

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var lang = load("lang") || (/^tr/i.test(navigator.language || "") ? "tr" : "en");
  var langBtn = document.getElementById("langBtn");
  function applyLang(l) {
    lang = l;
    var dict = l === "en" ? EN : TR;
    nodes.forEach(function (n) { var k = n.getAttribute("data-i18n"); if (dict[k]) n.textContent = dict[k]; });
    root.lang = l;
    langBtn.textContent = l === "en" ? "TR" : "EN";
    langBtn.setAttribute("aria-label", l === "en" ? "Türkçeye geç" : "Switch to English");
  }
  langBtn.addEventListener("click", function () { applyLang(lang === "en" ? "tr" : "en"); store("lang", lang); });
  applyLang(lang);

  var themeBtn = document.getElementById("themeBtn");
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function resolved() { var t = root.getAttribute("data-theme"); return t || (mq.matches ? "dark" : "light"); }
  function syncTheme() { root.setAttribute("data-theme-resolved", resolved()); }
  var saved = load("theme"); if (saved) root.setAttribute("data-theme", saved);
  syncTheme(); mq.addEventListener && mq.addEventListener("change", syncTheme);
  themeBtn.addEventListener("click", function () {
    var next = resolved() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next); store("theme", next); syncTheme();
  });

  var copyBtn = document.getElementById("copyBtn");
  copyBtn.addEventListener("click", function () {
    var done = function () {
      copyBtn.textContent = (lang === "en" ? EN : TR)["contact.copied"];
      setTimeout(function () { copyBtn.textContent = (lang === "en" ? EN : TR)["contact.copy"]; }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText("bahadirperveli01@gmail.com").then(done, done); else done();
  });

  var y = new Date().getFullYear();
  document.getElementById("year").textContent = y;
  document.getElementById("yearsStat").textContent = (y - 2019) + "+";

  // Scroll reveal
  document.querySelectorAll(".stagger").forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--i", i); });
  });
  var bar = document.getElementById("progressBar");
  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0).toFixed(4) + ")";
  }
  window.addEventListener("scroll", progress, { passive: true }); progress();

  var rev = document.querySelectorAll(".reveal, .stagger, .reveal-h");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add("in"); }); }

  // 3D tilt + cursor glow on cards (pointer devices only)
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".card.tilt").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
      if (fine && !still) c.style.transform = "perspective(800px) rotateX(" + ((0.5 - py) * 8) + "deg) rotateY(" + ((px - 0.5) * 10) + "deg) translateZ(6px)";
    });
    c.addEventListener("pointerleave", function () { c.style.transform = ""; });
  });

  // Typed role line (follows the active language)
  var ROLES = {
    tr: ["CRM Geliştirici", ".NET & C# Geliştirici", "Dynamics 365 Uzmanı", "SQL & Raporlama", "Entegrasyon Mimarı"],
    en: ["CRM Developer", ".NET & C# Developer", "Dynamics 365 Specialist", "SQL & Reporting", "Integration Builder"]
  };
  var roleEl = document.getElementById("role");
  if (roleEl) {
    var ri = 0, ci = 0, del = false;
    if (still) { roleEl.textContent = ROLES[lang][0]; }
    else (function type() {
      var list = ROLES[lang] || ROLES.tr, word = list[ri % list.length];
      if (!del) { ci++; if (ci >= word.length) { del = true; roleEl.textContent = word; return setTimeout(type, 1600); } }
      else { ci--; if (ci <= 0) { del = false; ri++; } }
      roleEl.textContent = word.slice(0, ci);
      setTimeout(type, del ? 35 : 70);
    })();
    langBtn.addEventListener("click", function () { if (still) roleEl.textContent = ROLES[lang][0]; });
  }

  // Count-up stats
  var counters = document.querySelectorAll("[data-count]");
  function countUp(el) {
    var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", t0 = null;
    if (still) { el.textContent = end + suf; return; }
    (function step(ts) {
      if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e) + suf; if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  document.getElementById("yearsStat").setAttribute("data-count", String(y - 2019));
  setTimeout(function () { counters.forEach(countUp); }, 900);

  // Cursor glow (fine pointers only)
  if (fine && !still) {
    var glow = document.querySelector(".cursor-glow"), gx = -999, gy = -999, cx = gx, cy = gy, raf = 0;
    window.addEventListener("pointermove", function (e) {
      gx = e.clientX; gy = e.clientY; document.body.classList.add("has-cursor");
      if (!raf) raf = requestAnimationFrame(function mv() {
        cx += (gx - cx) * 0.18; cy += (gy - cy) * 0.18;
        glow.style.setProperty("--cx", cx + "px"); glow.style.setProperty("--cy", cy + "px");
        raf = (Math.abs(gx - cx) + Math.abs(gy - cy) > 0.5) ? requestAnimationFrame(mv) : 0;
      });
    }, { passive: true });
    document.addEventListener("pointerleave", function () { document.body.classList.remove("has-cursor"); });

    // Magnetic buttons
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  // Mobile menu
  var menuBtn = document.getElementById("menuBtn"), nav = document.getElementById("mainNav");
  if (menuBtn && nav) {
    var MENU = { tr: ["Menü", "Menüyü kapat"], en: ["Menu", "Close menu"] };
    function setMenu(open) {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", MENU[lang][open ? 1 : 0]);
    }
    menuBtn.addEventListener("click", function (e) { e.stopPropagation(); setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !nav.contains(e.target)) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth >= 860) setMenu(false); });
    langBtn.addEventListener("click", function () { setMenu(nav.classList.contains("open")); });
    setMenu(false);
  }

  // Scroll-linked timeline line + active item
  var tl = document.querySelector(".timeline"), tlItems = tl ? tl.querySelectorAll(":scope > li") : [];
  function timeline() {
    if (!tl) return;
    var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.6;
    var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    tl.style.setProperty("--tl", p.toFixed(4));
    tlItems.forEach(function (li) { var lr = li.getBoundingClientRect(); li.classList.toggle("active", lr.top < mid && lr.bottom > mid - 40); });
  }
  window.addEventListener("scroll", timeline, { passive: true }); timeline();
})();
