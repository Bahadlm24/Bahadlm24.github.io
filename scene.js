/* Scroll-driven 3D story (Three.js r128)
   top: network sphere -> about: nebula cloud -> experience: double helix
   -> projects: six spinning cube frames -> skills: living wave surface
   -> contact: every particle re-assembles into the sphere, rings and core return. */
(function () {
  var canvas = document.getElementById("bg3d");
  if (!canvas || !window.THREE) return;
  var THREE = window.THREE;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.innerWidth < 760;

  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { canvas.remove(); return; }
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(DPR);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  var world = new THREE.Group(); scene.add(world);
  var morph = new THREE.Group(); world.add(morph);

  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var N = small ? 300 : 420, R = 2.6, TAU = Math.PI * 2;

  // ---------------- shapes ----------------
  function sphereShape() {
    var a = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
      a[i * 3] = Math.cos(th) * r * R; a[i * 3 + 1] = y * R; a[i * 3 + 2] = Math.sin(th) * r * R;
    }
    return a;
  }
  function cloudShape() {
    var a = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var lobe = i % 3, cx = [-1.6, 1.4, 0.2][lobe], cy = [0.6, -0.4, -1.4][lobe];
      var u = rnd(i) * 2 - 1, th = rnd(i + 500) * TAU, rr = Math.pow(rnd(i + 900), 0.6) * 2.2, s = Math.sqrt(1 - u * u);
      a[i * 3] = cx + Math.cos(th) * s * rr * 1.3; a[i * 3 + 1] = cy + u * rr * 0.8; a[i * 3 + 2] = Math.sin(th) * s * rr;
    }
    return a;
  }
  function helixShape() {
    var a = new Float32Array(N * 3), steps = N / 2;
    for (var i = 0; i < N; i++) {
      var strand = i % 2, k = Math.floor(i / 2);
      var ang = k * 0.2 + strand * Math.PI, y = 4.4 - (k / (steps - 1)) * 8.8;
      a[i * 3] = Math.cos(ang) * 1.45; a[i * 3 + 1] = y; a[i * 3 + 2] = Math.sin(ang) * 1.45;
    }
    return a;
  }
  var CUBE_EDGES = [[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
  var clusterCenter = [], clusterOf = new Int16Array(N);
  for (var c0 = 0; c0 < 6; c0++) clusterCenter.push([(c0 % 3 - 1) * 3.5, c0 < 3 ? 1.65 : -1.65, 0]);
  function clusterShape() {
    var a = new Float32Array(N * 3), per = Math.floor(N / 6), h = 0.62;
    for (var i = 0; i < N; i++) {
      var c = Math.min(5, Math.floor(i / per)), j = i - c * per; clusterOf[i] = c;
      var e = CUBE_EDGES[j % 12], step = Math.floor(j / 12), steps = Math.ceil(per / 12);
      var t = steps > 1 ? step / (steps - 1) : 0;
      var p0 = [(e[0] & 1) ? h : -h, (e[0] & 2) ? h : -h, (e[0] & 4) ? h : -h];
      var p1 = [(e[1] & 1) ? h : -h, (e[1] & 2) ? h : -h, (e[1] & 4) ? h : -h];
      a[i * 3] = clusterCenter[c][0] + p0[0] + (p1[0] - p0[0]) * t;
      a[i * 3 + 1] = clusterCenter[c][1] + p0[1] + (p1[1] - p0[1]) * t;
      a[i * 3 + 2] = p0[2] + (p1[2] - p0[2]) * t;
    }
    return a;
  }
  var WC = small ? 25 : 30, WR = Math.ceil(N / WC);
  function waveShape() {
    var a = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var gx = i % WC, gz = Math.floor(i / WC);
      a[i * 3] = (gx / (WC - 1) - 0.5) * 12; a[i * 3 + 1] = 0; a[i * 3 + 2] = (gz / (WR - 1) - 0.5) * 6;
    }
    return a;
  }
  var SPHERE = sphereShape();
  var shapes = [SPHERE, cloudShape(), helixShape(), clusterShape(), waveShape(), SPHERE];
  var CLUSTER = 3, WAVE = 4;

  function pairsByDist(sh, d, cap) {
    var out = [], d2 = d * d, count = new Uint8Array(N);
    for (var a = 0; a < N; a++) {
      if (count[a] >= cap) continue;
      for (var b = a + 1; b < N && count[a] < cap; b++) {
        if (count[b] >= cap) continue;
        var dx = sh[a * 3] - sh[b * 3], dy = sh[a * 3 + 1] - sh[b * 3 + 1], dz = sh[a * 3 + 2] - sh[b * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < d2) { out.push(a, b); count[a]++; count[b]++; }
      }
    }
    return out;
  }
  function helixPairs() {
    var out = [];
    for (var i = 0; i < N; i++) {
      if (i + 2 < N) out.push(i, i + 2);
      if (i % 2 === 0 && (i / 2) % 5 === 0 && i + 1 < N) out.push(i, i + 1);
    }
    return out;
  }
  var spacing = Math.sqrt((4 * Math.PI * R * R) / N);
  var shapePairs = [
    pairsByDist(SPHERE, spacing * 1.25, 4),
    pairsByDist(shapes[1], 0.55, 2),
    helixPairs(),
    pairsByDist(shapes[3], 0.42, 3),
    pairsByDist(shapes[4], 0.5, 4)
  ];
  shapePairs[5] = shapePairs[0];

  var stages = [
    { id: "top",        x: 2.9,  y: 0,     s: 0.9,  rings: 1, links: 1,   op: 1 },
    { id: "about",      x: -3.2, y: 0,     s: 0.85, rings: 0, links: 0.7, op: 0.9 },
    { id: "experience", x: 3.9,  y: 0,     s: 0.85, rings: 0, links: 0.8, op: 0.85 },
    { id: "projects",   x: 0,    y: 0,     s: 0.95, rings: 0, links: 0.9, op: 0.75 },
    { id: "skills",     x: 0,    y: -0.7,  s: 0.95, rings: 0, links: 0.7, op: 0.85 },
    { id: "contact",    x: 0,    y: -0.25, s: 0.98, rings: 1, links: 1,   op: 1 }
  ];

  // ---------------- particles (glow shader) ----------------
  var pos = new Float32Array(SPHERE);
  var colors = new Float32Array(N * 3), sizes = new Float32Array(N), seeds = new Float32Array(N);
  for (var i0 = 0; i0 < N; i0++) { sizes[i0] = 0.7 + rnd(i0 + 77) * 0.9; seeds[i0] = rnd(i0 + 1234); }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  var uniforms = { uTime: { value: 0 }, uPixel: { value: DPR }, uSize: { value: small ? 13 : 15 }, uOpacity: { value: 1 } };
  var pointMat = new THREE.ShaderMaterial({
    uniforms: uniforms, transparent: true, depthWrite: false, vertexColors: true,
    vertexShader: [
      "attribute float aSize; attribute float aSeed;",
      "uniform float uTime; uniform float uPixel; uniform float uSize;",
      "varying vec3 vColor; varying float vTw;",
      "void main(){",
      "  vec4 mv = modelViewMatrix * vec4(position,1.0);",
      "  gl_Position = projectionMatrix * mv;",
      "  vTw = 0.7 + 0.3 * sin(uTime * 1.8 + aSeed * 6.2831);",
      "  gl_PointSize = aSize * uSize * uPixel * (0.8 + 0.2 * vTw) * (6.0 / -mv.z);",
      "  vColor = color;",
      "}"
    ].join("\n"),
    fragmentShader: [
      "uniform float uOpacity; varying vec3 vColor; varying float vTw;",
      "void main(){",
      "  float d = length(gl_PointCoord - 0.5);",
      "  float core = smoothstep(0.18, 0.0, d);",
      "  float glow = pow(smoothstep(0.5, 0.0, d), 2.2);",
      "  float a = (core * 0.9 + glow * 0.6) * uOpacity * (0.6 + 0.4 * vTw);",
      "  if (a < 0.01) discard;",
      "  gl_FragColor = vec4(vColor + core * 0.35, a);",
      "}"
    ].join("\n")
  });
  morph.add(new THREE.Points(geo, pointMat));

  var maxPairs = Math.max.apply(null, shapePairs.map(function (p) { return p.length; }));
  function makeLinks() {
    var buf = new Float32Array(maxPairs * 3), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(buf, 3));
    var m = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false });
    morph.add(new THREE.LineSegments(g, m));
    return { buf: buf, geo: g, mat: m };
  }
  var linkA = makeLinks(), linkB = makeLinks();
  function fillLinks(L, pairs) {
    for (var p = 0, q = 0; p < pairs.length; p++, q += 3) {
      var n = pairs[p] * 3; L.buf[q] = pos[n]; L.buf[q + 1] = pos[n + 1]; L.buf[q + 2] = pos[n + 2];
    }
    L.geo.setDrawRange(0, pairs.length);
    L.geo.attributes.position.needsUpdate = true;
  }

  var coreMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.2, depthWrite: false });
  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), coreMat); world.add(core);
  var ringMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.35, depthWrite: false });
  function ring(radius, rx, rz) {
    var pts = [];
    for (var k = 0; k <= 160; k++) { var t = (k / 160) * TAU; pts.push(new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius)); }
    var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat);
    l.rotation.x = rx; l.rotation.z = rz; return l;
  }
  var rings = new THREE.Group();
  rings.add(ring(3.4, 1.25, 0.3), ring(3.95, 1.0, -0.5), ring(4.5, 1.45, 0.9));
  var packetMat = new THREE.MeshBasicMaterial({ transparent: true });
  var packets = [];
  rings.children.forEach(function (rg, idx) {
    for (var p = 0; p < 2; p++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), packetMat);
      rg.add(m); packets.push({ mesh: m, r: [3.4, 3.95, 4.5][idx], t: rnd(idx * 7 + p) * TAU, s: 0.35 + rnd(idx + p * 3) * 0.5 });
    }
  });
  world.add(rings);

  var P = small ? 500 : 1100, pp = new Float32Array(P * 3);
  for (var q = 0; q < P; q++) { pp[q * 3] = (rnd(q) - 0.5) * 36; pp[q * 3 + 1] = (rnd(q + 3000) - 0.5) * 44; pp[q * 3 + 2] = -rnd(q + 6000) * 20 - 2; }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  var dustMat = new THREE.PointsMaterial({ size: 0.045, transparent: true, opacity: 0.5, depthWrite: false });
  var dust = new THREE.Points(dustGeo, dustMat); scene.add(dust);

  // ---------------- theme ----------------
  var dark = true, baseLinkOp = 0.3;
  function applyColors() {
    var cs = getComputedStyle(document.documentElement);
    var c1 = new THREE.Color(cs.getPropertyValue("--accent").trim() || "#2dd4bf");
    var c2 = new THREE.Color(cs.getPropertyValue("--accent-2").trim() || "#818cf8");
    var muted = new THREE.Color(cs.getPropertyValue("--muted").trim() || "#a8a29e");
    dark = document.documentElement.getAttribute("data-theme-resolved") === "dark";
    var tmp = new THREE.Color();
    for (var i = 0; i < N; i++) {
      var f = Math.pow(rnd(i + 4321), 1.5) * 0.85;
      tmp.copy(c1).lerp(c2, f);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.attributes.color.needsUpdate = true;
    var blend = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    [pointMat, linkA.mat, linkB.mat, coreMat, ringMat].forEach(function (m) { m.blending = blend; m.needsUpdate = true; });
    linkA.mat.color = c1; linkB.mat.color = c1; coreMat.color = c2; ringMat.color = c2; packetMat.color = c2; dustMat.color = muted;
    baseLinkOp = dark ? 0.28 : 0.45; dustMat.opacity = dark ? 0.55 : 0.35;
  }
  applyColors();
  new MutationObserver(applyColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-resolved"] });

  // ---------------- layout / scroll ----------------
  var W = 1, H = 1, wide = true, anchors = [];
  function measure() {
    anchors = stages.map(function (st) {
      var el = document.getElementById(st.id);
      if (!el) return 0;
      var r = el.getBoundingClientRect();
      return r.top + window.scrollY + Math.min(r.height, window.innerHeight) * 0.5;
    });
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; wide = W >= 860;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    measure();
  }
  window.addEventListener("resize", resize);
  window.addEventListener("load", measure);
  resize(); setTimeout(measure, 800); setTimeout(measure, 2500);

  function stageAt(sc) {
    var c = sc + H * 0.5, maxScroll = document.documentElement.scrollHeight - H;
    if (sc >= maxScroll - 4) return { i: stages.length - 2, t: 1 };
    if (c <= anchors[0]) return { i: 0, t: 0 };
    for (var i = 0; i < anchors.length - 1; i++) if (c < anchors[i + 1]) return { i: i, t: (c - anchors[i]) / (anchors[i + 1] - anchors[i]) };
    return { i: stages.length - 2, t: 1 };
  }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function smooth(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  // ---------------- input ----------------
  var mx = 0, my = 0, tx = 0, ty = 0, hasPointer = false;
  var scroll = window.scrollY, lastScroll = scroll, spin = 0;
  function pointer(e) { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; hasPointer = true; }
  window.addEventListener("pointermove", pointer, { passive: true });
  window.addEventListener("pointerdown", pointer, { passive: true });
  document.addEventListener("pointerleave", function () { hasPointer = false; });
  window.addEventListener("scroll", function () { scroll = window.scrollY; }, { passive: true });

  var ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), local = new THREE.Vector3();

  // ---------------- frame ----------------
  var cur = { x: stages[0].x, y: 0, s: stages[0].s, rings: 1, links: 1, op: 1 };
  var clock = new THREE.Clock();
  function shapePoint(si, i, t, out) {
    var s = shapes[si], x = s[i * 3], y = s[i * 3 + 1], z = s[i * 3 + 2];
    if (si === WAVE) {
      y = Math.sin(x * 0.65 + t * 1.3) * 0.55 + Math.cos(z * 0.9 + t * 0.9) * 0.35 + Math.sin((x + z) * 0.4 - t) * 0.2;
    } else if (si === CLUSTER) {
      var c = clusterOf[i], cc = clusterCenter[c], ang = t * (0.35 + c * 0.05) * (c % 2 ? 1 : -1);
      var lx = x - cc[0], lz = z - cc[2], ly = y - cc[1], ca = Math.cos(ang), sa = Math.sin(ang);
      var rx = lx * ca - lz * sa, rz = lx * sa + lz * ca;
      var cb = Math.cos(ang * 0.6), sb = Math.sin(ang * 0.6);
      var ry = ly * cb - rz * sb; rz = ly * sb + rz * cb;
      x = cc[0] + rx; y = cc[1] + ry + Math.sin(t * 0.8 + c) * 0.12; z = cc[2] + rz;
    }
    out[0] = x; out[1] = y; out[2] = z;
  }
  var pa = [0, 0, 0], pb = [0, 0, 0];

  function frame() {
    var t = clock.getElapsedTime();
    uniforms.uTime.value = t;
    var st = stageAt(scroll), A = stages[st.i], B = stages[st.i + 1], k = clamp01(st.t);

    var useMouse = hasPointer && !reduce;
    if (useMouse) {
      ray.setFromCamera({ x: mx, y: -my }, camera);
      if (ray.ray.intersectPlane(plane, hit)) { local.copy(hit); morph.worldToLocal(local); } else useMouse = false;
    }

    var follow = reduce ? 1 : 0.085;
    for (var i = 0; i < N; i++) {
      var ki = smooth((k - 0.12 - seeds[i] * 0.22) / 0.55);
      shapePoint(st.i, i, t, pa); shapePoint(st.i + 1, i, t, pb);
      var x = mix(pa[0], pb[0], ki), y = mix(pa[1], pb[1], ki), z = mix(pa[2], pb[2], ki);
      var br = 1 + Math.sin(t * 0.9 + seeds[i] * 6.28) * 0.012; x *= br; y *= br; z *= br;
      if (useMouse) {
        var dx = x - local.x, dy = y - local.y, dz = z - local.z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.9) { var d = Math.sqrt(d2) + 1e-4, f = (1.38 - d) / d * 0.9; if (f > 0) { x += dx * f; y += dy * f; z += dz * f * 0.5; } }
      }
      var j = i * 3;
      pos[j] += (x - pos[j]) * follow; pos[j + 1] += (y - pos[j + 1]) * follow; pos[j + 2] += (z - pos[j + 2]) * follow;
    }
    geo.attributes.position.needsUpdate = true;
    fillLinks(linkA, shapePairs[st.i]); fillLinks(linkB, shapePairs[st.i + 1]);

    var ks = smooth(k), last = st.i + 1 === stages.length - 1;
    var mobileOp = 0.5 + 0.45 * (last ? ks : 0) + (st.i === 0 ? 0.1 * (1 - ks) : 0);
    var goal = {
      x: wide ? mix(A.x, B.x, ks) : 0, y: wide ? mix(A.y, B.y, ks) : 0.3,
      s: mix(A.s, B.s, ks) * (wide ? 1 : 0.7 + 0.22 * (last ? ks : 0)), rings: mix(A.rings, B.rings, ks),
      links: mix(A.links, B.links, ks),
      op: mix(A.op, B.op, ks) * (wide ? 1 : mobileOp)
    };
    for (var key in goal) cur[key] += (goal[key] - cur[key]) * (reduce ? 1 : 0.07);
    world.position.set(cur.x, cur.y, 0);
    world.scale.setScalar(cur.s);
    var lk = smooth((k - 0.4) / 0.3);
    linkA.mat.opacity = baseLinkOp * cur.links * (1 - lk);
    linkB.mat.opacity = baseLinkOp * cur.links * lk;
    var rs = Math.max(0.001, cur.rings);
    rings.scale.setScalar(0.6 + rs * 0.4); ringMat.opacity = 0.35 * cur.rings; packetMat.opacity = cur.rings;
    core.scale.setScalar(rs * (1 + Math.sin(t * 2) * 0.03)); coreMat.opacity = 0.2 * cur.rings;
    canvas.style.opacity = cur.op.toFixed(3);

    var vel = scroll - lastScroll; lastScroll = scroll;
    spin += vel * 0.0014; spin *= 0.94;
    tx += (mx - tx) * 0.035; ty += (my - ty) * 0.035;
    var flatW = (st.i === WAVE ? 1 - ks : 0) + (st.i + 1 === WAVE ? ks : 0);
    var flatC = (st.i === CLUSTER ? 1 - ks : 0) + (st.i + 1 === CLUSTER ? ks : 0);
    var still = Math.max(flatW, flatC);
    morph.rotation.y += (0.0016 + spin * 0.05) * (1 - still * 0.85);
    if (still > 0.5) morph.rotation.y += (Math.round(morph.rotation.y / TAU) * TAU - morph.rotation.y) * 0.05;
    morph.rotation.x = mix(ty * 0.3 + Math.sin(t * 0.3) * 0.08, 0.5 + ty * 0.15, flatW) * (1 - flatC) + flatC * ty * 0.12;
    morph.rotation.z = spin * 0.4 * (1 - still);
    core.rotation.x = t * 0.25; core.rotation.y = -t * 0.2;
    rings.rotation.y = -t * 0.08 + tx * 0.4; rings.rotation.x = ty * 0.2;
    packets.forEach(function (pk) { pk.t += 0.01 * pk.s; pk.mesh.position.set(Math.cos(pk.t) * pk.r, 0, Math.sin(pk.t) * pk.r); });
    dust.rotation.y = t * 0.008 + tx * 0.05;
    dust.position.y = scroll * 0.0025;
    camera.position.x = tx * 0.5; camera.position.y = -ty * 0.35;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  var running = false, idle = 0;
  function loop() {
    if (running) return; running = true;
    (function tick() {
      if (document.hidden) { running = false; return; }
      frame();
      if (reduce && ++idle > 60) { running = false; idle = 0; return; }
      requestAnimationFrame(tick);
    })();
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); });
  window.addEventListener("scroll", function () { if (!running) loop(); }, { passive: true });
  loop();
})();
