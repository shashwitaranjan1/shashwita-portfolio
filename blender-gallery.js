/* ==========================================================================
   SHASHWITA RANJAN — Interactive 3D Blender Studio Gallery +
   Fullscreen 3D Inspector Modal with Live 4-Shader Switcher!
   Shaders: 0 = Satin Clay + Hover Wire | 1 = Liquid Pink Chrome |
            2 = Full Neon Wireframe     | 3 = Animated Pink X-Ray Scan
   ========================================================================== */

(function () {
  const modelsData = window.SHASHWITA_BLENDER_MODELS;
  const stageCards = Array.from(document.querySelectorAll('.blender-card[data-model]'));
  const sectionEl = document.getElementById('blender');
  if (!modelsData || !stageCards.length || typeof window.THREE === 'undefined') return;

  const MODEL_PRESETS = {
    'alien-spaceship': { rx: 0.34, ry: -0.58, rz: 0.06, camZ: 3.65, radius: 0.74, sub: 'Mirrored Subdivision Hull · Sci-Fi Craft' },
    'heart-head': { rx: 0.14, ry: -0.28, rz: 0.0, camZ: 4.35, radius: 0.74, sub: 'Symmetrical 3D Character Sculpt' },
    guitar: { rx: 0.14, ry: -0.38, rz: 0.26, camZ: 5.05, radius: 0.72, sub: 'Multi-Mesh Instrument · Fretboard & Body' },
    'audio-cassette': { rx: 0.96, ry: -0.34, rz: 0.08, camZ: 4.95, radius: 0.74, sub: 'Retro Dual-Reel Tape Shell' },
    'floppy-disk': { rx: 1.02, ry: -0.32, rz: 0.06, camZ: 5.15, radius: 0.74, sub: 'Vintage 3.5" Storage Prop' },
    'chair-table': { rx: 0.34, ry: 0.56, rz: 0.0, camZ: 4.95, radius: 0.78, sub: 'Low-Poly Interior Furniture Pair' },
  };

  const sharedPink = new THREE.Color('#ff98a2');
  const sharedHot = new THREE.Color('#ff2e93');
  const sharedTime = { value: 0 };

  // Single Shared Offscreen WebGLRenderer (powers all 6 gallery cards + fullscreen inspector!)
  const offscreenCanvas = document.createElement('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: offscreenCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Multi-Mode Studio Surface Shader (Clay+Hover / Pink Chrome / Wire / X-Ray Scan)
  function createSculptMaterial(baseRgb, uniforms) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBaseColor: { value: new THREE.Color(baseRgb[0], baseRgb[1], baseRgb[2]) },
        uPink: uniforms.uPink,
        uHotPink: uniforms.uHotPink,
        uHoverPoint: uniforms.uHoverPoint,
        uHoverStrength: uniforms.uHoverStrength,
        uRadius: uniforms.uRadius,
        uFullWire: uniforms.uFullWire,
        uShaderMode: uniforms.uShaderMode,
        uTime: sharedTime,
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uBaseColor;
        uniform vec3 uPink;
        uniform vec3 uHotPink;
        uniform vec3 uHoverPoint;
        uniform float uHoverStrength;
        uniform float uRadius;
        uniform float uFullWire;
        uniform float uShaderMode;
        uniform float uTime;

        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewDir);
          if (!gl_FrontFacing) N = -N;

          vec3 L1 = normalize(vec3(2.8, 3.6, 4.2));
          vec3 L2 = normalize(vec3(-3.2, -1.4, 2.2));
          vec3 L3 = normalize(vec3(0.0, 2.5, -3.5));

          float diff1 = max(dot(N, L1), 0.0);
          float diff2 = max(dot(N, L2), 0.0);
          float diff3 = max(dot(N, L3), 0.0);

          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);
          float spec = pow(max(dot(N, H1), 0.0), 34.0) * 0.42;
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

          // MODE 1: LIQUID PINK CHROME SHADER
          if (uShaderMode > 0.5 && uShaderMode < 1.5) {
            vec3 R = reflect(-V, N);
            float envGrad = smoothstep(-0.7, 0.85, R.y);
            float envBand = pow(max(0.0, sin(R.x * 3.8 + R.y * 2.4)), 4.0);
            vec3 chromeBase = mix(vec3(0.18, 0.04, 0.12), uPink * 1.15, envGrad);
            chromeBase = mix(chromeBase, uHotPink * 1.25, envBand * 0.45);
            float sharpSpec1 = pow(max(dot(N, H1), 0.0), 92.0) * 1.15;
            float sharpSpec2 = pow(max(dot(N, H2), 0.0), 48.0) * 0.55;
            vec3 col = chromeBase + vec3(1.0, 0.94, 0.98) * (sharpSpec1 + fresnel * 0.72) + uPink * sharpSpec2;
            float dist = distance(vWorldPos, uHoverPoint);
            float ring = exp(-pow((dist - uRadius * 0.86) * 7.5, 2.0)) * uHoverStrength;
            col += uHotPink * ring * 0.7;
            gl_FragColor = vec4(col, 1.0);
            return;
          }

          // MODE 3: ANIMATED PINK X-RAY LASER SCAN
          if (uShaderMode > 2.5) {
            float scanY = sin(uTime * 1.65) * 1.35;
            float scanBand = exp(-pow((vWorldPos.y - scanY) * 6.5, 2.0));
            vec3 glass = mix(vec3(0.08, 0.02, 0.06), uHotPink * 0.95, fresnel * 0.92);
            glass += mix(uPink, vec3(1.0, 0.95, 0.98), 0.5) * scanBand * 0.95;
            float alpha = clamp(0.24 + fresnel * 0.58 + scanBand * 0.45, 0.0, 0.92);
            gl_FragColor = vec4(glass, alpha);
            return;
          }

          // MODE 0 (CLAY + HOVER WIRE) & MODE 2 (FULL WIRE)
          vec3 clay = mix(vec3(0.24, 0.16, 0.23), uBaseColor * vec3(0.76, 0.66, 0.74), 0.52);
          vec3 lit = clay * (0.34 + diff1 * 0.78)
                   + uPink * (diff2 * 0.24 + fresnel * 0.42)
                   + vec3(1.0, 0.92, 0.96) * (spec + diff3 * 0.18);

          float dist = distance(vWorldPos, uHoverPoint);
          float spot = smoothstep(uRadius, uRadius * 0.12, dist) * uHoverStrength;
          float wireMode = max(uFullWire, step(1.5, uShaderMode));
          float zone = max(spot, wireMode * 0.94);

          float ring = exp(-pow((dist - uRadius * 0.86) * 7.5, 2.0)) * uHoverStrength * (1.0 - wireMode);

          vec3 xrayInterior = lit * 0.22 + uHotPink * (0.12 + fresnel * 0.34);
          vec3 finalColor = mix(lit, xrayInterior, zone * 0.9);
          finalColor += mix(uHotPink, uPink, 0.5) * ring * 0.65;

          float alpha = mix(1.0, 0.68, zone);
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
    });
  }

  // True Blender Quad Wireframe Edge Shader (supports all 4 studio modes!)
  function createWireMaterial(uniforms, isBackXray) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPink: uniforms.uPink,
        uHotPink: uniforms.uHotPink,
        uHoverPoint: uniforms.uHoverPoint,
        uHoverStrength: uniforms.uHoverStrength,
        uRadius: uniforms.uRadius,
        uFullWire: uniforms.uFullWire,
        uShaderMode: uniforms.uShaderMode,
        uTime: sharedTime,
        uIsBack: { value: isBackXray ? 1.0 : 0.0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        uniform float uIsBack;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vec4 clipPos = projectionMatrix * viewMatrix * worldPos;
          if (uIsBack < 0.5) {
            clipPos.z -= 0.00065 * clipPos.w;
          }
          gl_Position = clipPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uPink;
        uniform vec3 uHotPink;
        uniform vec3 uHoverPoint;
        uniform float uHoverStrength;
        uniform float uRadius;
        uniform float uFullWire;
        uniform float uShaderMode;
        uniform float uTime;
        uniform float uIsBack;

        varying vec3 vWorldPos;

        void main() {
          float dist = distance(vWorldPos, uHoverPoint);
          float spot = smoothstep(uRadius * 1.15, 0.0, dist) * uHoverStrength;
          float hotCore = smoothstep(uRadius * 0.55, 0.0, dist) * uHoverStrength;

          // X-Ray Scan mode sweeps a bright neon pink laser across all wireframe edges
          float scanReveal = 0.0;
          if (uShaderMode > 2.5) {
            float scanY = sin(uTime * 1.65) * 1.35;
            float band = exp(-pow((vWorldPos.y - scanY) * 4.2, 2.0));
            scanReveal = clamp(0.28 + band * 0.95, 0.0, 1.0);
          }

          float fullMode = max(uFullWire, (uShaderMode > 1.5 && uShaderMode < 2.5) ? 1.0 : 0.0);
          float reveal = max(max(spot, fullMode), scanReveal);

          vec3 edgeColor = mix(uHotPink, uPink, clamp(reveal * 0.85, 0.0, 1.0));
          edgeColor = mix(edgeColor, vec3(1.0, 0.92, 0.97), max(hotCore * 0.55, scanReveal * 0.4));

          float alpha;
          if (uIsBack > 0.5) {
            alpha = reveal * (uShaderMode > 2.5 ? 0.38 : 0.24);
          } else {
            alpha = mix(0.025, 1.0, clamp(reveal * 1.25, 0.0, 1.0));
          }

          if (alpha < 0.015) discard;
          gl_FragColor = vec4(edgeColor, alpha);
        }
      `,
      transparent: true,
      depthTest: !isBackXray,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  // Helper to construct a Three.js scene + raycastable meshes + edge lines for a model slug
  function buildModelRig(slug, camZOverride, radiusOverride) {
    const data = modelsData[slug];
    const preset = MODEL_PRESETS[slug] || { rx: 0.3, ry: -0.5, rz: 0, camZ: 4.2, radius: 0.75 };
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 4 / 3, 0.1, 40);
    camera.position.set(0, 0.12, camZOverride || preset.camZ);
    camera.lookAt(0, 0, 0);

    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(preset.rx, preset.ry, preset.rz);
    scene.add(rootGroup);

    const uniforms = {
      uPink: { value: sharedPink },
      uHotPink: { value: sharedHot },
      uHoverPoint: { value: new THREE.Vector3(0, 0, 0) },
      uHoverStrength: { value: 0.0 },
      uRadius: { value: radiusOverride || preset.radius },
      uFullWire: { value: 0.0 },
      uShaderMode: { value: 0.0 },
    };

    const solidMeshes = [];
    const wireFrontMat = createWireMaterial(uniforms, false);
    const wireBackMat = createWireMaterial(uniforms, true);

    data.parts.forEach((part) => {
      if (part.pos && part.pos.length) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(part.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(part.nrm, 3));
        geo.computeBoundingSphere();

        const solidMat = createSculptMaterial(part.mat.color || [0.8, 0.8, 0.8], uniforms);
        const mesh = new THREE.Mesh(geo, solidMat);
        rootGroup.add(mesh);
        solidMeshes.push(mesh);
      }

      if (part.edges && part.edges.length) {
        const edgeGeo = new THREE.BufferGeometry();
        edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(part.edges, 3));
        rootGroup.add(new THREE.LineSegments(edgeGeo, wireBackMat));
        rootGroup.add(new THREE.LineSegments(edgeGeo, wireFrontMat));
      }
    });

    const sampleLocalPts = [];
    data.parts.forEach((part) => {
      const p = part.edges && part.edges.length ? part.edges : part.pos;
      const step = Math.max(3, Math.floor(p.length / 450) * 3);
      for (let i = 0; i < p.length; i += step) {
        sampleLocalPts.push(new THREE.Vector3(p[i], p[i + 1], p[i + 2]));
      }
    });

    return { data, preset, scene, camera, rootGroup, uniforms, solidMeshes, sampleLocalPts };
  }

  // =========================================================================
  // 1. GALLERY GRID INSTANCES (All 6 Live Cards)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const instances = [];

  stageCards.forEach((card) => {
    const slug = card.dataset.model;
    const canvas = card.querySelector('.blender-card__canvas');
    const viewportEl = card.querySelector('.blender-card__viewport');
    const wireBtn = card.querySelector('.blender-wire-btn');
    const inspectBtn = card.querySelector('.blender-inspect-btn');
    const statsEl = card.querySelector('.blender-card__stats');
    if (!modelsData[slug] || !canvas || !viewportEl) return;

    const rig = buildModelRig(slug);
    const ctx2d = canvas.getContext('2d');
    if (statsEl) {
      statsEl.textContent = `${rig.data.verts} VERTS · ${rig.data.edges} EDGES`;
    }

    const inst = {
      slug,
      card,
      viewportEl,
      canvas,
      ctx2d,
      ...rig,
      isHovered: false,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      rotX: rig.preset.rx,
      rotY: rig.preset.ry,
      targetRotX: rig.preset.rx,
      targetRotY: rig.preset.ry,
      pointerNdc: new THREE.Vector2(99, 99),
      targetHoverPoint: new THREE.Vector3(0, 0, 0),
      targetHoverStrength: 0,
      fullWireOn: false,
      tempWorld: new THREE.Vector3(),
      tempClosest: new THREE.Vector3(),
    };

    viewportEl.addEventListener('pointermove', (e) => {
      const rect = viewportEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      inst.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      inst.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      inst.isHovered = true;

      if (inst.isDragging) {
        const dx = e.clientX - inst.dragStartX;
        const dy = e.clientY - inst.dragStartY;
        inst.dragStartX = e.clientX;
        inst.dragStartY = e.clientY;
        inst.targetRotY += dx * 0.011;
        inst.targetRotX = Math.max(-1.45, Math.min(1.45, inst.targetRotX + dy * 0.011));
      }
    });

    viewportEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      inst.isDragging = true;
      inst.dragStartX = e.clientX;
      inst.dragStartY = e.clientY;
      viewportEl.classList.add('is-dragging');
      if (viewportEl.setPointerCapture) {
        try {
          viewportEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    });

    const endDrag = () => {
      inst.isDragging = false;
      viewportEl.classList.remove('is-dragging');
    };
    viewportEl.addEventListener('pointerup', endDrag);
    viewportEl.addEventListener('pointercancel', endDrag);

    viewportEl.addEventListener('pointerleave', () => {
      inst.isHovered = false;
      inst.isDragging = false;
      viewportEl.classList.remove('is-dragging');
      inst.targetHoverStrength = 0;
    });

    if (wireBtn) {
      wireBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        inst.fullWireOn = !inst.fullWireOn;
        wireBtn.classList.toggle('is-active', inst.fullWireOn);
        wireBtn.setAttribute('aria-pressed', String(inst.fullWireOn));
        wireBtn.textContent = inst.fullWireOn ? 'WIRE: ON' : 'WIREFRAME';
      });
    }

    if (inspectBtn) {
      inspectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openInspector(slug);
      });
    }

    instances.push(inst);
  });

  // =========================================================================
  // 2. FULLSCREEN 3D STUDIO INSPECTOR MODAL + LIVE 4-SHADER SWITCHER
  // =========================================================================
  const inspectorModal = document.getElementById('blenderModal');
  const inspectorCloseBtn = document.getElementById('blenderModalClose');
  const inspectorViewport = document.getElementById('inspectorViewport');
  const inspectorCanvas = document.getElementById('inspectorCanvas');
  const inspectorTitle = document.getElementById('inspectorTitle');
  const inspectorSub = document.getElementById('inspectorSub');
  const inspectorStats = document.getElementById('inspectorStats');
  const shaderButtons = Array.from(document.querySelectorAll('.shader-btn[data-shader]'));
  const modelSwitchButtons = Array.from(document.querySelectorAll('.model-switch-btn[data-switch-model]'));
  const zoomInBtn = document.getElementById('inspectorZoomIn');
  const zoomOutBtn = document.getElementById('inspectorZoomOut');
  const resetViewBtn = document.getElementById('inspectorReset');
  const autoSpinBtn = document.getElementById('inspectorSpin');

  const inspector = {
    open: false,
    slug: 'alien-spaceship',
    rig: null,
    ctx2d: inspectorCanvas ? inspectorCanvas.getContext('2d') : null,
    shaderMode: 0,
    autoSpin: true,
    isHovered: false,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    rotX: 0.34,
    rotY: -0.58,
    targetRotX: 0.34,
    targetRotY: -0.58,
    camZ: 3.8,
    targetCamZ: 3.8,
    pointerNdc: new THREE.Vector2(99, 99),
    targetHoverPoint: new THREE.Vector3(),
    targetHoverStrength: 0,
    tempWorld: new THREE.Vector3(),
    tempClosest: new THREE.Vector3(),
  };

  function loadInspectorModel(slug) {
    if (!modelsData[slug]) return;
    inspector.slug = slug;
    const preset = MODEL_PRESETS[slug] || { rx: 0.3, ry: -0.5, rz: 0, camZ: 4.0, radius: 0.85, sub: '' };
    inspector.rig = buildModelRig(slug, Math.max(3.3, preset.camZ - 0.55), 0.82);
    inspector.rig.uniforms.uShaderMode.value = inspector.shaderMode;
    inspector.rotX = preset.rx;
    inspector.rotY = preset.ry;
    inspector.targetRotX = preset.rx;
    inspector.targetRotY = preset.ry;
    inspector.camZ = Math.max(3.3, preset.camZ - 0.55);
    inspector.targetCamZ = inspector.camZ;

    if (inspectorTitle) inspectorTitle.textContent = inspector.rig.data.title;
    if (inspectorSub) inspectorSub.textContent = preset.sub || 'Blender 3D Sculpt';
    if (inspectorStats) {
      inspectorStats.textContent = `${inspector.rig.data.verts} VERTS · ${inspector.rig.data.tris} TRIS · ${inspector.rig.data.edges} EDGES`;
    }

    modelSwitchButtons.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.switchModel === slug);
    });
  }

  function setInspectorShader(mode) {
    inspector.shaderMode = mode;
    if (inspector.rig) {
      inspector.rig.uniforms.uShaderMode.value = mode;
    }
    shaderButtons.forEach((btn) => {
      const active = Number(btn.dataset.shader) === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function openInspector(slug) {
    if (!inspectorModal) return;
    loadInspectorModel(slug);
    inspector.open = true;
    inspectorModal.classList.add('is-open');
    inspectorModal.setAttribute('aria-hidden', 'false');
    if (window.PortfolioApp) window.PortfolioApp.pauseScroll();
    if (inspectorCloseBtn) inspectorCloseBtn.focus({ preventScroll: true });
  }

  function closeInspector() {
    if (!inspectorModal || !inspector.open) return;
    inspector.open = false;
    inspectorModal.classList.remove('is-open');
    inspectorModal.setAttribute('aria-hidden', 'true');
    if (window.PortfolioApp) window.PortfolioApp.resumeScroll();
  }

  if (inspectorViewport) {
    inspectorViewport.addEventListener('pointermove', (e) => {
      const rect = inspectorViewport.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      inspector.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      inspector.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      inspector.isHovered = true;

      if (inspector.isDragging) {
        const dx = e.clientX - inspector.dragStartX;
        const dy = e.clientY - inspector.dragStartY;
        inspector.dragStartX = e.clientX;
        inspector.dragStartY = e.clientY;
        inspector.targetRotY += dx * 0.01;
        inspector.targetRotX = Math.max(-1.45, Math.min(1.45, inspector.targetRotX + dy * 0.01));
      }
    });

    inspectorViewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      inspector.isDragging = true;
      inspector.dragStartX = e.clientX;
      inspector.dragStartY = e.clientY;
      inspectorViewport.classList.add('is-dragging');
      if (inspectorViewport.setPointerCapture) {
        try {
          inspectorViewport.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    });

    const stopInspectorDrag = () => {
      inspector.isDragging = false;
      inspectorViewport.classList.remove('is-dragging');
    };
    inspectorViewport.addEventListener('pointerup', stopInspectorDrag);
    inspectorViewport.addEventListener('pointercancel', stopInspectorDrag);
    inspectorViewport.addEventListener('pointerleave', () => {
      inspector.isHovered = false;
      inspector.isDragging = false;
      inspectorViewport.classList.remove('is-dragging');
      inspector.targetHoverStrength = 0;
    });

    inspectorViewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        inspector.targetCamZ = Math.max(2.1, Math.min(7.5, inspector.targetCamZ + e.deltaY * 0.003));
      },
      { passive: false }
    );
  }

  shaderButtons.forEach((btn) => {
    btn.addEventListener('click', () => setInspectorShader(Number(btn.dataset.shader)));
  });

  modelSwitchButtons.forEach((btn) => {
    btn.addEventListener('click', () => loadInspectorModel(btn.dataset.switchModel));
  });

  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => {
      inspector.targetCamZ = Math.max(2.1, inspector.targetCamZ - 0.55);
    });
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => {
      inspector.targetCamZ = Math.min(7.5, inspector.targetCamZ + 0.55);
    });
  }
  if (resetViewBtn) {
    resetViewBtn.addEventListener('click', () => {
      const p = MODEL_PRESETS[inspector.slug] || { rx: 0.3, ry: -0.5, camZ: 4.0 };
      inspector.targetRotX = p.rx;
      inspector.targetRotY = p.ry;
      inspector.targetCamZ = Math.max(3.3, p.camZ - 0.55);
    });
  }
  if (autoSpinBtn) {
    autoSpinBtn.addEventListener('click', () => {
      inspector.autoSpin = !inspector.autoSpin;
      autoSpinBtn.classList.toggle('is-active', inspector.autoSpin);
      autoSpinBtn.textContent = inspector.autoSpin ? 'SPIN: ON' : 'SPIN: OFF';
    });
  }

  if (inspectorCloseBtn) inspectorCloseBtn.addEventListener('click', closeInspector);
  if (inspectorModal) {
    inspectorModal.addEventListener('click', (e) => {
      if (e.target === inspectorModal) closeInspector();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeInspector();
  });

  // =========================================================================
  // 3. UNIFIED 60FPS RENDER LOOP
  // =========================================================================
  let sectionVisible = true;
  if ('IntersectionObserver' in window && sectionEl) {
    const io = new IntersectionObserver(
      (entries) => {
        sectionVisible = entries[0].isIntersecting;
      },
      { rootMargin: '250px 0px' }
    );
    io.observe(sectionEl);
  }

  function updateRaycast(targetObj, rig) {
    if (targetObj.isHovered) {
      raycaster.setFromCamera(targetObj.pointerNdc, rig.camera);
      const hits = raycaster.intersectObjects(rig.solidMeshes, false);
      if (hits.length > 0) {
        targetObj.targetHoverPoint.copy(hits[0].point);
        targetObj.targetHoverStrength = 1.0;
      } else {
        let bestDistSq = 0.24;
        let found = false;
        for (let i = 0; i < rig.sampleLocalPts.length; i++) {
          targetObj.tempWorld.copy(rig.sampleLocalPts[i]).applyMatrix4(rig.rootGroup.matrixWorld);
          raycaster.ray.closestPointToPoint(targetObj.tempWorld, targetObj.tempClosest);
          const dSq = targetObj.tempWorld.distanceToSquared(targetObj.tempClosest);
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            targetObj.targetHoverPoint.copy(targetObj.tempWorld);
            found = true;
          }
        }
        targetObj.targetHoverStrength = found ? 0.92 : 0.0;
      }
    } else {
      targetObj.targetHoverStrength = 0.0;
    }
  }

  let lastTime = performance.now();

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    sharedTime.value = now * 0.001;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Priority 1: Fullscreen 3D Studio Inspector when open
    if (inspector.open && inspector.rig && inspectorViewport && inspectorCanvas && inspector.ctx2d) {
      const rect = inspectorViewport.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        const cssW = Math.round(rect.width);
        const cssH = Math.round(rect.height);
        const targetW = Math.round(cssW * dpr);
        const targetH = Math.round(cssH * dpr);
        if (inspectorCanvas.width !== targetW || inspectorCanvas.height !== targetH) {
          inspectorCanvas.width = targetW;
          inspectorCanvas.height = targetH;
        }

        if (inspector.autoSpin && !inspector.isDragging) {
          inspector.targetRotY += dt * 0.42;
        }
        inspector.rotX += (inspector.targetRotX - inspector.rotX) * 0.12;
        inspector.rotY += (inspector.targetRotY - inspector.rotY) * 0.12;
        inspector.camZ += (inspector.targetCamZ - inspector.camZ) * 0.12;

        const rig = inspector.rig;
        rig.rootGroup.rotation.set(inspector.rotX, inspector.rotY, rig.preset.rz);
        rig.rootGroup.position.y = Math.sin(now * 0.0015) * 0.04;
        rig.rootGroup.updateMatrixWorld(true);

        rig.camera.position.z = inspector.camZ;
        rig.camera.aspect = cssW / cssH;
        rig.camera.updateProjectionMatrix();

        updateRaycast(inspector, rig);
        rig.uniforms.uHoverPoint.value.lerp(inspector.targetHoverPoint, 0.24);
        rig.uniforms.uHoverStrength.value +=
          (inspector.targetHoverStrength - rig.uniforms.uHoverStrength.value) * 0.18;

        renderer.setSize(cssW, cssH, false);
        renderer.clear();
        renderer.render(rig.scene, rig.camera);

        inspector.ctx2d.clearRect(0, 0, targetW, targetH);
        inspector.ctx2d.drawImage(offscreenCanvas, 0, 0, targetW, targetH);
      }
      return;
    }

    if (!sectionVisible) return;

    // Priority 2: Gallery Bento Cards
    for (const inst of instances) {
      const rect = inst.viewportEl.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) continue;
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) continue;

      const cssW = Math.round(rect.width);
      const cssH = Math.round(rect.height);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (inst.canvas.width !== targetW || inst.canvas.height !== targetH) {
        inst.canvas.width = targetW;
        inst.canvas.height = targetH;
      }

      if (!inst.isHovered && !inst.isDragging) {
        inst.targetRotY += dt * 0.32;
      }

      inst.rotX += (inst.targetRotX - inst.rotX) * 0.1;
      inst.rotY += (inst.targetRotY - inst.rotY) * 0.1;
      inst.rootGroup.rotation.set(inst.rotX, inst.rotY, inst.preset.rz);
      inst.rootGroup.position.y = Math.sin(now * 0.0014 + inst.preset.ry * 4) * 0.05;
      inst.rootGroup.updateMatrixWorld(true);

      inst.camera.aspect = cssW / cssH;
      inst.camera.updateProjectionMatrix();

      updateRaycast(inst, inst);

      inst.uniforms.uHoverPoint.value.lerp(inst.targetHoverPoint, 0.24);
      inst.uniforms.uHoverStrength.value +=
        (inst.targetHoverStrength - inst.uniforms.uHoverStrength.value) * 0.18;
      const targetFull = inst.fullWireOn ? 1.0 : 0.0;
      inst.uniforms.uFullWire.value += (targetFull - inst.uniforms.uFullWire.value) * 0.14;

      renderer.setSize(cssW, cssH, false);
      renderer.clear();
      renderer.render(inst.scene, inst.camera);

      inst.ctx2d.clearRect(0, 0, targetW, targetH);
      inst.ctx2d.drawImage(offscreenCanvas, 0, 0, targetW, targetH);
    }
  }

  requestAnimationFrame(renderFrame);

  window.BlenderPinkStudio = {
    openInspector,
    setPinkPalette(pinkHex, hotHex) {
      sharedPink.set(pinkHex);
      sharedHot.set(hotHex);
    },
  };
})();
