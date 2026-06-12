/**
 * ============================================================
 * IRON MAN HUD — ADITYA (CYBERHACKER) PORTFOLIO
 * script.js — Full Interactive HUD Logic
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     1. PARTICLE CANVAS
     ============================================================ */
  (function initParticles() {
    const canvas  = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx     = canvas.getContext('2d');
    const COLORS  = ['#ff6b00', '#ff8c2a', '#00d4ff', '#ff4500'];
    const COUNT   = 80;
    const CONNECT = 130;   // max distance to draw connecting line
    const SPEED   = 0.35;
    let W, H, particles;

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function createParticle() {
      return {
        x:     rand(0, W),
        y:     rand(0, H),
        vx:    rand(-SPEED, SPEED),
        vy:    rand(-SPEED, SPEED),
        r:     rand(1, 2.5),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: rand(0.3, 0.9),
      };
    }

    function initParticles() {
      particles = Array.from({ length: COUNT }, createParticle);
    }

    function drawParticle(p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur  = 6;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur  = 0;
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a  = particles[i];
          const b  = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d > CONNECT) continue;

          const opacity = (1 - d / CONNECT) * 0.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          // Blend between the two particle colors
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, a.color);
          grad.addColorStop(1, b.color);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = opacity;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    function update() {
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        // Wrap around edges
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;
      });
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      drawConnections();
      particles.forEach(drawParticle);
      update();
      requestAnimationFrame(loop);
    }

    resize();
    initParticles();
    loop();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        // Redistribute particles to new screen size
        particles.forEach(p => {
          if (p.x > W) p.x = rand(0, W);
          if (p.y > H) p.y = rand(0, H);
        });
      }, 150);
    });
  })();


  /* ============================================================
     2. LIVE TIME
     ============================================================ */
  (function initClock() {
    const el = document.getElementById('liveTime');
    if (!el) return;

    function tick() {
      const now = new Date();
      const hh  = String(now.getHours()).padStart(2, '0');
      const mm  = String(now.getMinutes()).padStart(2, '0');
      const ss  = String(now.getSeconds()).padStart(2, '0');
      el.textContent = `${hh}:${mm}:${ss}`;
    }

    tick();
    setInterval(tick, 1000);
  })();


  /* ============================================================
     3. TYPED TITLE EFFECT
     ============================================================ */
  (function initTyped() {
    const el = document.getElementById('typedTitle');
    if (!el) return;

    const STRINGS    = ['CYBERHACKER', 'PENTESTER', 'BTech CSE STUDENT', 'AI ENTHUSIAST', 'CODE BREAKER'];
    const TYPE_SPEED = 100;
    const DEL_SPEED  = 60;
    const PAUSE      = 1800;

    let idx     = 0;
    let charIdx = 0;
    let deleting = false;

    // Preserve any static cursor element
    const cursorEl = el.querySelector('.cursor');
    let textNode = document.createTextNode('');
    if (cursorEl) {
      el.insertBefore(textNode, cursorEl);
    } else {
      el.appendChild(textNode);
    }

    function tick() {
      const current = STRINGS[idx];

      if (!deleting) {
        textNode.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, PAUSE);
          return;
        }
        setTimeout(tick, TYPE_SPEED);
      } else {
        textNode.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          idx = (idx + 1) % STRINGS.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, DEL_SPEED);
      }
    }

    setTimeout(tick, 600);
  })();


  /* ============================================================
     4. NAVIGATION
     ============================================================ */
  (function initNav() {
    const nav       = document.getElementById('mainNav');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    // Scroll → 'scrolled' class on nav
    if (nav) {
      function onScroll() {
        nav.classList.toggle('scrolled', window.scrollY > 50);
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = (nav ? nav.offsetHeight : 64) + 8;
        const top    = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
        // Close mobile menu if open
        if (mobileMenu) {
          mobileMenu.classList.remove('open');
          hamburger && hamburger.classList.remove('open');
        }
      });
    });

    // Hamburger toggle
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
      });
    }

    // Close mobile menu on link click
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu && mobileMenu.classList.remove('open');
        hamburger  && hamburger.classList.remove('open');
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!mobileMenu || !hamburger) return;
      if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
      }
    });
  })();


  /* ============================================================
     5. SCROLL REVEAL
     ============================================================ */
  (function initReveal() {
    const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    if (!els.length) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    els.forEach(el => observer.observe(el));
  })();


  /* ============================================================
     6. SKILL BARS
     ============================================================ */
  (function initSkillBars() {
    const bars = document.querySelectorAll('.skill-bar');
    if (!bars.length) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const bar   = entry.target;
        const width = bar.dataset.width || '0';
        // Set CSS variable then trigger transition via class
        bar.style.setProperty('--bar-width', width + '%');
        // Small rAF delay ensures transition fires properly
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.classList.add('animated');
          });
        });
        observer.unobserve(bar);
      });
    }, { threshold: 0.3 });

    bars.forEach(bar => observer.observe(bar));
  })();


  /* ============================================================
     7. GLITCH TEXT RANDOM INTERVALS
     ============================================================ */
  (function initGlitch() {
    const glitchEls = document.querySelectorAll('.glitch-text');
    if (!glitchEls.length) return;

    glitchEls.forEach(el => {
      // Keep data-text in sync so CSS ::before/::after work
      if (!el.dataset.text) {
        el.dataset.text = el.textContent.trim();
      }

      function triggerGlitch() {
        el.classList.add('glitching');

        // Apply inline micro-transforms for an extra JS layer
        const transforms = [
          'translate(-3px, 1px) skewX(-2deg)',
          'translate(3px, -1px) skewX(2deg)',
          'translate(-2px, -2px)',
          'translate(2px, 1px) skewX(-1deg)',
          'none',
        ];

        let step  = 0;
        const dur = 60;

        function glitchStep() {
          el.style.transform = transforms[step];
          step++;
          if (step < transforms.length) {
            setTimeout(glitchStep, dur);
          } else {
            el.style.transform = '';
            el.classList.remove('glitching');
          }
        }

        glitchStep();

        // Schedule next glitch after a random long pause
        scheduleNext();
      }

      function scheduleNext() {
        const delay = 4000 + Math.random() * 8000; // 4–12 s
        setTimeout(triggerGlitch, delay);
      }

      // Stagger initial trigger so all elements don't fire at once
      setTimeout(scheduleNext, Math.random() * 3000);
    });
  })();


  /* ============================================================
     8. CONTACT FORM
     ============================================================ */
  (function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"], .btn-submit');

    function getVal(name) {
      const el = form.querySelector(`[name="${name}"]`);
      return el ? el.value.trim() : '';
    }

    function showError(fieldName, msg) {
      const field   = form.querySelector(`[name="${fieldName}"]`);
      const wrapper = field && field.closest('.form-group');
      if (!wrapper) return;
      let errEl = wrapper.querySelector('.form-error');
      if (!errEl) {
        errEl = document.createElement('span');
        errEl.className = 'form-error';
        errEl.style.cssText = `
          display:block; margin-top:0.3rem;
          font-family:'Share Tech Mono',monospace; font-size:0.6rem;
          color:#ff3333; letter-spacing:0.08em;
        `;
        wrapper.appendChild(errEl);
      }
      errEl.textContent = msg;
      field.style.borderBottomColor = '#ff3333';
    }

    function clearErrors() {
      form.querySelectorAll('.form-error').forEach(e => e.remove());
      form.querySelectorAll('.form-input').forEach(i => {
        i.style.borderBottomColor = '';
      });
    }

    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      clearErrors();

      const name    = getVal('name');
      const email   = getVal('email');
      const message = getVal('message');
      let valid = true;

      if (!name) {
        showError('name', '▸ IDENTIFIER REQUIRED');
        valid = false;
      }
      if (!email) {
        showError('email', '▸ CHANNEL ADDRESS REQUIRED');
        valid = false;
      } else if (!isValidEmail(email)) {
        showError('email', '▸ INVALID CHANNEL FORMAT');
        valid = false;
      }
      if (!message) {
        showError('message', '▸ PAYLOAD CANNOT BE EMPTY');
        valid = false;
      }

      if (!valid) return;

      // Success state
      if (submitBtn) {
        const origText = submitBtn.textContent;
        const origStyle = submitBtn.getAttribute('style') || '';

        submitBtn.textContent = 'TRANSMITTED ✓';
        submitBtn.style.cssText = `
          color:#00ff88;
          border-color:rgba(0,255,136,0.6);
          background:rgba(0,255,136,0.08);
          box-shadow:0 0 10px rgba(0,255,136,0.3);
          pointer-events:none;
        `;

        // Ripple flash on the form
        form.style.transition = 'box-shadow 0.3s';
        form.style.boxShadow  = '0 0 30px rgba(0,255,136,0.15)';

        setTimeout(() => {
          form.reset();
          clearErrors();
          submitBtn.textContent = origText;
          submitBtn.setAttribute('style', origStyle);
          form.style.boxShadow = '';
        }, 3000);
      }
    });
  })();


  /* ============================================================
     9. ACTIVE NAV LINK (IntersectionObserver)
     ============================================================ */
  (function initActiveNav() {
    const sections  = document.querySelectorAll('section[id], .section[id]');
    const navLinks  = document.querySelectorAll('.nav-link[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    function setActive(id) {
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${id}`);
      });
    }

    // Track which sections are currently intersecting
    const visible = new Set();

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          visible.add(entry.target.id);
        } else {
          visible.delete(entry.target.id);
        }
      });

      // Set active to the first visible section in DOM order
      let activated = false;
      sections.forEach(section => {
        if (!activated && visible.has(section.id)) {
          setActive(section.id);
          activated = true;
        }
      });
    }, {
      rootMargin: '-20% 0px -60% 0px',
      threshold:  0,
    });

    sections.forEach(s => observer.observe(s));
  })();


  /* ============================================================
     10. CUSTOM CURSOR (desktop only)
     ============================================================ */
  (function initCursor() {
    // Only on pointer devices
    if (window.matchMedia('(hover: none)').matches) return;
    if (window.innerWidth < 768) return;

    // Build cursor elements
    const cursor = document.createElement('div');
    cursor.id = 'hudCursor';
    cursor.innerHTML = `
      <div class="cur-ring"></div>
      <div class="cur-dot"></div>
      <div class="cur-h"></div>
      <div class="cur-v"></div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      #hudCursor {
        position: fixed;
        top: 0; left: 0;
        width: 32px; height: 32px;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        will-change: transform;
        mix-blend-mode: screen;
      }
      .cur-ring {
        position: absolute; inset: 0;
        border: 1px solid rgba(255,107,0,0.7);
        border-radius: 50%;
        transition: transform 0.15s ease, opacity 0.15s;
      }
      .cur-dot {
        position: absolute;
        top: 50%; left: 50%;
        width: 4px; height: 4px;
        background: #ff6b00;
        border-radius: 50%;
        transform: translate(-50%,-50%);
        box-shadow: 0 0 6px #ff6b00;
      }
      .cur-h {
        position: absolute;
        top: 50%; left: -4px; right: -4px;
        height: 1px;
        background: rgba(255,107,0,0.5);
        transform: translateY(-50%);
      }
      .cur-v {
        position: absolute;
        left: 50%; top: -4px; bottom: -4px;
        width: 1px;
        background: rgba(255,107,0,0.5);
        transform: translateX(-50%);
      }
      body.cursor-active * { cursor: none !important; }
      #hudCursor.hovering .cur-ring {
        transform: scale(1.6);
        border-color: rgba(255,107,0,1);
        box-shadow: 0 0 10px rgba(255,107,0,0.4);
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(cursor);
    document.body.classList.add('cursor-active');

    // Lag effect: cursor ring trails behind
    let mouseX = -100, mouseY = -100;
    let curX   = -100, curY   = -100;
    const LERP = 0.18;

    function lerp(a, b, t) { return a + (b - a) * t; }

    function animateCursor() {
      curX = lerp(curX, mouseX, LERP);
      curY = lerp(curY, mouseY, LERP);
      cursor.style.transform = `translate(calc(${curX}px - 50%), calc(${curY}px - 50%))`;
      requestAnimationFrame(animateCursor);
    }

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Enlarge ring over clickable elements
    const hoverTargets = 'a, button, .btn-hud, .nav-link, .skill-card, .contact-link, label, input, textarea, [role="button"]';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.remove('hovering');
      }
    });

    // Click flash
    document.addEventListener('mousedown', () => {
      cursor.style.opacity = '0.5';
    });
    document.addEventListener('mouseup', () => {
      cursor.style.opacity = '1';
    });

    animateCursor();
  })();


  /* ============================================================
     BONUS: HUD CORNER — LIVE DATE
     ============================================================ */
  (function initHudDate() {
    const dateEl = document.getElementById('hudDate');
    if (!dateEl) return;
    const days   = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    const now    = new Date();
    dateEl.textContent = `${days[now.getDay()]} ${String(now.getDate()).padStart(2,'0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
  })();


  /* ============================================================
     BONUS: BACK-TO-TOP BUTTON
     ============================================================ */
  (function initBackTop() {
    const btn = document.querySelector('.back-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();


  /* ============================================================
     BONUS: SECTION HEX BG (inject if class present)
     ============================================================ */
  document.querySelectorAll('.section').forEach(section => {
    if (!section.querySelector('.section-hex-bg')) {
      const hex = document.createElement('div');
      hex.className = 'section-hex-bg';
      section.prepend(hex);
    }
  });


  /* ============================================================
     BONUS: NAV 'scrolled' STYLE (inline injection)
     ============================================================ */
  (function injectScrolledStyle() {
    const s = document.createElement('style');
    s.textContent = `
      #mainNav.scrolled {
        background: rgba(8, 8, 14, 0.97) !important;
        box-shadow: 0 2px 30px rgba(0,0,0,0.7), 0 1px 0 rgba(255,107,0,0.3) !important;
      }
    `;
    document.head.appendChild(s);
  })();


  /* ============================================================
     11. THREE.JS — SPIDER-MAN 3D MODEL
     ============================================================ */
  (function init3DModel() {
    const wrap    = document.getElementById('hero3dWrap');
    const loadEl  = document.getElementById('modelLoading');
    const barEl   = document.getElementById('loadBar');
    if (!wrap || typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
      // Graceful fallback if Three.js fails to load
      if (loadEl) loadEl.innerHTML = '<div class="ml-text" style="color:#ff3333">3D UNAVAILABLE</div>';
      return;
    }

    /* ── Scene Setup ── */
    const W = wrap.clientWidth  || 440;
    const H = wrap.clientHeight || 540;

    const scene    = new THREE.Scene();
    scene.background = null; // transparent

    const camera   = new THREE.PerspectiveCamera(42, W / H, 0.01, 100);
    camera.position.set(0, 0, 4.0); // Looking dead center

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding   = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    wrap.appendChild(renderer.domElement);

    /* ── Lighting ── */
    // Ambient
    const ambient = new THREE.AmbientLight(0xffffff, 0.6); // Boosted ambient for original colors
    scene.add(ambient);

    // Key light (White to preserve original colors)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(3, 5, 3);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Fill light (Subtle cool blue)
    const fillLight = new THREE.DirectionalLight(0xccddff, 1.0);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    // Rim light (white back-light for edge pop)
    const rimLight = new THREE.DirectionalLight(0xffffff, 1.0);
    rimLight.position.set(0, -3, -4);
    scene.add(rimLight);

    // Front soft light
    const pointA = new THREE.PointLight(0xffffff, 1.0, 4);
    pointA.position.set(0.5, 0.5, 1.5);
    scene.add(pointA);

    /* ── Load Model ── */
    let model;
    let autoRotateY = 0;
    const loader = new THREE.GLTFLoader();

    loader.load(
      'textures/textures/scene.gltf', // Swapped to Spiderman 2099

      /* onLoad */
      function (gltf) {
        model = gltf.scene;

        // Centre + scale the model
        const box    = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        const size   = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale  = 5.5 / maxDim; // MASSIVELY zoomed in so it breaks out of the circle on ALL sides!

        model.scale.setScalar(scale);
        model.position.sub(centre.multiplyScalar(scale));
        model.position.y = -1.6; // Shifted down so the chest is dead center

        // Face forward (model loads facing back — rotate 180°)
        model.rotation.y = Math.PI;

        // Apply shadows but NO color tinting to preserve original textures
        model.traverse(child => {
          if (child.isMesh) {
            child.castShadow    = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.envMapIntensity = 1.0;
            }
          }
        });

        scene.add(model);

        // Hide loading overlay
        if (loadEl) {
          barEl && (barEl.style.width = '100%');
          setTimeout(() => loadEl.classList.add('hidden'), 350);
        }
      },

      /* onProgress */
      function (xhr) {
        if (!barEl || !xhr.total) return;
        const pct = (xhr.loaded / xhr.total) * 100;
        barEl.style.width = pct + '%';
      },

      /* onError */
      function (err) {
        console.warn('[3D] GLTF load error:', err);
        if (loadEl) {
          loadEl.innerHTML = `
            <div class="ml-text" style="color:#ff3333">ASSET LOAD FAILED</div>
            <div style="font-family:var(--font-mono);font-size:0.5rem;color:#666;margin-top:0.3rem">Check console for details</div>
          `;
        }
      }
    );

    /* ── Mouse Drag Orbit ── */
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotY = 0;
    let rotX = 0;
    let targetRotY = 0;
    let targetRotX = 0;

    renderer.domElement.addEventListener('mousedown', e => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    });

    window.addEventListener('mouseup',  () => isDragging = false);
    window.addEventListener('mousemove', e => {
      if (!isDragging || !model) return;
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      targetRotY += dx * 0.012;
      targetRotX += dy * 0.008;
      targetRotX  = Math.max(-0.6, Math.min(0.6, targetRotX));
      prevMouseX  = e.clientX;
      prevMouseY  = e.clientY;
    });

    // Touch support
    renderer.domElement.addEventListener('touchstart', e => {
      isDragging = true;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchend',  () => isDragging = false);
    window.addEventListener('touchmove', e => {
      if (!isDragging || !model) return;
      const dx = e.touches[0].clientX - prevMouseX;
      const dy = e.touches[0].clientY - prevMouseY;
      targetRotY += dx * 0.012;
      targetRotX += dy * 0.008;
      targetRotX  = Math.max(-0.6, Math.min(0.6, targetRotX));
      prevMouseX  = e.touches[0].clientX;
      prevMouseY  = e.touches[0].clientY;
    }, { passive: true });

    /* ── Scroll-driven tilt ── */
    let scrollTilt = 0;
    window.addEventListener('scroll', () => {
      const heroH = (document.getElementById('home') || { offsetHeight: window.innerHeight }).offsetHeight;
      const prog  = Math.min(window.scrollY / heroH, 1);
      scrollTilt  = prog * 0.4; // slight lean back on scroll
    }, { passive: true });

    /* ── Resize handler ── */
    window.addEventListener('resize', () => {
      const nW = wrap.clientWidth;
      const nH = wrap.clientHeight;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    });

    /* ── Animation Loop ── */
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (model) {
        // Auto slow-rotate when not dragging
        if (!isDragging) {
          autoRotateY += 0.003;
          targetRotY   = Math.PI + autoRotateY; // start from front-facing
        } else {
          autoRotateY = targetRotY - Math.PI;
        }

        // Smooth lerp to target rotation
        rotY = THREE.MathUtils.lerp(rotY, targetRotY, 0.07);
        rotX = THREE.MathUtils.lerp(rotX, targetRotX, 0.07);

        model.rotation.y = rotY;
        model.rotation.x = rotX + scrollTilt;

        // Subtle breathing float (base is -1.6 to stay dead center)
        model.position.y = -1.6 + Math.sin(elapsed * 0.6) * 0.04;
      }

      // Pulse the HUD point lights
      pointA.intensity = 1.0 + Math.sin(elapsed * 1.8) * 0.3;

      renderer.render(scene, camera);
    }

    animate();
  })();

  /* ============================================================
     12. THREE.JS — SPIDER-MAN NWH MODEL (ABOUT SECTION)
     ============================================================ */
  (function initAbout3DModel() {
    const wrap    = document.getElementById('about3dWrap');
    const loadEl  = document.getElementById('aboutModelLoading');
    const barEl   = document.getElementById('aboutLoadBar');
    if (!wrap || typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
      if (loadEl) loadEl.innerHTML = '<div class="ml-text" style="color:#ff3333">3D UNAVAILABLE</div>';
      return;
    }

    const W = wrap.clientWidth  || 400;
    const H = wrap.clientHeight || 450;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(45, W / H, 0.01, 100);
    camera.position.set(0, 1.8, 4.5); // Moved camera UP to look at torso/head instead of legs

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding   = THREE.sRGBEncoding;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    wrap.appendChild(renderer.domElement);

    /* ── Lighting (Red & Blue Spidey Vibes) ── */
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xff3333, 1.5); // Red key light
    keyLight.position.set(3, 5, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x3366ff, 1.5); // Blue fill light
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
    rimLight.position.set(0, -3, -4);
    scene.add(rimLight);

    /* ── Load Model ── */
    let model;
    let autoRotateY = 0;
    const loader = new THREE.GLTFLoader();

    loader.load(
      'textures/scene.gltf', // Path to the second model
      function (gltf) {
        model = gltf.scene;

        const box    = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        const size   = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale  = 2.6 / maxDim; // Scaled up

        model.scale.setScalar(scale);
        model.position.sub(centre.multiplyScalar(scale));
        model.position.y -= 0.8; // Shifted model down
        model.rotation.y = Math.PI; // Face forward

        // Add subtle blue/red emissive tint
        model.traverse(child => {
          if (child.isMesh && child.material) {
            child.material.emissive = new THREE.Color(0x221144);
            child.material.emissiveIntensity = 0.1;
          }
        });

        scene.add(model);

        if (loadEl) {
          barEl && (barEl.style.width = '100%');
          setTimeout(() => loadEl.classList.add('hidden'), 350);
        }
      },
      function (xhr) {
        if (!barEl || !xhr.total) return;
        const pct = (xhr.loaded / xhr.total) * 100;
        barEl.style.width = pct + '%';
      },
      function (err) {
        console.warn('[3D About] GLTF load error:', err);
        if (loadEl) loadEl.innerHTML = '<div class="ml-text" style="color:#ff3333">ASSET LOAD FAILED</div>';
      }
    );

    /* ── Mouse Drag Orbit ── */
    let isDragging = false, prevMouseX = 0, prevMouseY = 0;
    let rotY = 0, rotX = 0, targetRotY = 0, targetRotX = 0;

    renderer.domElement.addEventListener('mousedown', e => {
      isDragging = true; prevMouseX = e.clientX; prevMouseY = e.clientY;
    });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', e => {
      if (!isDragging || !model) return;
      targetRotY += (e.clientX - prevMouseX) * 0.012;
      targetRotX += (e.clientY - prevMouseY) * 0.008;
      targetRotX = Math.max(-0.5, Math.min(0.5, targetRotX));
      prevMouseX = e.clientX; prevMouseY = e.clientY;
    });

    window.addEventListener('resize', () => {
      const nW = wrap.clientWidth, nH = wrap.clientHeight;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (model) {
        if (!isDragging) {
          autoRotateY += 0.004;
          targetRotY = Math.PI + autoRotateY;
        } else {
          autoRotateY = targetRotY - Math.PI;
        }
        rotY = THREE.MathUtils.lerp(rotY, targetRotY, 0.08);
        rotX = THREE.MathUtils.lerp(rotX, targetRotX, 0.08);
        model.rotation.y = rotY;
        model.rotation.x = rotX;
        model.position.y = -0.1 + Math.sin(clock.getElapsedTime() * 0.8) * 0.05;
      }
      renderer.render(scene, camera);
    }
    animate();
  })();

  /* ============================================================
     13. THREE.JS — SPIDERMAN 2099 MODEL (PROJECTS SECTION)
     ============================================================ */
  (function initProjects3DModel() {
    const wrap    = document.getElementById('projects3dWrap');
    const loadEl  = document.getElementById('projectsModelLoading');
    const barEl   = document.getElementById('projectsLoadBar');
    if (!wrap || typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') return;

    const W = wrap.clientWidth  || 400;
    const H = wrap.clientHeight || 450;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(45, W / H, 0.01, 100);
    camera.position.set(0, 0.5, 4.5); 

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding   = THREE.sRGBEncoding;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    wrap.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0x00d4ff, 2.0); // Cyan key light
    keyLight.position.set(3, 5, 3);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xff3333, 1.5); // Red fill
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    let model, autoRotateY = 0;
    const loader = new THREE.GLTFLoader();

    loader.load(
      'scene.gltf', // Swapped to PS5 Spiderman
      function (gltf) {
        model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const scale = 3.0 / Math.max(size.x, size.y, size.z); // SCALED UP
        model.scale.setScalar(scale);
        model.position.sub(centre.multiplyScalar(scale));
        model.position.y -= 0.8; // Shifted down for better framing
        model.rotation.y = Math.PI;
        scene.add(model);
        if (loadEl) {
          barEl && (barEl.style.width = '100%');
          setTimeout(() => loadEl.classList.add('hidden'), 350);
        }
      },
      function (xhr) {
        if (!barEl || !xhr.total) return;
        barEl.style.width = ((xhr.loaded / xhr.total) * 100) + '%';
      }
    );

    let isDragging = false, prevX = 0, prevY = 0, rotY = 0, rotX = 0, targetY = 0, targetX = 0;
    renderer.domElement.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', e => {
      if (!isDragging || !model) return;
      targetY += (e.clientX - prevX) * 0.012;
      targetX += (e.clientY - prevY) * 0.008;
      targetX = Math.max(-0.5, Math.min(0.5, targetX));
      prevX = e.clientX; prevY = e.clientY;
    });

    window.addEventListener('resize', () => {
      const nW = wrap.clientWidth, nH = wrap.clientHeight;
      camera.aspect = nW / nH; camera.updateProjectionMatrix(); renderer.setSize(nW, nH);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (model) {
        if (!isDragging) { autoRotateY += 0.004; targetY = Math.PI + autoRotateY; }
        else { autoRotateY = targetY - Math.PI; }
        rotY = THREE.MathUtils.lerp(rotY, targetY, 0.08);
        rotX = THREE.MathUtils.lerp(rotX, targetX, 0.08);
        model.rotation.y = rotY; model.rotation.x = rotX;
        model.position.y = -0.6 + Math.sin(clock.getElapsedTime() * 0.8) * 0.05;
      }
      renderer.render(scene, camera);
    }
    animate();
  })();

  /* ============================================================
     14. THREE.JS — IRON SPIDERMAN MODEL (EDUCATION SECTION)
     ============================================================ */
  (function initEdu3DModel() {
    const wrap    = document.getElementById('edu3dWrap');
    const loadEl  = document.getElementById('eduModelLoading');
    const barEl   = document.getElementById('eduLoadBar');
    if (!wrap || typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') return;

    const W = wrap.clientWidth  || 400;
    const H = wrap.clientHeight || 350;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(45, W / H, 0.01, 100);
    camera.position.set(0, 0.5, 4.5); 

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding   = THREE.sRGBEncoding;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    wrap.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffaa00, 2.5); // Gold/Orange key light
    keyLight.position.set(3, 5, 3);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5); // White rim for metallic pop
    rimLight.position.set(-3, 2, -5);
    scene.add(rimLight);

    let model, autoRotateY = 0;
    const loader = new THREE.GLTFLoader();

    loader.load(
      'textures/textures/textures/scene.gltf', // Path to Iron Spiderman
      function (gltf) {
        model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const scale = 3.0 / Math.max(size.x, size.y, size.z); // SCALED UP
        model.scale.setScalar(scale);
        model.position.sub(centre.multiplyScalar(scale));
        model.position.y -= 0.8; // Shifted down
        model.rotation.y = Math.PI;
        scene.add(model);
        if (loadEl) {
          barEl && (barEl.style.width = '100%');
          setTimeout(() => loadEl.classList.add('hidden'), 350);
        }
      },
      function (xhr) {
        if (!barEl || !xhr.total) return;
        barEl.style.width = ((xhr.loaded / xhr.total) * 100) + '%';
      }
    );

    let isDragging = false, prevX = 0, prevY = 0, rotY = 0, rotX = 0, targetY = 0, targetX = 0;
    renderer.domElement.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', e => {
      if (!isDragging || !model) return;
      targetY += (e.clientX - prevX) * 0.012;
      targetX += (e.clientY - prevY) * 0.008;
      targetX = Math.max(-0.5, Math.min(0.5, targetX));
      prevX = e.clientX; prevY = e.clientY;
    });

    window.addEventListener('resize', () => {
      const nW = wrap.clientWidth, nH = wrap.clientHeight;
      camera.aspect = nW / nH; camera.updateProjectionMatrix(); renderer.setSize(nW, nH);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (model) {
        if (!isDragging) { autoRotateY += 0.004; targetY = Math.PI + autoRotateY; }
        else { autoRotateY = targetY - Math.PI; }
        rotY = THREE.MathUtils.lerp(rotY, targetY, 0.08);
        rotX = THREE.MathUtils.lerp(rotX, targetX, 0.08);
        model.rotation.y = rotY; model.rotation.x = rotX;
        model.position.y = -0.6 + Math.sin(clock.getElapsedTime() * 0.8) * 0.05;
      }
      renderer.render(scene, camera);
    }
    animate();
  })();

}); // end DOMContentLoaded


/* ============================================================
   FEATURE A — CINEMATIC BOOT SCREEN
   ============================================================ */
(function initBootScreen() {
  const screen  = document.getElementById('bootScreen');
  const logEl   = document.getElementById('bootLog');
  const barEl   = document.getElementById('bootBar');
  const pctEl   = document.getElementById('bootPct');
  if (!screen) return;

  const STEPS = [
    { msg: '▸ Booting ADI/SYS kernel v4.7...', cls: 'active', pct: 8  },
    { msg: '▸ Mounting encrypted partitions...', cls: 'active', pct: 18 },
    { msg: '✓ Partition mount: OK',             cls: 'ok',     pct: 25 },
    { msg: '▸ Loading neural threat matrix...',  cls: 'active', pct: 35 },
    { msg: '✓ Threat matrix: CLEARED',           cls: 'ok',     pct: 44 },
    { msg: '▸ Initializing 3D asset pipeline...', cls: 'active', pct: 55 },
    { msg: '✓ WebGL renderer: ONLINE',           cls: 'ok',     pct: 62 },
    { msg: '▸ Calibrating HUD telemetry...',      cls: 'active', pct: 72 },
    { msg: '✓ Telemetry: SYNCED',                cls: 'ok',     pct: 80 },
    { msg: '▸ Establishing secure uplink...',     cls: 'active', pct: 89 },
    { msg: '✓ Stealth mode: ENGAGED',            cls: 'ok',     pct: 95 },
    { msg: '✓ SYSTEM READY — WELCOME BACK, ADI', cls: 'ok',     pct: 100 },
  ];

  let lineEls = [];
  let stepIdx = 0;

  function addLine(msg, cls) {
    const span = document.createElement('span');
    span.className = `bl-line ${cls}`;
    span.textContent = msg;
    logEl.appendChild(span);
    // Keep only last 5 lines visible
    if (logEl.children.length > 5) logEl.removeChild(logEl.children[0]);
    lineEls.push(span);
  }

  function runStep() {
    if (stepIdx >= STEPS.length) {
      // Done — fade out the boot screen
      setTimeout(() => {
        screen.classList.add('hidden');
        // Play boot-complete sound if sound engine is ready
        if (window.__hudSound) window.__hudSound.play('boot_complete');
      }, 600);
      return;
    }
    const step = STEPS[stepIdx++];
    addLine(step.msg, step.cls);
    if (barEl) barEl.style.width = step.pct + '%';
    if (pctEl) pctEl.textContent = step.pct + '%';

    const delay = step.cls === 'ok' ? 80 : 280 + Math.random() * 120;
    setTimeout(runStep, delay);
  }

  // Start after a tiny delay so page renders first
  setTimeout(runStep, 400);
})();


/* ============================================================
   FEATURE B — SUIT THEME SWITCHER
   ============================================================ */
(function initThemeSwitcher() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const panel     = document.getElementById('themePanel');
  const opts      = document.querySelectorAll('.theme-opt');
  if (!toggleBtn || !panel) return;

  // Apply saved theme on load
  const saved = localStorage.getItem('hudTheme') || 'mark1';
  applyTheme(saved);

  toggleBtn.addEventListener('click', e => {
    e.stopPropagation();
    panel.classList.toggle('open');
    if (window.__hudSound) window.__hudSound.play('click');
  });

  opts.forEach(opt => {
    opt.addEventListener('click', () => {
      const theme = opt.dataset.theme;
      applyTheme(theme);
      localStorage.setItem('hudTheme', theme);
      panel.classList.remove('open');
      if (window.__hudSound) window.__hudSound.play('confirm');
    });
  });

  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && e.target !== toggleBtn) {
      panel.classList.remove('open');
    }
  });

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    opts.forEach(o => o.classList.toggle('active', o.dataset.theme === theme));
  }
})();


/* ============================================================
   FEATURE C — DRAGGABLE HACKER TERMINAL
   ============================================================ */
(function initHackerTerminal() {
  const fab     = document.getElementById('terminalFab');
  const term    = document.getElementById('hudTerminal');
  const header  = document.getElementById('htHeader');
  const output  = document.getElementById('htOutput');
  const input   = document.getElementById('htInput');
  const minBtn  = document.getElementById('htMinBtn');
  const closeBtn= document.getElementById('htCloseBtn');
  if (!fab || !term) return;

  // ─── Commands database ───
  const COMMANDS = {
    help: () => [
      { cls:'ht-info',  text:'╔══════════════════════════════════╗' },
      { cls:'ht-info',  text:'║  ADI-SYS TERMINAL  v1.0          ║' },
      { cls:'ht-info',  text:'╚══════════════════════════════════╝' },
      { cls:'ht-muted', text:'Available commands:' },
      { cls:'ht-ok',    text:'  whoami        — Show operator profile' },
      { cls:'ht-ok',    text:'  skills        — List loaded modules' },
      { cls:'ht-ok',    text:'  contact        — Show comm channels' },
      { cls:'ht-ok',    text:'  status         — System diagnostics' },
      { cls:'ht-ok',    text:'  theme [name]   — Switch suit (mark1 | stealth | hacker)' },
      { cls:'ht-ok',    text:'  date           — Current timestamp' },
      { cls:'ht-ok',    text:'  hack           — Run intrusion simulation' },
      { cls:'ht-ok',    text:'  matrix         — Go deeper' },
      { cls:'ht-ok',    text:'  clear          — Clear terminal' },
      { cls:'ht-muted', text:'' },
    ],
    whoami: () => [
      { cls:'ht-ok',   text:'UNIT: ADITYA_ADI' },
      { cls:'ht-warn', text:'ROLE: BTech CSE Student | Cyberhacker' },
      { cls:'ht-info', text:'BASE: Amity University, Gwalior, IN' },
      { cls:'ht-ok',   text:'STATUS: ONLINE // STEALTH MODE ACTIVE' },
      { cls:'ht-warn', text:'MISSION: Graduate 2029 | Break things ethically' },
    ],
    skills: () => [
      { cls:'ht-info', text:'[ARSENAL — LOADED]' },
      { cls:'ht-ok',   text:'  [██████████░░] Pentesting      78%' },
      { cls:'ht-ok',   text:'  [█████████░░░] C Language      80%' },
      { cls:'ht-ok',   text:'  [█████████░░░] C++             75%' },
      { cls:'ht-ok',   text:'  [████████░░░░] Python          72%' },
      { cls:'ht-ok',   text:'  [████████░░░░] DSA             70%' },
      { cls:'ht-ok',   text:'  [████████░░░░] Full Stack      65%' },
      { cls:'ht-warn', text:'  [███████░░░░░] Hacking         55%' },
    ],
    contact: () => [
      { cls:'ht-info', text:'[COMM CHANNELS]' },
      { cls:'ht-ok',   text:'  EMAIL     → aditya06.kv@gmail.com' },
      { cls:'ht-ok',   text:'  INSTAGRAM → @adityaa_a5' },
      { cls:'ht-muted',text:'  STATUS: OPEN CHANNEL' },
    ],
    status: () => [
      { cls:'ht-info', text:'[SYSTEM DIAGNOSTICS]' },
      { cls:'ht-ok',   text:'  Suit Integrity: 99.2%   ██████████' },
      { cls:'ht-ok',   text:'  Stealth Mode:   ACTIVE  ████████░░' },
      { cls:'ht-warn', text:'  Arc Output:     3.4 GJ/s' },
      { cls:'ht-ok',   text:'  Location:       GWALIOR, IN' },
      { cls:'ht-ok',   text:'  Uptime:         ' + Math.floor(performance.now()/1000) + 's' },
    ],
    date: () => [
      { cls:'ht-ok', text:'TIMESTAMP: ' + new Date().toUTCString() },
    ],
    hack: () => {
      const lines = [{ cls:'ht-warn', text:'INITIATING INTRUSION SIMULATION...' }];
      const hosts = ['192.168.1.1','10.0.0.254','172.16.0.1','127.0.0.1'];
      const ports = [22, 80, 443, 3389, 8080];
      hosts.forEach(h => {
        const port = ports[Math.floor(Math.random()*ports.length)];
        lines.push({ cls: Math.random()>0.3 ? 'ht-ok' : 'ht-err',
          text: `  SCAN ${h}:${port} → ${Math.random()>0.3 ? 'OPEN' : 'FILTERED'}` });
      });
      lines.push({ cls:'ht-ok',   text:'TARGET IDENTIFIED: 192.168.1.1' });
      lines.push({ cls:'ht-warn', text:'[ETHICS.SYS] Simulation only. Stay legal! ⚠' });
      return lines;
    },
    matrix: () => {
      const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ';
      const lines = [];
      for (let i = 0; i < 5; i++) {
        let s = '';
        for (let j = 0; j < 40; j++) s += chars[Math.floor(Math.random()*chars.length)];
        lines.push({ cls:'ht-ok', text: s });
      }
      lines.push({ cls:'ht-info', text: 'Wake up, Aditya... The Matrix has you.' });
      return lines;
    },
    clear: () => 'CLEAR',
  };

  // ─── Print lines ───
  function printLines(lines) {
    if (lines === 'CLEAR') { output.innerHTML = ''; return; }
    lines.forEach(({ cls, text }) => {
      const div = document.createElement('div');
      div.className = cls || '';
      div.textContent = text;
      output.appendChild(div);
    });
    output.scrollTop = output.scrollHeight;
  }

  function printCmd(cmd) {
    const div = document.createElement('div');
    div.innerHTML = `<span class="ht-cmd">ADI@SYS:~$</span> ${cmd}`;
    output.appendChild(div);
  }

  function printErr(cmd) {
    printLines([{ cls:'ht-err', text:`Command not found: '${cmd}'. Type 'help' for options.` }]);
  }

  // ─── Theme command handler ───
  function handleTheme(arg) {
    const validThemes = ['mark1','stealth','hacker'];
    if (!arg || !validThemes.includes(arg)) {
      return [{ cls:'ht-err', text:`Usage: theme [mark1 | stealth | hacker]` }];
    }
    document.body.dataset.theme = arg;
    document.querySelectorAll('.theme-opt').forEach(o =>
      o.classList.toggle('active', o.dataset.theme === arg)
    );
    localStorage.setItem('hudTheme', arg);
    return [{ cls:'ht-ok', text:`Suit switched to: ${arg.toUpperCase()} ✓` }];
  }

  // ─── Command processor ───
  function processCmd(raw) {
    const parts = raw.trim().toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts[1];
    printCmd(raw.trim());
    if (cmd === 'theme') { printLines(handleTheme(arg)); return; }
    if (COMMANDS[cmd]) {
      const result = COMMANDS[cmd]();
      printLines(result);
    } else {
      printErr(cmd);
    }
  }

  // ─── Input handler ───
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && input.value.trim()) {
      processCmd(input.value);
      input.value = '';
      if (window.__hudSound) window.__hudSound.play('click');
    }
  });

  // ─── Open / close ───
  fab.addEventListener('click', () => {
    term.classList.toggle('open');
    if (term.classList.contains('open')) {
      input.focus();
      if (output.children.length === 0) {
        printLines([
          { cls:'ht-info', text:'ADI-SYS TERMINAL v1.0 — ONLINE' },
          { cls:'ht-muted', text:'Type "help" to see available commands.' },
        ]);
      }
    }
    if (window.__hudSound) window.__hudSound.play('click');
  });

  minBtn.addEventListener('click', () => {
    term.classList.toggle('minimized');
    if (window.__hudSound) window.__hudSound.play('click');
  });

  closeBtn.addEventListener('click', () => {
    term.classList.remove('open','minimized');
    if (window.__hudSound) window.__hudSound.play('click');
  });

  // ─── Drag logic ───
  let dragging = false, startX = 0, startY = 0, origL = 0, origB = 0;
  header.addEventListener('mousedown', e => {
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const rect = term.getBoundingClientRect();
    origL = rect.left;
    origB = window.innerHeight - rect.bottom;
    term.style.transition = 'none';
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    term.style.left   = Math.max(0, origL + dx) + 'px';
    term.style.bottom = Math.max(0, origB - dy) + 'px';
  });
  document.addEventListener('mouseup', () => {
    dragging = false;
    term.style.transition = '';
  });
})();


/* ============================================================
   FEATURE D — MOUSE PARALLAX ON HERO 3D WRAP
   ============================================================ */
(function initHeroParallax() {
  const hero   = document.getElementById('home');
  const wrap3d = document.getElementById('hero3dWrap');
  if (!hero || !wrap3d) return;

  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  const STRENGTH = 12; // max tilt degrees
  const LERP = 0.06;

  hero.addEventListener('mousemove', e => {
    const rect   = hero.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);  // -1 to 1
    const dy     = (e.clientY - cy) / (rect.height / 2);  // -1 to 1
    targetX      = -dy * STRENGTH;  // tilt up/down
    targetY      =  dx * STRENGTH;  // tilt left/right
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  // Also parallax the telemetry panel
  const telemetry = document.querySelector('.telemetry-panel');

  function animParallax() {
    curX = curX + (targetX - curX) * LERP;
    curY = curY + (targetY - curY) * LERP;

    // 3D perspective tilt on wrap
    wrap3d.style.transform = `perspective(1200px) rotateX(${curX}deg) rotateY(${curY}deg)`;

    // Subtle counter-translate on telemetry panel (opposite direction)
    if (telemetry) {
      telemetry.style.transform =
        `translateY(-50%) translate(${-curY * 0.5}px, ${-curX * 0.4}px)`;
    }

    requestAnimationFrame(animParallax);
  }

  animParallax();
})();


/* ============================================================
   FEATURE E — WEB AUDIO HUD SOUND ENGINE
   ============================================================ */
(function initSoundEngine() {
  let ctx = null;
  let enabled = localStorage.getItem('hudSound') !== 'off';
  const btn = document.getElementById('soundBtn');

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  function playTone({ freq = 440, type = 'sine', duration = 0.1, gain = 0.08,
                      freqEnd = null, delay = 0 }) {
    if (!enabled) return;
    try {
      const ac  = getCtx();
      const osc = ac.createOscillator();
      const gn  = ac.createGain();
      osc.connect(gn);
      gn.connect(ac.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime + delay);
      if (freqEnd) osc.frequency.linearRampToValueAtTime(freqEnd, ac.currentTime + delay + duration);
      gn.gain.setValueAtTime(gain, ac.currentTime + delay);
      gn.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + delay + duration + 0.03);
      osc.start(ac.currentTime + delay);
      osc.stop(ac.currentTime + delay + duration + 0.05);
    } catch(e) { /* audio blocked */ }
  }

  const SOUNDS = {
    hover: () => playTone({ freq:880, type:'sine', duration:0.06, gain:0.04 }),
    click: () => {
      playTone({ freq:440, type:'square', duration:0.04, gain:0.06 });
      playTone({ freq:660, type:'sine',   duration:0.08, gain:0.05, delay:0.04 });
    },
    confirm: () => {
      playTone({ freq:523, type:'sine', duration:0.08, gain:0.07 });
      playTone({ freq:659, type:'sine', duration:0.08, gain:0.07, delay:0.09 });
      playTone({ freq:784, type:'sine', duration:0.12, gain:0.07, delay:0.18 });
    },
    boot_complete: () => {
      [0, 0.12, 0.24, 0.36, 0.5].forEach((d, i) => {
        playTone({ freq: [330,440,554,659,880][i], type:'sine', duration:0.15, gain:0.07, delay:d });
      });
    },
    scroll: () => playTone({ freq:220, freqEnd:330, type:'sine', duration:0.12, gain:0.03 }),
  };

  // Expose globally so other modules can call it
  window.__hudSound = { play: name => SOUNDS[name] && SOUNDS[name]() };

  // Update button state
  function updateBtn() {
    if (btn) {
      btn.textContent  = enabled ? '🔊' : '🔇';
      btn.title        = enabled ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)';
      btn.classList.toggle('muted', !enabled);
    }
  }
  updateBtn();

  // Toggle sound
  if (btn) {
    btn.addEventListener('click', () => {
      enabled = !enabled;
      localStorage.setItem('hudSound', enabled ? 'on' : 'off');
      updateBtn();
      if (enabled) SOUNDS.confirm();
    });
  }

  // Hover sounds on interactive elements
  const hoverTargets = 'a, button, .skill-card, .contact-link-item, .nav-link';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) SOUNDS.hover();
  });

  // Click sounds
  document.addEventListener('click', e => {
    if (e.target.closest(hoverTargets) && e.target.id !== 'soundBtn') SOUNDS.click();
  });

  // Scroll section sound
  let lastSection = '';
  window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(s => {
      const rect = s.getBoundingClientRect();
      if (rect.top > -100 && rect.top < 200 && s.id !== lastSection) {
        lastSection = s.id;
        SOUNDS.scroll();
      }
    });
  }, { passive: true });
})();


/* ============================================================
   NEW — TOP SCROLL PROGRESS BAR
   ============================================================ */
(function initTopProgressBar() {
  const bar = document.getElementById('topProgressBar');
  if (!bar) return;
  function updateBar() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct       = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
    bar.style.boxShadow = pct >= 99
      ? '0 0 16px #ffd700, 0 0 30px rgba(255,215,0,0.5)'
      : '0 0 8px var(--orange)';
  }
  window.addEventListener('scroll', updateBar, { passive: true });
  updateBar();
})();


/* ============================================================
   NEW — EMAILJS CONTACT FORM
   SETUP: https://www.emailjs.com
   1. Create account → Add Gmail service → Get Service ID
   2. Create template with vars: from_name, reply_to, message
   3. Copy Public Key from Account > API Keys
   4. Replace the 3 placeholders below
   ============================================================ */
(function initEmailJSForm() {
  const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
  const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
  const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

  const form      = document.getElementById('contactForm');
  const statusEl  = document.getElementById('form-status');
  const submitBtn = document.getElementById('btn-send');
  if (!form) return;

  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent   = msg;
    statusEl.className     = 'form-status-msg status-' + type;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (statusEl) statusEl.style.display = 'none';

    const name    = form.querySelector('[name="from_name"]').value.trim();
    const email   = form.querySelector('[name="reply_to"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();
    if (!name || !email || !message) { showStatus('▸ ALL FIELDS REQUIRED', 'error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showStatus('▸ INVALID EMAIL FORMAT', 'error'); return; }

    // Fallback to mailto if not configured
    if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      const s = encodeURIComponent(`[Portfolio] from ${name}`);
      const b = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:aditya06.kv@gmail.com?subject=${s}&body=${b}`;
      showStatus('✓ OPENING EMAIL CLIENT...', 'success');
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = 'TRANSMITTING...';
    showStatus('▸ ENCRYPTING PAYLOAD...', 'pending');

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID,
        { from_name: name, reply_to: email, message, to_name: 'Aditya' });
      showStatus('✓ TRANSMISSION SUCCESSFUL — MESSAGE DELIVERED', 'success');
      form.reset();
      if (window.__hudSound) window.__hudSound.play('confirm');
      setTimeout(() => { submitBtn.disabled = false; submitBtn.textContent = 'TRANSMIT MESSAGE →'; if(statusEl) statusEl.style.display='none'; }, 4000);
    } catch (err) {
      console.error('[EmailJS]', err);
      showStatus('✗ TRANSMISSION FAILED — TRY EMAIL DIRECTLY', 'error');
      submitBtn.disabled    = false;
      submitBtn.textContent = 'TRANSMIT MESSAGE →';
    }
  });
})();


