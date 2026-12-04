/* ==========================================================================
   SHASHWITA RANJAN — Pink Geometric Sparkle Cursor Trail &
   Playable "HEART HEAD CATCH" Easter Egg Arcade Mini-Game!
   ========================================================================== */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // =========================================================================
  // 1. PINK GEOMETRIC SPARKLE CURSOR TRAIL (Toggleable Desktop Overlay)
  // =========================================================================
  const sparkleCanvas = document.getElementById('sparkleCanvas');
  const sparkleToggleBtn = document.getElementById('sparkleToggleBtn');
  let sparklesEnabled = !prefersReducedMotion && !isTouchDevice;
  let trailPink = '#ff98a2';
  let trailHot = '#ff2e93';

  const particles = [];

  function spawnSparkle(x, y, burst = false) {
    if (!sparkleCanvas) return;
    const count = burst ? 18 : 1;
    for (let i = 0; i < count; i++) {
      const angle = burst ? (Math.PI * 2 * i) / count + Math.random() * 0.3 : Math.random() * Math.PI * 2;
      const speed = burst ? 1.8 + Math.random() * 3.8 : 0.35 + Math.random() * 0.9;
      particles.push({
        x: x + (burst ? 0 : (Math.random() - 0.5) * 8),
        y: y + (burst ? 0 : (Math.random() - 0.5) * 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 1.2 : 0.25),
        size: burst ? 5 + Math.random() * 7 : 3.2 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.14,
        life: 1.0,
        decay: burst ? 0.018 + Math.random() * 0.015 : 0.026 + Math.random() * 0.02,
        shape: burst ? (i % 2 === 0 ? 'heart' : 'star') : Math.random() > 0.45 ? 'star' : 'diamond',
        color: Math.random() > 0.42 ? trailPink : trailHot,
      });
    }
    if (particles.length > 140) particles.splice(0, particles.length - 140);
  }

  if (sparkleCanvas && !prefersReducedMotion) {
    const sctx = sparkleCanvas.getContext('2d');
    function resizeSparkle() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sparkleCanvas.width = window.innerWidth * dpr;
      sparkleCanvas.height = window.innerHeight * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeSparkle();
    window.addEventListener('resize', resizeSparkle);

    let lastSpawn = 0;
    window.addEventListener(
      'mousemove',
      (e) => {
        if (!sparklesEnabled) return;
        const now = performance.now();
        if (now - lastSpawn < 32) return;
        lastSpawn = now;
        spawnSparkle(e.clientX, e.clientY, false);
      },
      { passive: true }
    );

    if (sparkleToggleBtn) {
      if (isTouchDevice) {
        sparkleToggleBtn.style.display = 'none';
      } else {
        sparkleToggleBtn.addEventListener('click', () => {
          sparklesEnabled = !sparklesEnabled;
          sparkleToggleBtn.classList.toggle('is-off', !sparklesEnabled);
          sparkleToggleBtn.setAttribute('aria-pressed', String(sparklesEnabled));
          sparkleToggleBtn.textContent = sparklesEnabled ? '✦ SPARKLES: ON' : '✦ SPARKLES: OFF';
        });
      }
    }

    function drawHeart(ctx, r) {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.35);
      ctx.bezierCurveTo(-r, -r * 0.45, -r * 0.55, -r * 1.15, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.55, -r * 1.15, r, -r * 0.45, 0, r * 0.35);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }

    function drawFourStar(ctx, r) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.28;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    }

    function animateSparkles() {
      requestAnimationFrame(animateSparkles);
      if (!particles.length) {
        sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        return;
      }
      sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        sctx.save();
        sctx.translate(p.x, p.y);
        sctx.rotate(p.rot);
        sctx.globalAlpha = Math.max(0, p.life);
        sctx.fillStyle = p.color;
        sctx.strokeStyle = '#ffffff';
        sctx.lineWidth = 1;
        if (p.shape === 'star') {
          drawFourStar(sctx, p.size * p.life);
        } else if (p.shape === 'heart') {
          sctx.fillStyle = 'rgba(255, 152, 162, 0.38)';
          sctx.strokeStyle = p.color;
          sctx.lineWidth = 1.5;
          drawHeart(sctx, p.size * (0.7 + p.life * 0.4));
        } else {
          const s = p.size * p.life;
          sctx.strokeStyle = p.color;
          sctx.lineWidth = 1.25;
          sctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
        }
        sctx.restore();
      }
    }
    animateSparkles();
  }

  // =========================================================================
  // 2. PLAYABLE "HEART HEAD CATCH" EASTER EGG ARCADE MINI-GAME
  // =========================================================================
  const modal = document.getElementById('heartGameModal');
  const closeBtn = document.getElementById('heartGameCloseBtn');
  const canvas = document.getElementById('heartGameCanvas');
  const scoreEl = document.getElementById('hgScore');
  const comboEl = document.getElementById('hgCombo');
  const timerEl = document.getElementById('hgTimer');
  const livesEl = document.getElementById('hgLives');
  const bestEl = document.getElementById('hgBest');
  const overlayEl = document.getElementById('hgOverlay');
  const overlayTitle = document.getElementById('hgOverlayTitle');
  const overlaySub = document.getElementById('hgOverlaySub');
  const startBtn = document.getElementById('hgStartBtn');

  let running = false;
  let rafId = null;
  let bestScore = Number(localStorage.getItem('shashwita_heart_best') || 0);
  if (bestEl) bestEl.textContent = String(bestScore);

  const game = {
    w: 640,
    h: 420,
    px: 320,
    targetX: 320,
    score: 0,
    combo: 1,
    lives: 3,
    timeLeft: 30,
    caught: 0,
    shake: 0,
    spawnTimer: 0,
    items: [],
    pops: [],
    keys: { left: false, right: false },
  };

  function resetGameState() {
    game.px = game.w * 0.5;
    game.targetX = game.w * 0.5;
    game.score = 0;
    game.combo = 1;
    game.lives = 3;
    game.timeLeft = 30;
    game.caught = 0;
    game.shake = 0;
    game.spawnTimer = 0.25;
    game.items = [];
    game.pops = [];
    syncHud();
  }

  function syncHud() {
    if (scoreEl) scoreEl.textContent = String(game.score);
    if (comboEl) comboEl.textContent = `×${game.combo}`;
    if (timerEl) timerEl.textContent = `${Math.ceil(game.timeLeft)}s`;
    if (livesEl) livesEl.textContent = '♥'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, 3 - game.lives));
    if (bestEl) bestEl.textContent = String(bestScore);
  }

  function spawnItem() {
    const r = Math.random();
    let kind = 'heart';
    if (r > 0.78) kind = 'glitch';
    else if (r > 0.58) kind = 'spool';
    else if (r > 0.4) kind = 'star';

    game.items.push({
      kind,
      x: 36 + Math.random() * (game.w - 72),
      y: -24,
      vy: (kind === 'glitch' ? 195 : 155) + Math.random() * 115 + (30 - game.timeLeft) * 3.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3.2,
      r: kind === 'spool' ? 15 : 16,
    });
  }

  function addPop(x, y, text, color) {
    game.pops.push({ x, y, text, color, life: 1.0 });
  }

  function drawHeartHeadPlayer(ctx, x, y, t) {
    const wingFlap = Math.sin(t * 10) * 0.16;
    ctx.save();
    ctx.translate(x, y);

    // Soft pink glow aura
    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 44);
    aura.addColorStop(0, 'rgba(255, 152, 162, 0.42)');
    aura.addColorStop(1, 'rgba(255, 152, 162, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    // Twin wings (just like Shashwita's Blender Heart Head!)
    ctx.fillStyle = '#ffc3d2';
    ctx.strokeStyle = '#ff2e93';
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(-0.35 + wingFlap);
      ctx.beginPath();
      ctx.moveTo(16, -2);
      ctx.lineTo(39, -20);
      ctx.lineTo(35, 3);
      ctx.lineTo(18, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Little feet
    ctx.fillStyle = '#ff98a2';
    ctx.beginPath();
    ctx.ellipse(-11, 24, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 24, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top heart crest
    ctx.fillStyle = '#ff2e93';
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.bezierCurveTo(-11, -34, -5, -42, 0, -33);
    ctx.bezierCurveTo(5, -42, 11, -34, 0, -23);
    ctx.fill();

    // Round glossy head + faint wireframe grid lines
    const grad = ctx.createRadialGradient(-7, -8, 4, 0, 0, 25);
    grad.addColorStop(0, '#ffe8ef');
    grad.addColorStop(0.6, '#ff98a2');
    grad.addColorStop(1, '#c2185b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();

    // Subtle Blender wireframe highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Big cute eyes + sparkle
    ctx.fillStyle = '#14060d';
    ctx.beginPath();
    ctx.ellipse(-8, -2, 4.3, 5.4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -2, 4.3, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-6.8, -4, 1.7, 0, Math.PI * 2);
    ctx.arc(9.2, -4, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Cute smile
    ctx.strokeStyle = '#14060d';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 4, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  function drawFallingItem(ctx, item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rot);
    if (item.kind === 'heart') {
      ctx.fillStyle = 'rgba(255, 152, 162, 0.25)';
      ctx.strokeStyle = '#ff98a2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-18, -3, -10, -17, 0, -5);
      ctx.bezierCurveTo(10, -17, 18, -3, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.kind === 'spool') {
      // Golden Cosmic Loom spool (+25!)
      ctx.fillStyle = '#ffd97d';
      ctx.strokeStyle = '#fff5d6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff2e93';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'star') {
      ctx.fillStyle = '#ff5ca8';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 13 : 4.5;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // Glitch Cube to dodge!
      ctx.fillStyle = 'rgba(130, 28, 255, 0.35)';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.fillRect(-12, -12, 24, 24);
      ctx.strokeRect(-12, -12, 24, 24);
      ctx.strokeStyle = '#ff3864';
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(8, 8);
      ctx.moveTo(8, -8);
      ctx.lineTo(-8, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  let lastFrame = 0;
  function gameLoop(now) {
    if (!running || !canvas) return;
    rafId = requestAnimationFrame(gameLoop);

    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const t = now * 0.001;
    const ctx = canvas.getContext('2d');

    // Update timer & controls
    game.timeLeft = Math.max(0, game.timeLeft - dt);
    if (game.keys.left) game.targetX -= 420 * dt;
    if (game.keys.right) game.targetX += 420 * dt;
    game.targetX = Math.max(36, Math.min(game.w - 36, game.targetX));
    game.px += (game.targetX - game.px) * 0.22;
    game.shake *= 0.86;

    // Spawn falling items
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      spawnItem();
      game.spawnTimer = Math.max(0.28, 0.62 - (30 - game.timeLeft) * 0.01);
    }

    const playerY = game.h - 46;

    for (let i = game.items.length - 1; i >= 0; i--) {
      const it = game.items[i];
      it.y += it.vy * dt;
      it.rot += it.vrot * dt;

      const dx = it.x - game.px;
      const dy = it.y - playerY;
      if (dx * dx + dy * dy < 36 * 36) {
        if (it.kind === 'glitch') {
          game.lives -= 1;
          game.combo = 1;
          game.shake = 10;
          addPop(it.x, it.y, 'GLITCH! -1♥', '#c084fc');
        } else {
          const pts = (it.kind === 'spool' ? 25 : it.kind === 'star' ? 15 : 10) * game.combo;
          game.score += pts;
          game.caught += 1;
          game.combo = Math.min(5, 1 + Math.floor(game.caught / 4));
          addPop(it.x, it.y, `+${pts}`, it.kind === 'spool' ? '#ffd97d' : '#ff98a2');
        }
        game.items.splice(i, 1);
        syncHud();
        continue;
      }

      if (it.y > game.h + 30) {
        if (it.kind !== 'glitch') game.combo = 1;
        game.items.splice(i, 1);
        syncHud();
      }
    }

    // End round if timer hits 0 or lives hit 0
    if (game.timeLeft <= 0 || game.lives <= 0) {
      endGame();
      return;
    }

    // Render 60fps Starry Pink Arcade Stage
    ctx.save();
    if (game.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }
    ctx.fillStyle = '#0e050c';
    ctx.fillRect(0, 0, game.w, game.h);

    // Subtle Blender viewport floor grid
    ctx.strokeStyle = 'rgba(255, 152, 162, 0.1)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= game.w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, game.h);
      ctx.stroke();
    }
    for (let gy = 0; gy <= game.h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(game.w, gy);
      ctx.stroke();
    }

    game.items.forEach((it) => drawFallingItem(ctx, it));
    drawHeartHeadPlayer(ctx, game.px, playerY, t);

    // Floating score pops
    for (let i = game.pops.length - 1; i >= 0; i--) {
      const pop = game.pops[i];
      pop.y -= 42 * dt;
      pop.life -= 1.4 * dt;
      if (pop.life <= 0) {
        game.pops.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.fillStyle = pop.color;
      ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
    syncHud();
  }

  function startGame() {
    if (!canvas) return;
    resetGameState();
    if (overlayEl) overlayEl.classList.add('is-hidden');
    running = true;
    lastFrame = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    running = false;
    cancelAnimationFrame(rafId);
    let newRecord = false;
    if (game.score > bestScore) {
      bestScore = game.score;
      localStorage.setItem('shashwita_heart_best', String(bestScore));
      newRecord = true;
    }
    syncHud();
    if (overlayTitle) {
      overlayTitle.textContent = game.lives <= 0 ? 'GLITCHED OUT!' : newRecord ? 'NEW HIGH SCORE! ★' : 'TIME’S UP! ♥';
    }
    if (overlaySub) {
      overlaySub.textContent = `Score: ${game.score} pts · Caught ${game.caught} items · Best: ${bestScore} pts`;
    }
    if (startBtn) startBtn.textContent = 'PLAY AGAIN ♥';
    if (overlayEl) overlayEl.classList.remove('is-hidden');
  }

  function openHeartGame(originX, originY) {
    if (!modal) return;
    if (typeof originX === 'number' && typeof originY === 'number') {
      spawnSparkle(originX, originY, true);
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (window.PortfolioApp) window.PortfolioApp.pauseScroll();

    resetGameState();
    if (overlayTitle) overlayTitle.textContent = 'HEART HEAD CATCH ♥';
    if (overlaySub) overlaySub.textContent = 'Move with mouse, touch, or ← → keys. Catch pink hearts & golden spools — dodge purple glitch cubes!';
    if (startBtn) startBtn.textContent = 'START 30S RUN';
    if (overlayEl) overlayEl.classList.remove('is-hidden');
  }

  function closeHeartGame() {
    if (!modal || !modal.classList.contains('is-open')) return;
    running = false;
    cancelAnimationFrame(rafId);
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (window.PortfolioApp) window.PortfolioApp.resumeScroll();
  }

  if (canvas) {
    canvas.addEventListener('pointermove', (e) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      game.targetX = ((e.clientX - rect.left) / rect.width) * game.w;
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      game.targetX = ((e.clientX - rect.left) / rect.width) * game.w;
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') game.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') game.keys.right = true;
    if (e.key === 'Escape') closeHeartGame();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') game.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') game.keys.right = false;
  });

  if (startBtn) startBtn.addEventListener('click', startGame);
  if (closeBtn) closeBtn.addEventListener('click', closeHeartGame);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeHeartGame();
    });
  }

  // Trigger buttons & Heart Head double-click Easter Egg!
  document.querySelectorAll('[data-open-heart-game]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openHeartGame(e.clientX, e.clientY);
    });
  });

  const heartCardViewport = document.querySelector('.blender-card[data-model="heart-head"] .blender-card__viewport');
  if (heartCardViewport) {
    heartCardViewport.addEventListener('dblclick', (e) => {
      openHeartGame(e.clientX, e.clientY);
    });
  }

  window.HeartArcade = {
    open: openHeartGame,
    burst: (x, y) => spawnSparkle(x, y, true),
    setPinkPalette(pinkHex, hotHex) {
      trailPink = pinkHex;
      trailHot = hotHex;
    },
  };
})();
