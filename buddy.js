/* Scroll companion: an original developer character that follows the reader.
   Scroll down into a new section -> drops in from above and lands.
   Scroll up into a previous section -> drives in by car.
   Each section has its own activity; eyes follow the mouse; click to make it hop & talk. */
(function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ids = ["top", "about", "experience", "projects", "skills", "contact"];
  var poses = ["wave", "idle", "coffee", "laptop", "think", "wave"];
  var SAY = {
    tr: ["Merhaba! Aşağı kaydır, sana göstereyim 👋", "2019'dan beri kod yazıyorum.", "Kahve molası ☕ 7 yıllık CRM yolculuğu", "Şu an derliyorum… ✓ build", "Hangi teknolojiyle başlasak? 💡", "Hadi konuşalım! ✉️"],
    en: ["Hi! Scroll down, I'll show you around 👋", "Writing code since 2019.", "Coffee break ☕ 7 years of CRM", "Compiling right now… ✓ build", "Which stack shall we start with? 💡", "Let's talk! ✉️"]
  };
  var CLICK = {
    tr: ["Hey! 😄", "Projelere baktın mı?", "Beni tıklamayı bırak, kod yazıyorum 😅", "C# ❤️ .NET"],
    en: ["Hey! 😄", "Did you check the projects?", "Stop poking me, I'm coding 😅", "C# ❤️ .NET"]
  };

  var svg = '' +
  '<svg viewBox="-100 -215 200 225" width="100%" height="100%" aria-hidden="true">' +
  '<ellipse cx="0" cy="2" rx="40" ry="6" class="b-shadow"/>' +
  // car (drawn behind the character's torso, over the legs)
  '<g class="p p-car">' +
    '<g class="b-wheel" transform="translate(-44,-8)"><circle r="14" class="b-tyre"/><rect x="-1.5" y="-12" width="3" height="10" class="b-rim"/></g>' +
    '<g class="b-wheel" transform="translate(46,-8)"><circle r="14" class="b-tyre"/><rect x="-1.5" y="-12" width="3" height="10" class="b-rim"/></g>' +
  '</g>' +
  '<g class="b-legs">' +
    '<rect x="-14" y="-46" width="11" height="40" rx="5" class="b-pants"/><rect x="3" y="-46" width="11" height="40" rx="5" class="b-pants"/>' +
    '<rect x="-17" y="-8" width="16" height="8" rx="4" class="b-shoe"/><rect x="1" y="-8" width="16" height="8" rx="4" class="b-shoe"/>' +
  '</g>' +
  '<g class="b-armL"><rect x="-34" y="-102" width="12" height="44" rx="6" class="b-sleeve"/><circle cx="-28" cy="-56" r="6" class="b-skin"/></g>' +
  '<rect x="-24" y="-108" width="48" height="66" rx="16" class="b-hoodie"/>' +
  '<path d="M-10,-108 L0,-94 L10,-108" class="b-collar"/>' +
  '<text x="0" y="-66" text-anchor="middle" class="b-logo">{BP}</text>' +
  '<g class="b-armR"><rect x="22" y="-102" width="12" height="44" rx="6" class="b-sleeve"/><circle cx="28" cy="-56" r="6" class="b-skin"/>' +
    '<g class="p p-coffee"><rect x="20" y="-66" width="16" height="18" rx="3" class="b-mug"/><rect x="20" y="-61" width="16" height="4" class="b-mugband"/>' +
    '<path d="M36,-62 h4 a4,4 0 0 1 0,9 h-4" class="b-handle"/></g>' +
  '</g>' +
  '<g class="b-head" transform="translate(0,-132)">' +
    '<circle r="23" class="b-skin"/>' +
    '<path d="M-24,-4 C-26,-26 -6,-34 6,-30 C18,-34 30,-20 24,-4 C20,-14 12,-18 2,-16 C-8,-20 -18,-14 -24,-4Z" class="b-hair"/>' +
    '<g class="b-eyes"><circle cx="-7" cy="-2" r="4.2" class="b-white"/><circle cx="7" cy="-2" r="4.2" class="b-white"/>' +
    '<g class="b-pupils"><circle cx="-7" cy="-2" r="2.4" class="b-pupil"/><circle cx="7" cy="-2" r="2.4" class="b-pupil"/></g></g>' +
    '<path d="M-6,8 Q0,13 6,8" class="b-mouth"/>' +
    '<circle cx="-14" cy="6" r="3.5" class="b-blush"/><circle cx="14" cy="6" r="3.5" class="b-blush"/>' +
  '</g>' +
  // laptop in front
  '<g class="p p-laptop"><path d="M-62,-36 L62,-36 L70,-30 L-70,-30Z" class="b-lapbase"/>' +
    '<rect x="-56" y="-100" width="112" height="64" rx="6" class="b-lid"/><circle cx="0" cy="-68" r="9" class="b-lapdot"/>' +
    '<text x="0" y="-64.5" text-anchor="middle" class="b-laplogo">BP</text>' +
    '<rect x="-70" y="-30" width="140" height="8" rx="4" class="b-desk"/></g>' +
  // lightbulb
  '<g class="p p-think" transform="translate(34,-182)"><circle r="12" class="b-bulb"/><rect x="-5" y="10" width="10" height="7" rx="2" class="b-bulbbase"/>' +
    '<g class="b-rays"><line x1="0" y1="-18" x2="0" y2="-25"/><line x1="15" y1="-10" x2="21" y2="-15"/><line x1="-15" y1="-10" x2="-21" y2="-15"/></g></g>' +
  // car body over the legs
  '<g class="p p-car"><path d="M-78,-14 L-72,-40 Q-66,-50 -50,-50 L-28,-50 L-28,-26 L36,-26 L56,-32 Q76,-30 78,-16 L78,-6 L-78,-6Z" class="b-carbody"/>' +
    '<rect x="64" y="-26" width="10" height="6" rx="3" class="b-light"/></g>' +
  // steam
  '<g class="p p-coffee b-steam"><path class="b-st" d="M-6,-170 q-4,-6 0,-12 q4,-6 0,-12"/><path class="b-st b-st2" d="M4,-172 q-4,-6 0,-12 q4,-6 0,-12"/></g>' +
  '</svg>';

  var el = document.createElement("div");
  el.className = "buddy";
  el.setAttribute("role", "button");
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-label", "Animated developer character");
  el.innerHTML = '<div class="buddy-bubble" aria-live="polite"></div><div class="buddy-move"><div class="buddy-fig">' + svg + '</div></div>';
  document.body.appendChild(el);
  var bubble = el.querySelector(".buddy-bubble"), move = el.querySelector(".buddy-move"), pupils = el.querySelector(".b-pupils");

  function lang() { return document.documentElement.lang === "en" ? "en" : "tr"; }
  var bubbleTimer = 0;
  function talk(text, ms) {
    bubble.textContent = text;
    bubble.classList.remove("show"); void bubble.offsetWidth; bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("show"); }, ms || 3800);
  }
  // Only one transition at a time; a new one never restarts a running one mid-way.
  var busyUntil = 0;
  function play(cls, ms) {
    if (still) return;
    var now = performance.now();
    if (now < busyUntil && move.classList.contains(cls)) return;
    move.classList.remove("hop", "drive", "poke"); void move.offsetWidth;
    move.classList.add(cls);
    busyUntil = now + ms;
    setTimeout(function () { move.classList.remove(cls); }, ms);
  }

  var current = -1, poseTimer = 0, talkTimer = 0;
  function setPose(p) { if (el.getAttribute("data-pose") !== p) el.setAttribute("data-pose", p); }
  function enter(i) {
    if (i === current) return;
    var down = i > current, first = current === -1;
    current = i;
    clearTimeout(poseTimer); clearTimeout(talkTimer);
    if (first || down || still) {
      if (!first) play("hop", 620);
      // swap the pose at the top of the hop so the change is hidden in the motion
      poseTimer = setTimeout(function () { setPose(poses[i]); }, first || still ? 0 : 200);
      talkTimer = setTimeout(function () { talk(SAY[lang()][i]); }, first ? 600 : 520);
    } else {
      setPose("car");
      play("drive", 900);
      poseTimer = setTimeout(function () { setPose(poses[i]); }, 900);
      talkTimer = setTimeout(function () { talk(SAY[lang()][i]); }, 950);
    }
  }

  function sectionIndex() {
    var mid = window.innerHeight * 0.45, idx = 0;
    for (var i = 0; i < ids.length; i++) {
      var s = document.getElementById(ids[i]);
      if (s && s.getBoundingClientRect().top <= mid) idx = i;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = ids.length - 1;
    return idx;
  }
  // Wait until the reader settles on a section (no flicker while flying past several).
  var settle = 0;
  window.addEventListener("scroll", function () {
    clearTimeout(settle);
    settle = setTimeout(function () { enter(sectionIndex()); }, 160);
  }, { passive: true });
  enter(sectionIndex());

  // eyes follow the mouse
  window.addEventListener("pointermove", function (e) {
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
    pupils.setAttribute("transform", "translate(" + (dx / d * 1.8).toFixed(2) + "," + (dy / d * 1.6).toFixed(2) + ")");
  }, { passive: true });

  function poke() {
    var lines = CLICK[lang()];
    play("poke", 700);
    talk(lines[Math.floor(Math.random() * lines.length)], 2200);
  }
  el.addEventListener("click", poke);
  el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); poke(); } });

  // re-say the current line when the language changes
  var lb = document.getElementById("langBtn");
  if (lb) lb.addEventListener("click", function () { setTimeout(function () { if (current >= 0) talk(SAY[lang()][current]); }, 0); });
})();