/* ============================================================
   NEW — CURSOR PARTICLE TRAIL
   ============================================================ */
(function initCursorTrail() {
  if (window.matchMedia('(hover: none)').matches) return;
  const canvas = document.getElementById('cursorTrailCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const particles = [];
  let mouseX = -999, mouseY = -999;

  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  function spawnParticle() {
    const theme   = document.body.dataset.theme || 'mark1';
    const colors  = { mark1: ['#ff6b00','#ff8c2a','#ffd700'], stealth: ['#00d4ff','#0090ff','#ffffff'], hacker: ['#00ff88','#00cc66','#aaffcc'] };
    const palette = colors[theme] || colors.mark1;
    particles.push({
      x: mouseX, y: mouseY,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5 - 0.5,
      r:  Math.random() * 3 + 1,
      alpha: 0.8,
      color: palette[Math.floor(Math.random() * palette.length)],
      decay: 0.02 + Math.random() * 0.02,
    });
  }

  let frame = 0;
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;
    if (frame % 2 === 0 && mouseX > -100) spawnParticle();

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x     += p.vx;
      p.y     += p.vy;
      p.alpha -= p.decay;
      p.r     *= 0.97;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur  = 8;
      ctx.shadowColor = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur  = 0;
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ============================================================
   NEW — CUSTOM RIGHT-CLICK CONTEXT MENU
   ============================================================ */
(function initContextMenu() {
  const menu = document.getElementById('hudContextMenu');
  if (!menu) return;

  function show(x, y) {
    menu.classList.add('open');
    // Keep within viewport
    const mw = menu.offsetWidth  || 200;
    const mh = menu.offsetHeight || 220;
    menu.style.left = Math.min(x, window.innerWidth  - mw - 8) + 'px';
    menu.style.top  = Math.min(y, window.innerHeight - mh - 8) + 'px';
  }
  function hide() { menu.classList.remove('open'); }

  document.addEventListener('contextmenu', e => {
    e.preventDefault();
    show(e.clientX, e.clientY);
    if (window.__hudSound) window.__hudSound.play('click');
  });
  document.addEventListener('click',    e => { if (!menu.contains(e.target)) hide(); });
  document.addEventListener('keydown',  e => { if (e.key === 'Escape') hide(); });
  document.addEventListener('scroll',   ()  => hide(), { passive: true });

  // Context menu actions
  document.getElementById('ctx-terminal')?.addEventListener('click', () => {
    hide();
    document.getElementById('terminalFab')?.click();
  });
  document.getElementById('ctx-theme')?.addEventListener('click', () => {
    hide();
    document.getElementById('themeToggleBtn')?.click();
  });
  document.getElementById('ctx-cv')?.addEventListener('click', () => {
    hide();
    document.getElementById('btn-cv')?.click();
  });
  document.getElementById('ctx-top')?.addEventListener('click', () => {
    hide();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ============================================================
   NEW — KEYBOARD SHORTCUTS PANEL
   ============================================================ */
(function initKeyboardShortcuts() {
  const panel = document.getElementById('kbdPanel');
  const close = document.getElementById('kpClose');
  if (!panel) return;

  const SECTION_MAP = {
    '1': 'home', '2': 'about', '3': 'skills',
    '4': 'projects', '5': 'certifications', '6': 'education', '7': 'contact',
  };

  function togglePanel() {
    panel.classList.toggle('open');
    if (window.__hudSound) window.__hudSound.play('click');
  }
  function closePanel() { panel.classList.remove('open'); }

  close?.addEventListener('click', closePanel);

  document.addEventListener('keydown', e => {
    const tag = document.activeElement.tagName.toLowerCase();
    if (['input', 'textarea'].includes(tag)) return;

    switch (e.key) {
      case '?':
        togglePanel(); break;
      case 'Escape':
        closePanel();
        document.getElementById('hudContextMenu')?.classList.remove('open');
        break;
      case 't': case 'T':
        document.getElementById('terminalFab')?.click(); break;
      case 's': case 'S':
        document.getElementById('soundBtn')?.click(); break;
      default:
        if (SECTION_MAP[e.key]) {
          const sec = document.getElementById(SECTION_MAP[e.key]);
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        }
    }
  });
})();


/* ============================================================
   NEW — KONAMI CODE EASTER EGG (↑↑↓↓←→←→BA)
   ============================================================ */
(function initKonami() {
  const SEQUENCE  = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const overlay   = document.getElementById('konamiOverlay');
  const canvas    = document.getElementById('konamiCanvas');
  const closeBtn  = document.getElementById('konamiClose');
  if (!overlay || !canvas) return;

  let idx = 0, matrixAF;
  const ctx = canvas.getContext('2d');

  document.addEventListener('keydown', e => {
    if (e.key === SEQUENCE[idx]) {
      idx++;
      if (idx === SEQUENCE.length) { idx = 0; activate(); }
    } else {
      idx = e.key === SEQUENCE[0] ? 1 : 0;
    }
  });

  function activate() {
    // Switch to hacker theme
    document.body.dataset.theme = 'hacker';
    localStorage.setItem('hudTheme', 'hacker');
    document.querySelectorAll('.theme-opt').forEach(o => o.classList.toggle('active', o.dataset.theme === 'hacker'));

    overlay.classList.add('active');
    if (window.__hudSound) window.__hudSound.play('boot_complete');
    startMatrix();
  }

  function startMatrix() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const cols    = Math.floor(canvas.width / 16);
    const drops   = Array(cols).fill(1);
    const chars   = 'アイウエオカキクケコ01アBCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()';

    function draw() {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#00ff88';
      ctx.font      = '14px monospace';
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * 16, y * 16);
        if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
      matrixAF = requestAnimationFrame(draw);
    }
    draw();
  }

  closeBtn?.addEventListener('click', () => {
    overlay.classList.remove('active');
    cancelAnimationFrame(matrixAF);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
})();


/* ============================================================
   NEW — ANIMATED NUMBER COUNTERS (About section)
   ============================================================ */
(function initCounters() {
  const statEls = document.querySelectorAll('.asr-val');
  if (!statEls.length) return;

  // Extract numeric targets from text content
  const targets = Array.from(statEls).map(el => {
    const txt = el.textContent.trim();
    const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
    const suffix = txt.replace(/[0-9.]/g, '');
    return { el, num: isNaN(num) ? null : num, suffix, original: txt };
  });

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCounter(el, from, to, suffix, duration) {
    const start = performance.now();
    el.classList.add('counting');
    function step(now) {
      const t      = Math.min((now - start) / duration, 1);
      const eased  = easeOut(t);
      const value  = from + (to - from) * eased;
      el.textContent = (Number.isInteger(to) ? Math.round(value) : value.toFixed(1)) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else { el.textContent = to + suffix; el.classList.remove('counting'); }
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const target = targets.find(t => t.el === entry.target);
      if (!target || target.num === null) return;
      animateCounter(target.el, 0, target.num, target.suffix, 1500);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  targets.forEach(t => observer.observe(t.el));
})();

