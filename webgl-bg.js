/* ==========================================================================
   SHASHWITA RANJAN — Persistent 3D Rose-Chrome Loom WebGL Background
   Inspired by Lenis.dev's scroll-reactive 3D sculptural backdrop.
   Includes an automatic 2D Canvas ambient fallback if WebGL/Three.js is absent.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('webglCanvas');
  if (!canvas) return;

  const state = {
    scroll: 0,
    targetScroll: 0,
    velocity: 0,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    dragRotX: 0,
    dragRotY: 0,
    dragVelX: 0,
    dragVelY: 0,
    isDraggingHero: false,
    theme: 'dark',
    pinkHex: '#ff98a2',
    hotHex: '#ff4d80',
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  let updateThreeColors = () => {};

  function initThree() {
    if (typeof window.THREE === 'undefined') return false;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return false;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 8.7);

    // Sculptural group ("Cosmic Rose-Chrome Loom")
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(0, -0.75, 0);
    scene.add(sculptureGroup);

    // Main sculpted ribbon torus knot
    const knotGeo = new THREE.TorusKnotGeometry(1.5, 0.34, 220, 40, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2c0c1c'),
      emissive: new THREE.Color('#6b1338'),
      emissiveIntensity: 0.42,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.22,
      reflectivity: 0.9,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculptureGroup.add(knotMesh);

    // Subtle luminous wireframe lattice skin wrapping the sculpture (for glowing pink highlights!)
    const wireGeo = new THREE.TorusKnotGeometry(1.58, 0.37, 110, 16, 2, 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.pinkHex),
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    sculptureGroup.add(wireMesh);

    // Delicate inner/outer cosmic loom orbital rings
    const ringGeo1 = new THREE.TorusGeometry(2.45, 0.018, 16, 140);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.pinkHex),
      transparent: true,
      opacity: 0.52,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI * 0.34, 0.4, 0);
    sculptureGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.95, 0.012, 16, 140);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.hotHex),
      transparent: true,
      opacity: 0.32,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI * 0.26, -0.5, 0.4);
    sculptureGroup.add(ring2);

    // Twinkling pink/pearl starfield particles
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: new THREE.Color('#ffdce5'),
      size: 0.05,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Cinematic Pink Studio Lighting (balanced so typography always stays crisp)
    const ambient = new THREE.AmbientLight('#ffdbe5', 0.65);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(state.pinkHex, 3.2, 24);
    keyLight.position.set(4.5, 3.4, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(state.hotHex, 3.8, 26);
    rimLight.position.set(-4.8, -2.6, 4.2);
    scene.add(rimLight);

    const topGlow = new THREE.DirectionalLight('#fff2f6', 1.05);
    topGlow.position.set(0, 6, 5);
    scene.add(topGlow);

    // Target colors for smooth theme transitions
    const targetKnotColor = new THREE.Color('#2c0c1c');
    const targetEmissive = new THREE.Color('#6b1338');
    const targetPink = new THREE.Color(state.pinkHex);
    const targetHot = new THREE.Color(state.hotHex);

    updateThreeColors = () => {
      targetPink.set(state.pinkHex);
      targetHot.set(state.hotHex);

      if (state.theme === 'dark') {
        targetKnotColor.set('#2c0c1c');
        targetEmissive.set('#6b1338');
        wireMat.opacity = 0.14;
        starMat.opacity = 0.78;
        ambient.intensity = 0.65;
      } else if (state.theme === 'blush') {
        targetKnotColor.set('#fff3f7');
        targetEmissive.set(state.pinkHex);
        wireMat.opacity = 0.22;
        starMat.opacity = 0.45;
        ambient.intensity = 1.45;
      } else {
        targetKnotColor.set('#fff6f9');
        targetEmissive.set('#b8245a');
        wireMat.opacity = 0.2;
        starMat.opacity = 0.65;
        ambient.intensity = 1.25;
      }
    };

    updateThreeColors();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smoothly interpolate inputs + interactive Hero drag momentum
      state.scroll += (state.targetScroll - state.scroll) * 0.08;
      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.06;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.06;
      state.velocity *= 0.92;
      state.dragRotX += state.dragVelX;
      state.dragRotY += state.dragVelY;
      state.dragVelX *= 0.93;
      state.dragVelY *= 0.93;

      const s = state.scroll;

      // Scroll-choreographed sculptural journey across acts
      const targetX = Math.sin(s * Math.PI * 2.2) * 1.45 + state.smoothMouseX * 0.42;
      const targetY = -0.75 + Math.sin(s * Math.PI * 1.5) * 0.8 + state.smoothMouseY * 0.26;
      const targetScale = 0.96 + Math.sin(s * Math.PI) * 0.18 + (state.isDraggingHero ? 0.05 : 0);

      sculptureGroup.position.x += (targetX - sculptureGroup.position.x) * 0.08;
      sculptureGroup.position.y += (targetY - sculptureGroup.position.y) * 0.08;
      sculptureGroup.scale.setScalar(targetScale);

      knotMesh.rotation.x = t * 0.16 + s * 4.4 + state.smoothMouseY * 0.35 + state.dragRotX;
      knotMesh.rotation.y = t * 0.24 + s * 6.2 + state.smoothMouseX * 0.45 + state.velocity * 0.015 + state.dragRotY;
      knotMesh.rotation.z = Math.sin(t * 0.3) * 0.25;
      wireMesh.rotation.copy(knotMesh.rotation);

      ring1.rotation.z = t * 0.22 + s * 3.0;
      ring2.rotation.z = -t * 0.18 - s * 2.4;

      stars.rotation.y = t * 0.018 + state.smoothMouseX * 0.08;
      stars.rotation.x = s * 0.45 + state.smoothMouseY * 0.05;

      // Smooth color & lighting interpolation
      knotMat.color.lerp(targetKnotColor, 0.06);
      knotMat.emissive.lerp(targetEmissive, 0.06);
      wireMat.color.lerp(targetPink, 0.08);
      ringMat1.color.lerp(targetPink, 0.08);
      ringMat2.color.lerp(targetHot, 0.08);
      keyLight.color.lerp(targetPink, 0.08);
      rimLight.color.lerp(targetHot, 0.08);

      renderer.render(scene, camera);
    }

    animate();
    return true;
  }

  // Rich Procedural 3D-Projected Shaded Pink Chrome Ribbon Fallback (works 100% offline!)
  function initFallback2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.9 + 0.5,
      speed: Math.random() * 0.00025 + 0.0001,
      phase: Math.random() * Math.PI * 2,
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    function draw() {
      requestAnimationFrame(draw);
      tick += 0.012;
      state.scroll += (state.targetScroll - state.scroll) * 0.08;
      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.06;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.06;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + Math.sin(state.scroll * Math.PI * 2.1) * (w * 0.14) + state.smoothMouseX * 26;
      const cy = h * 0.58 - Math.sin(state.scroll * Math.PI * 1.4) * (h * 0.1) + state.smoothMouseY * 18;
      const baseR = Math.min(w, h) * 0.19;

      // Soft sculptural bloom behind the 3D knot
      const grad = ctx.createRadialGradient(cx, cy, baseR * 0.1, cx, cy, baseR * 2.1);
      grad.addColorStop(0, state.theme === 'dark' ? 'rgba(255, 110, 165, 0.36)' : 'rgba(255, 77, 128, 0.22)');
      grad.addColorStop(1, 'rgba(255, 110, 165, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // 3D-projected shaded Torus Knot (p=2, q=3)
      const rotX = tick * 0.45 + state.scroll * 3.8 + state.smoothMouseY * 0.5;
      const rotY = tick * 0.62 + state.scroll * 5.2 + state.smoothMouseX * 0.6;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      const segs = 160;
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const u = (i / segs) * Math.PI * 2;
        const r = 0.62 + 0.36 * Math.cos(3 * u);
        let x = r * Math.cos(2 * u);
        let y = r * Math.sin(2 * u);
        let z = 0.44 * Math.sin(3 * u);

        // Rotate X then Y
        const y1 = y * cosX - z * sinX;
        const z1 = y * sinX + z * cosX;
        const x2 = x * cosY + z1 * sinY;
        const z2 = -x * sinY + z1 * cosY;

        const persp = 2.6 / (2.6 - z2);
        pts.push({
          sx: cx + x2 * baseR * persp,
          sy: cy + y1 * baseR * persp,
          z: z2,
          size: Math.max(8, (18 + z2 * 9) * persp * (baseR / 150)),
        });
      }

      // Depth-sort ribbon segments back-to-front for glossy 3D metallic look
      const segOrder = pts.map((pt, i) => ({ i, next: (i + 1) % segs, z: pt.z }));
      segOrder.sort((a, b) => a.z - b.z);

      ctx.lineCap = 'round';
      for (const s of segOrder) {
        const a = pts[s.i];
        const b = pts[s.next];
        const depth = Math.max(0, Math.min(1, (s.z + 1.1) / 2.2));
        // Outer metallic shell
        ctx.strokeStyle = state.theme === 'dark'
          ? `rgba(${Math.round(90 + depth * 165)}, ${Math.round(25 + depth * 127)}, ${Math.round(58 + depth * 108)}, ${0.45 + depth * 0.5})`
          : `rgba(${Math.round(215 + depth * 40)}, ${Math.round(70 + depth * 110)}, ${Math.round(125 + depth * 75)}, ${0.42 + depth * 0.48})`;
        ctx.lineWidth = a.size * 1.45;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();

        // Crisp specular chrome highlight ridge
        ctx.strokeStyle = `rgba(255, 240, 246, ${0.15 + depth * 0.65})`;
        ctx.lineWidth = a.size * 0.28;
        ctx.beginPath();
        ctx.moveTo(a.sx - 2, a.sy - 2);
        ctx.lineTo(b.sx - 2, b.sy - 2);
        ctx.stroke();
      }

      // Subtle glowing orbital rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tick * 0.35 + state.scroll * 2.6);
      ctx.strokeStyle = state.pinkHex;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * 1.65, baseR * 0.68, 0.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = state.hotHex;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * 1.35, baseR * 1.85, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Twinkling particles
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < -0.02) p.y = 1.02;
        const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(tick * 2 + p.phase));
        ctx.fillStyle = state.theme === 'dark' ? '#ffe0ea' : state.hotHex;
        ctx.globalAlpha = alpha * 0.72;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    draw();
  }

  if (!initThree()) {
    initFallback2D();
  }

  window.PinkWebGLStage = {
    setScroll(progress, velocity = 0) {
      state.targetScroll = Math.max(0, Math.min(1, progress));
      state.velocity = velocity;
    },
    setTheme(theme) {
      if (state.theme === theme) return;
      state.theme = theme;
      updateThreeColors();
    },
    setPinkPalette(pinkHex, hotHex) {
      state.pinkHex = pinkHex;
      state.hotHex = hotHex;
      updateThreeColors();
    },
    addDragImpulse(dx, dy) {
      state.dragVelY += dx * 0.0022;
      state.dragVelX += dy * 0.0022;
    },
    setDragging(flag) {
      state.isDraggingHero = !!flag;
    },
  };
})();
