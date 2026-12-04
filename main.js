/* ==========================================================================
   SHASHWITA RANJAN — Main Scroll Choreography, Preloader & Interactive UI
   ========================================================================== */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Curated data for Project Spotlight Modal (Backed by Shashwita's real GitHub repos)
  const PROJECTS = {
    'cosmic-loom': {
      tag: 'FEATURED · HTML5 GAME',
      year: 'OCT 2026',
      title: 'Cosmic Loom: Varna-Vyuha',
      desc: "An interactive color-theory weaving puzzle game set on a mythological cosmic loom where every hue is spun. Players learn a full 12-step RYB color wheel hands-on by weaving thread spools across a luminous grid.",
      highlights: [
        '6 progressive story chapters introducing primaries, secondaries, tertiaries & pigment harmony',
        'Keyboard spool controls (keys 1–6) with live grid weaving and layered color mixing',
        'Lightness alchemy mechanics using Moonlight tints and Kajjala shades',
        'Self-contained playable HTML/CSS/JS build hosted directly in the repository',
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', '12-Step RYB Color Theory', 'Game Design'],
      url: 'https://github.com/shashwitaranjan1/cosmic-loom-color-theory',
      cta: 'OPEN COSMIC LOOM REPO',
    },
    'c-project': {
      tag: 'FEATURED · C CLI QUIZ',
      year: 'DEC 2025',
      title: 'Glitter Glam Guesswork',
      desc: 'A playful, struct-driven multiple-choice CLI trivia quiz written in pure C (glitter_glam_guesswork.c), combining structured data design with glamorous interactive prompt styling.',
      highlights: [
        'Cleanly architected around a custom C struct Question data model',
        'Interactive score tracking, prompt loop, and user input validation',
        'Open-sourced under the MIT License for clean readability and learning',
      ],
      stack: ['C Language', 'Structs', 'CLI Design', 'MIT License'],
      url: 'https://github.com/shashwitaranjan1/C_Project',
      cta: 'OPEN C_PROJECT REPO',
    },
    '100-days': {
      tag: 'PINNED REPOSITORY · C',
      year: 'OCT 2025',
      title: '100 Days Coding Challenge',
      desc: 'My pinned GitHub commitment documenting 118 structured C source files and verified terminal outputs — building rock-solid problem-solving instincts one question at a time.',
      highlights: [
        '118 curated files (Q1.c, outputs, and step-by-step exercises) committed publicly',
        'Covers control flow, functions, arrays, strings, recursion, and algorithmic logic',
        'Demonstrates daily coding consistency and clean fundamentals in C',
      ],
      stack: ['C Programming', 'Algorithms', '118 Files', 'Daily Practice'],
      url: 'https://github.com/shashwitaranjan1/100_days_coding_challeng',
      cta: 'OPEN 100 DAYS REPO',
    },
    'healing-journal': {
      tag: 'IN PROGRESS · CANVA PRINT JOURNAL',
      year: 'WIP 2026',
      title: 'A Manual to Yourself',
      desc: 'My original printable self-healing journal designed by hand in Canva — watercolor four-leaf clovers, pink cosmos blossoms, scalloped blush frames, Polaroid memory prompts, and heartfelt typography.',
      highlights: [
        '8 real Canva pages live inside the #journal section — flip sequentially or click Random Page!',
        'Includes Cover, Pink Hearts Endpaper (P.02), signed Foreword Note (P.04), Gingham Bow (P.05), A Letter to Yourself (P.06), Smiley You Polaroid (P.15), Tulip Note (P.19), & Doodle Tag (P.23)',
        'Written and illustrated with a cohesive cottage-blush visual system & tactile print polish',
        'Open the Canva draft below or click any page in the Journal section to read it full size',
      ],
      stack: ['Canva Print Design', 'Editorial Layout', 'Typography', 'Botanical Illustration', 'Work In Progress'],
      url: 'https://www.canva.com/design/DAHcGLqLO4M/cVmX0vR0CS88OMz8ClgScg/edit',
      cta: 'OPEN CANVA DRAFT',
    },
    portfolio: {
      tag: 'LIVE BUILD · KINETIC WEB',
      year: '2026',
      title: 'Pink Kinetic Portfolio',
      desc: 'This portfolio itself — inspired by Darkroom Engineering’s Lenis.dev, reimagined in a signature multi-act pink palette with bespoke neo-gothic SVG letterforms, my 3D UPES campus pass, and WebGL visuals.',
      highlights: [
        'Custom hand-crafted geometric blackletter SVG glyphs spelling SHASHWITA',
        'Interactive 3D-tilt holographic pink UPES B.Tech CSE (2025–29) Student Pass',
        'Live 6-model Blender 3D studio with cursor-localized pink wireframe reveal',
        'Authentic Lenis smooth scroll inertia with pinned horizontal gallery & blush theme wipes',
      ],
      stack: ['Lenis Smooth Scroll', 'Three.js', 'Custom SVG', 'Fluid CSS', 'Vanilla JS'],
      url: 'https://github.com/shashwitaranjan1',
      cta: 'VISIT GITHUB PROFILE',
    },
  };

  // DOM References
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const preloader = document.getElementById('preloader');
  const preloaderCounter = document.getElementById('preloaderCounter');
  const scrollProgressBar = document.getElementById('scrollProgress');
  const horizontalRunway = document.getElementById('horizontalRunway');
  const horizontalTrack = document.getElementById('horizontalTrack');
  const galleryProgressBar = document.getElementById('galleryProgressBar');
  const galleryCounter = document.getElementById('galleryCounter');
  const wipeSection = document.getElementById('wipeSection');
  const wipeStage = document.getElementById('wipeStage');
  const wipeCurtain = document.getElementById('wipeCurtain');
  const wipeCenter = document.getElementById('wipeCenter');
  const footerSection = document.getElementById('contact');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));

  // =========================================================================
  // 1. LENIS SMOOTH SCROLL INITIALIZATION
  // =========================================================================
  let lenis = null;
  let scrollVelocity = 0;

  if (typeof window.Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });
    lenis.stop(); // Wait until opening preloader finishes
    lenis.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
    });
  }

  // Smooth Anchor Navigation
  document.querySelectorAll('[data-scroll-to]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const selector = link.getAttribute('data-scroll-to');
      const target = document.querySelector(selector);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.35, offset: 0 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // =========================================================================
  // 2. OPENING PRELOADER CHOREOGRAPHY (Signature Lenis Staggered Pink Curtain)
  // =========================================================================
  let preloaderTimers = [];

  function clearPreloaderTimers() {
    preloaderTimers.forEach((id) => clearTimeout(id));
    preloaderTimers = [];
  }

  function runPreloader(isReplay = false) {
    if (!preloader || prefersReducedMotion) {
      bodyEl.classList.remove('is-loading');
      bodyEl.classList.add('hero-ready');
      if (preloader) preloader.classList.add('is-done');
      if (lenis) lenis.start();
      return;
    }

    clearPreloaderTimers();

    if (isReplay) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        lenis.stop();
      } else {
        window.scrollTo(0, 0);
      }
      setTheme('dark');
    }

    bodyEl.classList.add('is-loading');
    bodyEl.classList.remove('hero-ready');
    preloader.classList.remove('is-leaving', 'is-done', 'is-revealing');
    if (preloaderCounter) preloaderCounter.textContent = '00%';

    // Force reflow so staggered CSS clip-path animations replay cleanly
    void preloader.offsetWidth;

    requestAnimationFrame(() => {
      preloader.classList.add('is-revealing');
    });

    // Smooth eased percentage counter (00% -> 100%)
    const countStart = performance.now();
    const countDuration = 1350;

    function tickCounter(now) {
      const t = Math.min(1, (now - countStart) / countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * 100);
      if (preloaderCounter) {
        preloaderCounter.textContent = String(val).padStart(2, '0') + '%';
      }
      if (t < 1) {
        requestAnimationFrame(tickCounter);
      }
    }
    requestAnimationFrame(tickCounter);

    // Lift pink curtain upward after letters assemble
    preloaderTimers.push(
      setTimeout(() => {
        preloader.classList.add('is-leaving');
        bodyEl.classList.remove('is-loading');
        bodyEl.classList.add('hero-ready');
        if (lenis) lenis.start();
      }, 1620)
    );

    preloaderTimers.push(
      setTimeout(() => {
        preloader.classList.add('is-done');
      }, 2800)
    );
  }

  // Trigger opening sequence exactly once on initial load
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => runPreloader(false), { once: true });
  } else {
    runPreloader(false);
  }

  const replayBtn = document.getElementById('replayIntroBtn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => runPreloader(true));
  }

  // =========================================================================
  // 3. THEME STATE CONTROLLER ('dark' -> 'blush' -> 'pink')
  // =========================================================================
  let currentTheme = 'dark';

  function setTheme(nextTheme) {
    if (currentTheme === nextTheme) return;
    currentTheme = nextTheme;
    htmlEl.setAttribute('data-theme', nextTheme);
    if (window.PinkWebGLStage) {
      window.PinkWebGLStage.setTheme(nextTheme);
    }
  }

  // =========================================================================
  // 4. SCROLL-DRIVEN CHOREOGRAPHY LOOP (60fps RAF)
  // =========================================================================
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function updateScrollChoreography() {
    const scrollY = lenis ? lenis.scroll : window.scrollY;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const globalProgress = clamp(scrollY / maxScroll, 0, 1);

    // Top pink scroll bar
    if (scrollProgressBar) {
      scrollProgressBar.style.transform = `scaleX(${globalProgress})`;
    }

    // Update 3D WebGL sculpture
    if (window.PinkWebGLStage) {
      window.PinkWebGLStage.setScroll(globalProgress, scrollVelocity);
    }

    // Opposing vertical parallax on Projects intro
    parallaxItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const centerDelta = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const dir = el.dataset.parallax === 'up' ? -1 : 1;
      const shift = clamp(centerDelta, -1, 1) * 32 * dir;
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    });

    // ACT 3: Pinned Horizontal Scroll Gallery (Desktop > 768px)
    if (horizontalRunway && horizontalTrack && vw > 768) {
      const rect = horizontalRunway.getBoundingClientRect();
      const scrollable = Math.max(1, horizontalRunway.offsetHeight - vh);
      const progress = clamp(-rect.top / scrollable, 0, 1);
      const maxTranslate = Math.max(0, horizontalTrack.scrollWidth - vw);
      const tx = -progress * maxTranslate;
      const skew = clamp(scrollVelocity * -0.08, -2.5, 2.5);

      horizontalTrack.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;

      if (galleryProgressBar) {
        galleryProgressBar.style.width = `${20 + progress * 80}%`;
      }
      if (galleryCounter) {
        const idx = Math.min(5, Math.floor(progress * 4.99) + 1);
        galleryCounter.textContent = `0${idx} / 05`;
      }
    }

    // ACT 4: Dramatic Scale & Theme-Inversion Wipe
    let desiredTheme = 'dark';

    if (wipeSection && wipeStage && wipeCurtain) {
      const rect = wipeSection.getBoundingClientRect();
      const scrollable = Math.max(1, wipeSection.offsetHeight - vh);
      const p = clamp(-rect.top / scrollable, 0, 1);

      const p1 = clamp(p / 0.56, 0, 1);
      const p2 = clamp((p - 0.50) / 0.44, 0, 1);

      const scale = 1 + p1 * 0.72;
      const stageOpacity = 1 - clamp((p - 0.54) / 0.25, 0, 1);
      wipeStage.style.transform = `scale(${scale.toFixed(3)})`;
      wipeStage.style.opacity = stageOpacity.toFixed(3);

      if (wipeCenter) {
        const centerOpacity = clamp((p - 0.14) / 0.22, 0, 1) * (1 - clamp((p - 0.52) / 0.2, 0, 1));
        wipeCenter.style.opacity = centerOpacity.toFixed(3);
        wipeCenter.style.transform = `scale(${(0.88 + p1 * 0.14).toFixed(3)})`;
      }

      wipeCurtain.style.transform = `scaleX(${p2.toFixed(4)})`;

      if (p2 > 0.55 || rect.bottom <= vh * 0.6) {
        desiredTheme = 'blush';
      }
    }

    // ACT 6: Full-Pink Footer Bookend Theme Trigger
    if (footerSection) {
      const footerRect = footerSection.getBoundingClientRect();
      if (footerRect.top < vh * 0.48) {
        desiredTheme = 'pink';
      }
    }

    setTheme(desiredTheme);
  }

  function raf(time) {
    if (lenis) lenis.raf(time);
    updateScrollChoreography();
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // =========================================================================
  // 5. INTERSECTION OBSERVER FOR LINE & FADE REVEALS
  // =========================================================================
  const revealTargets = document.querySelectorAll('.reveal-lines, .reveal-fade');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // =========================================================================
  // 6. CUSTOM LENIS RING CURSOR (Desktop)
  // =========================================================================
  const cursorRing = document.getElementById('cursorRing');
  const cursorDot = document.getElementById('cursorDot');

  if (cursorRing && cursorDot && window.matchMedia('(hover: hover)').matches) {
    let cx = window.innerWidth * 0.5;
    let cy = window.innerHeight * 0.5;
    let rx = cx;
    let ry = cy;

    window.addEventListener(
      'mousemove',
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        bodyEl.classList.add('cursor-active');
        cursorDot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      bodyEl.classList.remove('cursor-active');
    });

    const hoverSelector = 'a, button, .project-card, .swatch-btn, .campus-pass, .blender-card__viewport, .inspector-shell__stage';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverSelector)) {
        bodyEl.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverSelector)) {
        bodyEl.classList.remove('cursor-hover');
      }
    });

    function animateCursor() {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      cursorRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  // =========================================================================
  // 7. PROJECT SPOTLIGHT MODAL
  // =========================================================================
  const modal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalTag = document.getElementById('modalTag');
  const modalYear = document.getElementById('modalYear');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalStack = document.getElementById('modalStack');
  const modalGithubLink = document.getElementById('modalGithubLink');
  const modalCtaIcon = document.getElementById('modalCtaIcon');
  const modalCtaLabel = document.getElementById('modalCtaLabel');
  const modalPlayBtn = document.getElementById('modalPlayBtn');

  let lastFocusedEl = null;

  function openProjectModal(key) {
    const data = PROJECTS[key];
    if (!data || !modal) return;
    lastFocusedEl = document.activeElement;

    modalTag.textContent = data.tag;
    modalYear.textContent = data.year;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;

    modalHighlights.innerHTML = data.highlights
      .map((item) => `<div class="modal-highlight-item"><span>${item}</span></div>`)
      .join('');

    modalStack.innerHTML = data.stack
      .map((chip) => `<span class="modal-chip">${chip}</span>`)
      .join('');

    modalGithubLink.href = data.url;
    modalCtaLabel.textContent = data.cta;
    if (modalCtaIcon) {
      modalCtaIcon.setAttribute('href', key === 'healing-journal' ? '#icon-book' : '#icon-github');
    }
    if (modalPlayBtn) {
      modalPlayBtn.hidden = key !== 'cosmic-loom';
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    if (modalCloseBtn) modalCloseBtn.focus({ preventScroll: true });
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (lenis && !bodyEl.classList.contains('is-loading')) lenis.start();
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('.project-card[data-project]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-play-loom]')) return;
      openProjectModal(card.dataset.project);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(card.dataset.project);
      }
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });

  // =========================================================================
  // 8. LIVE PINK SHADE LOOM SWITCHER + COPY HANDLE TOAST
  // =========================================================================
  const toastEl = document.getElementById('pinkToast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  const swatches = document.querySelectorAll('.swatch-btn');
  swatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      swatches.forEach((s) => {
        s.classList.remove('is-active');
        s.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');

      const pink = btn.dataset.pink;
      const hot = btn.dataset.hot;
      const blush = btn.dataset.blush;

      htmlEl.style.setProperty('--pink', pink);
      htmlEl.style.setProperty('--pink-hot', hot);
      htmlEl.style.setProperty('--blush-bg', blush);

      if (window.PinkWebGLStage) {
        window.PinkWebGLStage.setPinkPalette(pink, hot);
      }
      if (window.BlenderPinkStudio) {
        window.BlenderPinkStudio.setPinkPalette(pink, hot);
      }
      if (window.HeartArcade) {
        window.HeartArcade.setPinkPalette(pink, hot);
      }

      const name = btn.querySelector('.swatch-btn__name')?.textContent || 'PINK';
      showToast(`✦ PALETTE SPUN TO ${name}`);
    });
  });

  const copyBtn = document.getElementById('copyHandleBtn');
  const copyBtnLabel = document.getElementById('copyBtnLabel');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy || 'shashwitaranjan2005@gmail.com';
      try {
        await navigator.clipboard.writeText(text);
        if (copyBtnLabel) copyBtnLabel.textContent = 'EMAIL COPIED ✓';
        showToast('✦ COPIED: SHASHWITARANJAN2005@GMAIL.COM');
        setTimeout(() => {
          if (copyBtnLabel) copyBtnLabel.textContent = 'COPY EMAIL';
        }, 2200);
      } catch {
        showToast('✦ SHASHWITARANJAN2005@GMAIL.COM');
      }
    });
  }

  // =========================================================================
  // 8B. INTERACTIVE 3D-TILT HOLOGRAPHIC UPES CAMPUS PASS
  // =========================================================================
  const upesPass = document.getElementById('upesPass');
  if (upesPass && !prefersReducedMotion) {
    upesPass.addEventListener('mousemove', (e) => {
      const rect = upesPass.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 16;
      const rotX = (0.5 - py) * 14;
      upesPass.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      upesPass.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      upesPass.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });

    upesPass.addEventListener('mouseleave', () => {
      upesPass.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  }

  // =========================================================================
  // 8C. INTERACTIVE REAL CANVA JOURNAL BOOK FLIPPER + FULLSCREEN LIGHTBOX
  // =========================================================================
  const JOURNAL_PAGES = [
    {
      src: 'assets/journal/page-01-cover.jpg',
      badge: 'COVER · 01 / 08',
      title: 'Journal: A Manual to Yourself',
      note: 'Watercolor four-leaf clovers, pink cosmos blossoms & a scalloped berry plaque over warm gingham plaid.',
    },
    {
      src: 'assets/journal/page-02-hearts.png',
      badge: 'PAGE 02 · 02 / 08',
      title: 'Pink Hearts Endpaper',
      note: 'Soft repeating blush-heart endpaper pattern welcoming you gently inside the journal.',
    },
    {
      src: 'assets/journal/page-04-note.png',
      badge: 'PAGE 04 · 03 / 08',
      title: 'What Is This Note Called?',
      note: 'My hand-written intro signed “With all my heart, Shashwita Ranjan” — inviting readers to pick a random page.',
    },
    {
      src: 'assets/journal/page-05-ribbon.jpg',
      badge: 'PAGE 05 · 04 / 08',
      title: 'Gingham Bow Stamp Spread',
      note: 'Hand-painted blush gingham with a velvet crimson bow and postage-stamp framed space for thoughts or keepsakes.',
    },
    {
      src: 'assets/journal/page-06-letter.jpg',
      badge: 'PAGE 06 · 05 / 08',
      title: 'A Letter to Yourself',
      note: 'Ribbon flag title & scalloped coral-pink frame prompting an honest, gentle letter to who you are right now.',
    },
    {
      src: 'assets/journal/page-15-little-you.png',
      badge: 'PAGE 15 · 06 / 08',
      title: 'Smiley You — Little You',
      note: 'Butter-stripe background & tilted sage Polaroid frame with pink hearts — “Keeping a promise to the little you.”',
    },
    {
      src: 'assets/journal/page-19-tulip-note.jpg',
      badge: 'PAGE 19 · 07 / 08',
      title: 'Tulip & Paperclip Note',
      note: 'Dusty-rose grid paper, bright pink paperclip, blush tulip bouquet with heart tag & sparkly corner accents.',
    },
    {
      src: 'assets/journal/page-23-doodle.jpg',
      badge: 'PAGE 23 · 08 / 08',
      title: 'Daisy Waves Doodle Page',
      note: 'Playful textured pastel waves, white daisies & an oversized tag canvas made for carefree doodling.',
    },
  ];

  let activeJournalIdx = 0;
  const journalImg = document.getElementById('journalActiveImg');
  const journalPageNum = document.getElementById('journalPageNum');
  const journalPageTitle = document.getElementById('journalPageTitle');
  const journalPageNote = document.getElementById('journalPageNote');
  const journalPrevBtn = document.getElementById('journalPrevBtn');
  const journalNextBtn = document.getElementById('journalNextBtn');
  const journalRandomBtn = document.getElementById('journalRandomBtn');
  const journalThumbBtns = Array.from(document.querySelectorAll('.j-thumb[data-page-idx]'));
  const journalZoomBtn = document.getElementById('journalZoomBtn');

  const lightbox = document.getElementById('journalLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxBadge = document.getElementById('lightboxBadge');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  function setJournalPage(idx) {
    const next = (idx + JOURNAL_PAGES.length) % JOURNAL_PAGES.length;
    activeJournalIdx = next;
    const p = JOURNAL_PAGES[next];

    if (journalImg) {
      journalImg.classList.add('is-flipping');
      setTimeout(() => {
        journalImg.src = p.src;
        journalImg.alt = `${p.title} (${p.badge})`;
        journalImg.classList.remove('is-flipping');
      }, 120);
    }
    if (journalPageNum) journalPageNum.textContent = p.badge;
    if (journalPageTitle) journalPageTitle.textContent = p.title;
    if (journalPageNote) journalPageNote.textContent = p.note;

    if (lightboxImg) {
      lightboxImg.src = p.src;
      lightboxImg.alt = `${p.title} — Full Size`;
    }
    if (lightboxBadge) lightboxBadge.textContent = p.badge;
    if (lightboxTitle) lightboxTitle.textContent = p.title;

    journalThumbBtns.forEach((btn) => {
      const active = Number(btn.dataset.pageIdx) === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function openJournalLightbox() {
    if (!lightbox) return;
    const p = JOURNAL_PAGES[activeJournalIdx];
    if (lightboxImg) lightboxImg.src = p.src;
    if (lightboxBadge) lightboxBadge.textContent = p.badge;
    if (lightboxTitle) lightboxTitle.textContent = p.title;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    if (lightboxCloseBtn) lightboxCloseBtn.focus({ preventScroll: true });
  }

  function closeJournalLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lenis && !bodyEl.classList.contains('is-loading')) lenis.start();
  }

  journalThumbBtns.forEach((btn) => {
    btn.addEventListener('click', () => setJournalPage(Number(btn.dataset.pageIdx)));
  });
  if (journalPrevBtn) journalPrevBtn.addEventListener('click', () => setJournalPage(activeJournalIdx - 1));
  if (journalNextBtn) journalNextBtn.addEventListener('click', () => setJournalPage(activeJournalIdx + 1));
  if (journalRandomBtn) {
    journalRandomBtn.addEventListener('click', () => {
      let r = activeJournalIdx;
      while (r === activeJournalIdx) {
        r = Math.floor(Math.random() * JOURNAL_PAGES.length);
      }
      setJournalPage(r);
      showToast(`✦ OPENED ${JOURNAL_PAGES[r].title.toUpperCase()}`);
    });
  }
  if (journalZoomBtn) journalZoomBtn.addEventListener('click', openJournalLightbox);
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => setJournalPage(activeJournalIdx - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => setJournalPage(activeJournalIdx + 1));
  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeJournalLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeJournalLightbox();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeJournalLightbox();
    if (e.key === 'ArrowLeft') setJournalPage(activeJournalIdx - 1);
    if (e.key === 'ArrowRight') setJournalPage(activeJournalIdx + 1);
  });

  // =========================================================================
  // 8D. INTERACTIVE 3D HERO DRAG-TO-SPIN
  // =========================================================================
  const heroEl = document.getElementById('hero');
  if (heroEl && window.PinkWebGLStage) {
    let heroDragging = false;
    let hx = 0;
    let hy = 0;

    heroEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      heroDragging = true;
      hx = e.clientX;
      hy = e.clientY;
      heroEl.classList.add('is-dragging-hero');
      window.PinkWebGLStage.setDragging(true);
    });

    window.addEventListener('pointermove', (e) => {
      if (!heroDragging) return;
      const dx = e.clientX - hx;
      const dy = e.clientY - hy;
      hx = e.clientX;
      hy = e.clientY;
      window.PinkWebGLStage.addDragImpulse(dx, dy);
    });

    const stopHeroDrag = () => {
      if (!heroDragging) return;
      heroDragging = false;
      heroEl.classList.remove('is-dragging-hero');
      window.PinkWebGLStage.setDragging(false);
    };
    window.addEventListener('pointerup', stopHeroDrag);
    window.addEventListener('pointercancel', stopHeroDrag);
  }

  // =========================================================================
  // 8E. PLAYABLE COSMIC LOOM ARCADE MODAL
  // =========================================================================
  const gameModal = document.getElementById('gameModal');
  const cosmicFrame = document.getElementById('cosmicLoomFrame');
  const gameCloseBtn = document.getElementById('gameCloseBtn');
  const gameRestartBtn = document.getElementById('gameRestartBtn');

  function openCosmicLoom() {
    if (!gameModal || !cosmicFrame) return;
    closeProjectModal();
    cosmicFrame.src = 'assets/games/cosmic-loom.html';
    gameModal.classList.add('is-open');
    gameModal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    if (gameCloseBtn) gameCloseBtn.focus({ preventScroll: true });
  }

  function closeCosmicLoom() {
    if (!gameModal || !gameModal.classList.contains('is-open')) return;
    gameModal.classList.remove('is-open');
    gameModal.setAttribute('aria-hidden', 'true');
    if (cosmicFrame) cosmicFrame.src = 'about:blank';
    if (lenis && !bodyEl.classList.contains('is-loading')) lenis.start();
  }

  document.querySelectorAll('[data-play-loom]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCosmicLoom();
    });
  });

  if (modalPlayBtn) {
    modalPlayBtn.addEventListener('click', openCosmicLoom);
  }
  if (gameRestartBtn && cosmicFrame) {
    gameRestartBtn.addEventListener('click', () => {
      cosmicFrame.src = 'assets/games/cosmic-loom.html?r=' + Date.now();
    });
  }
  if (gameCloseBtn) gameCloseBtn.addEventListener('click', closeCosmicLoom);
  if (gameModal) {
    gameModal.addEventListener('click', (e) => {
      if (e.target === gameModal) closeCosmicLoom();
    });
  }

  // =========================================================================
  // 8F. IN-PAGE PINK VELVET CONTACT FORM MODAL
  // =========================================================================
  const contactModal = document.getElementById('contactModal');
  const openContactBtn = document.getElementById('openContactModalBtn');
  const contactCloseBtn = document.getElementById('contactCloseBtn');
  const contactForm = document.getElementById('pinkContactForm');
  const topicChips = document.querySelectorAll('.topic-chip');
  const cfName = document.getElementById('cfName');
  const cfEmail = document.getElementById('cfEmail');
  const cfMessage = document.getElementById('cfMessage');
  const cfSubmitBtn = document.getElementById('cfSubmitBtn');
  const cfSubmitLabel = document.getElementById('cfSubmitLabel');
  const cfStatus = document.getElementById('cfStatus');
  const cfMailtoFallback = document.getElementById('cfMailtoFallback');

  let selectedTopic = 'Game / 3D Collab';

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      topicChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      selectedTopic = chip.dataset.topic || 'Portfolio Message';
    });
  });

  function openContactModal() {
    if (!contactModal) return;
    if (cfStatus) cfStatus.textContent = '';
    contactModal.classList.add('is-open');
    contactModal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    if (cfName) cfName.focus({ preventScroll: true });
  }

  function closeContactModal() {
    if (!contactModal || !contactModal.classList.contains('is-open')) return;
    contactModal.classList.remove('is-open');
    contactModal.setAttribute('aria-hidden', 'true');
    if (lenis && !bodyEl.classList.contains('is-loading')) lenis.start();
  }

  function buildMailtoHref() {
    const name = (cfName?.value || '').trim();
    const email = (cfEmail?.value || '').trim();
    const msg = (cfMessage?.value || '').trim();
    const subject = encodeURIComponent(`[Portfolio · ${selectedTopic}] from ${name || 'Visitor'}`);
    const body = encodeURIComponent(`${msg}\n\n— ${name || 'Visitor'}${email ? ` (${email})` : ''}`);
    return `mailto:shashwitaranjan2005@gmail.com?subject=${subject}&body=${body}`;
  }

  if (openContactBtn) openContactBtn.addEventListener('click', openContactModal);
  if (contactCloseBtn) contactCloseBtn.addEventListener('click', closeContactModal);
  if (contactModal) {
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeContactModal();
    });
  }
  if (cfMailtoFallback) {
    cfMailtoFallback.addEventListener('click', () => {
      window.location.href = buildMailtoHref();
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (cfSubmitBtn) cfSubmitBtn.disabled = true;
      if (cfSubmitLabel) cfSubmitLabel.textContent = 'SENDING...';
      if (cfStatus) cfStatus.textContent = '';

      const payload = {
        name: cfName?.value.trim() || '',
        email: cfEmail?.value.trim() || '',
        _subject: `[Portfolio · ${selectedTopic}] New message from ${cfName?.value.trim() || 'Visitor'}`,
        topic: selectedTopic,
        message: cfMessage?.value.trim() || '',
        _captcha: 'false',
      };

      try {
        const res = await fetch('https://formsubmit.co/ajax/shashwitaranjan2005@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('FormSubmit unavailable');
        contactForm.reset();
        if (cfStatus) {
          cfStatus.textContent = '✦ Message sent straight to Shashwita! Thank you for reaching out.';
        }
        showToast('✦ MESSAGE SENT IN PINK!');
        if (window.HeartArcade) {
          window.HeartArcade.burst(window.innerWidth * 0.5, window.innerHeight * 0.5);
        }
      } catch {
        if (cfStatus) {
          cfStatus.textContent = 'Offline or blocked? Click “OPEN EMAIL APP ↗” above — your message is pre-filled!';
        }
        showToast('✦ USE OPEN EMAIL APP ↗ TO SEND');
      } finally {
        if (cfSubmitBtn) cfSubmitBtn.disabled = false;
        if (cfSubmitLabel) cfSubmitLabel.textContent = 'SEND MESSAGE';
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCosmicLoom();
      closeContactModal();
    }
  });

  // Expose helper API for external interactive modules (Blender Inspector & Heart Head Game)
  window.PortfolioApp = {
    pauseScroll() {
      if (lenis) lenis.stop();
    },
    resumeScroll() {
      if (lenis && !bodyEl.classList.contains('is-loading')) lenis.start();
    },
    showToast,
    openCosmicLoom,
    openContactModal,
  };

  // =========================================================================
  // 9. OPTIONAL LIVE GITHUB STATS SYNC (Graceful offline fallback)
  // =========================================================================
  fetch('https://api.github.com/users/shashwitaranjan1')
    .then((res) => (res.ok ? res.json() : null))
    .then((profile) => {
      if (!profile || typeof profile.public_repos !== 'number') return;
      const repoEl = document.querySelector('[data-stat="repos"]');
      if (repoEl) {
        repoEl.textContent = String(profile.public_repos).padStart(2, '0');
      }
    })
    .catch(() => {
      // Offline or rate-limited — keep static fallback gracefully
    });
})();
