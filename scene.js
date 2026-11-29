(function () {
  var canvas = document.getElementById("bg3d");
  if (!canvas || !window.THREE) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var THREE = window.THREE;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  var world = new THREE.Group();
  scene.add(world);

  // --- Network sphere: nodes on a fibonacci sphere, links between near neighbours
  var N = 140, R = 2.6, nodes = [];
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
    nodes.push(new THREE.Vector3(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R));
  }
  var nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
  var nodeMat = new THREE.PointsMaterial({ size: 0.075, transparent: true, opacity: 0.95, sizeAttenuation: true });
  var sphere = new THREE.Group();
  sphere.add(new THREE.Points(nodeGeo, nodeMat));

  var linkPos = [];
  for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
    if (nodes[a].distanceTo(nodes[b]) < 0.78) linkPos.push(nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z);
  }
  var linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(linkPos, 3));
  var linkMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.28 });
  sphere.add(new THREE.LineSegments(linkGeo, linkMat));

  // inner glowing core (wireframe icosahedron)
  var coreMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.18 });
  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), coreMat);
  sphere.add(core);

  // orbit rings
  var ringMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.35 });
  function ring(radius, tiltX, tiltZ) {
    var pts = [];
    for (var k = 0; k <= 128; k++) { var t = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius)); }
    var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat);
    l.rotation.x = tiltX; l.rotation.z = tiltZ; return l;
  }
  var rings = new THREE.Group();
  rings.add(ring(3.4, 1.25, 0.3), ring(3.9, 1.0, -0.5));
  sphere.add(rings);

  // data packets travelling along rings
  var packetMat = new THREE.MeshBasicMaterial();
  var packets = [];
  rings.children.forEach(function (rg, idx) {
    for (var p = 0; p < 2; p++) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), packetMat);
      rg.add(m); packets.push({ mesh: m, r: idx ? 3.9 : 3.4, t: Math.random() * 6.28, s: 0.4 + Math.random() * 0.4 });
    }
  });
  world.add(sphere);

  // --- Starfield / particles
  var P = 900, pp = new Float32Array(P * 3);
  for (var q = 0; q < P; q++) { pp[q * 3] = (Math.random() - 0.5) * 30; pp[q * 3 + 1] = (Math.random() - 0.5) * 18; pp[q * 3 + 2] = -Math.random() * 18 - 2; }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  var dustMat = new THREE.PointsMaterial({ size: 0.04, transparent: true, opacity: 0.5 });
  var dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // --- Theme-aware colours
  function applyColors() {
    var cs = getComputedStyle(document.documentElement);
    var accent = new THREE.Color(cs.getPropertyValue("--accent").trim() || "#2dd4bf");
    var accent2 = new THREE.Color(cs.getPropertyValue("--accent-2").trim() || "#818cf8");
    var muted = new THREE.Color(cs.getPropertyValue("--muted").trim() || "#a8a29e");
    var dark = document.documentElement.getAttribute("data-theme-resolved") === "dark";
    nodeMat.color = accent; linkMat.color = accent; coreMat.color = accent2; ringMat.color = accent2;
    packetMat.color = accent2; dustMat.color = muted;
    linkMat.opacity = dark ? 0.3 : 0.38; dustMat.opacity = dark ? 0.55 : 0.4;
  }
  applyColors();
  new MutationObserver(applyColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-resolved"] });

  // --- Layout: sphere on the right on wide screens, centered & faded on phones
  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    var wide = w >= 860;
    world.position.set(wide ? 2.9 : 0, wide ? 0 : 0.6, 0);
    world.scale.setScalar(wide ? 0.9 : 0.8);
    canvas.style.opacity = wide ? "1" : "0.45";
  }
  window.addEventListener("resize", resize);
  resize();

  // --- Interaction
  var mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;
  window.addEventListener("pointermove", function (e) { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; }, { passive: true });
  window.addEventListener("scroll", function () { scrollY = window.scrollY; }, { passive: true });

  var visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(canvas);
  }

  var clock = new THREE.Clock(), running = false;
  function frame() {
    var t = clock.getElapsedTime();
    tx += (mx - tx) * 0.04; ty += (my - ty) * 0.04;
    sphere.rotation.y = t * 0.12 + tx * 0.6;
    sphere.rotation.x = ty * 0.35 + Math.sin(t * 0.3) * 0.08;
    core.rotation.x = t * 0.25; core.rotation.y = -t * 0.2;
    rings.rotation.y = -t * 0.08;
    packets.forEach(function (p) { p.t += 0.01 * p.s; p.mesh.position.set(Math.cos(p.t) * p.r, 0, Math.sin(p.t) * p.r); });
    dust.rotation.y = t * 0.01 + tx * 0.05;
    dust.position.y = scrollY * 0.002;
    camera.position.x = tx * 0.4; camera.position.y = -ty * 0.3;
    camera.lookAt(0, 0, 0);
    world.position.y += ((window.innerWidth >= 860 ? 0 : 0.6) - scrollY * 0.003 - world.position.y) * 0.1;
    renderer.render(scene, camera);
  }
  function loop() {
    if (running) return; running = true;
    (function tick() {
      if (!visible || document.hidden) { running = false; return; }
      frame(); requestAnimationFrame(tick);
    })();
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); });

  if (reduce) { frame(); } else { loop(); }
})();
