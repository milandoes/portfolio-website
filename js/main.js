/* ==========================================================
   MILAN PAUDEL — Engineering Portfolio Interactions
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const toastEl = document.getElementById('toast');

  // --- Toast Helper ---
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2800);
  }

  // --- Clipboard Helper ---
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      showToast(successMsg);
    }
  }

  // --- Safe Storage Helper ---
  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  // --- Theme Toggle ---
  const themeToggle = document.getElementById('theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  let onThemeChange = null;
  const savedTheme = readStorage('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    writeStorage('portfolio-theme', theme);
    if (themeToggle) {
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B0F17' : '#F8FAFC');
    }
    if (typeof onThemeChange === 'function') {
      onThemeChange();
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next} theme`);
    });
  }

  // --- Mobile Navigation ---
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  function setMenuOpen(open) {
    if (!hamburger || !navLinks) return;
    hamburger.classList.toggle('active', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        setMenuOpen(false);
      }
    });
  }

  // --- Scroll Progress, Header, Active Nav (rAF-throttled) ---
  const sections = [...document.querySelectorAll('main section[id]')];
  const navItems = [...document.querySelectorAll('.nav-links a')];
  let sectionMetrics = [];
  let scrollTicking = false;

  function computeSectionMetrics() {
    sectionMetrics = sections.map(sec => ({
      id: sec.id,
      top: sec.offsetTop,
      bottom: sec.offsetTop + sec.offsetHeight
    }));
  }

  function updateOnScroll() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (header) header.classList.toggle('scrolled', scrollY > 24);
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 420);

    const marker = scrollY + 140;
    const active = sectionMetrics.find(s => marker >= s.top && marker < s.bottom);
    if (active) {
      navItems.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${active.id}`);
      });
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }

  computeSectionMetrics();
  updateOnScroll();
  window.addEventListener('load', () => {
    computeSectionMetrics();
    updateOnScroll();
  }, { once: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      computeSectionMetrics();
      updateOnScroll();
    });
  }
  window.addEventListener('resize', computeSectionMetrics, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Copy Email Hero CTA ---
  const copyEmailBtn = document.getElementById('copy-email-hero');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = copyEmailBtn.dataset.email || 'milan1paudel@gmail.com';
      copyText(email, `Copied ${email} to clipboard`);
    });
  }

  // --- Scroll Reveal ---
  const revealEls = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  // --- Contact Form (Mailto Composer + Clipboard Copy) ---
  const contactForm = document.getElementById('contact-form');
  const copyInquiryBtn = document.getElementById('copy-inquiry-btn');
  const formStatus = document.getElementById('form-status');

  function validateForm() {
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const subject = document.getElementById('subject');

    const nameErr = document.getElementById('name-error');
    const emailErr = document.getElementById('email-error');
    const msgErr = document.getElementById('message-error');

    if (!name || !email || !message) return null;

    [name, email, message].forEach(el => el.classList.remove('error'));
    [nameErr, emailErr, msgErr].forEach(el => {
      if (el) el.textContent = '';
    });
    if (formStatus) {
      formStatus.textContent = '';
      formStatus.className = 'form-status';
    }

    let valid = true;
    const cleanName = name.value.trim().slice(0, 100);
    const cleanEmail = email.value.trim().slice(0, 150);
    const cleanSubject = (subject ? subject.value : '')
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 120) || 'Portfolio Inquiry';
    const cleanMessage = message.value.trim().slice(0, 1200);

    if (cleanName.length < 2) {
      name.classList.add('error');
      if (nameErr) nameErr.textContent = 'Please enter your name.';
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      email.classList.add('error');
      if (emailErr) emailErr.textContent = 'Please enter a valid email address.';
      valid = false;
    }

    if (cleanMessage.length < 10) {
      message.classList.add('error');
      if (msgErr) msgErr.textContent = 'Please enter a message (at least 10 characters).';
      valid = false;
    }

    return valid
      ? {
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage
        }
      : null;
  }

  if (contactForm) {
    ['name', 'email', 'message'].forEach(id => {
      const field = document.getElementById(id);
      if (field) {
        field.addEventListener('input', () => {
          field.classList.remove('error');
          const err = document.getElementById(`${id}-error`);
          if (err) err.textContent = '';
        });
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = validateForm();
      if (!data) return;

      const body = `Hi Milan,\n\n${data.message}\n\nBest,\n${data.name} (${data.email})`;
      const mailtoUrl = `mailto:milan1paudel@gmail.com?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;

      formStatus.textContent = 'Opened your default email client with your drafted message.';
      formStatus.className = 'form-status success';
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener('click', () => {
      const data = validateForm();
      if (!data) return;

      const formatted = `To: milan1paudel@gmail.com\nSubject: ${data.subject}\nFrom: ${data.name} <${data.email}>\n\n${data.message}`;
      copyText(formatted, 'Inquiry copied to clipboard');
      formStatus.textContent = 'Formatted inquiry copied to clipboard.';
      formStatus.className = 'form-status success';
    });
  }

  // --- Quick Command Palette (Ctrl+K / Cmd+K) ---
  const cmdModal = document.getElementById('cmd-modal');
  const cmdTrigger = document.getElementById('cmd-trigger');
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');

  const commands = [
    { label: 'Go to About', hint: '#about', icon: 'fas fa-user', action: () => jumpTo('#about') },
    { label: 'Go to Projects', hint: '#projects', icon: 'fas fa-cube', action: () => jumpTo('#projects') },
    { label: 'Go to Capabilities', hint: '#capabilities', icon: 'fas fa-microchip', action: () => jumpTo('#capabilities') },
    { label: 'Go to Experience & Focus', hint: '#experience', icon: 'fas fa-briefcase', action: () => jumpTo('#experience') },
    { label: 'Go to Credentials', hint: '#credentials', icon: 'fas fa-graduation-cap', action: () => jumpTo('#credentials') },
    { label: 'Go to Contact', hint: '#contact', icon: 'fas fa-envelope', action: () => jumpTo('#contact') },
    { label: 'Copy Email Address', hint: 'milan1paudel@gmail.com', icon: 'far fa-copy', action: () => copyText('milan1paudel@gmail.com', 'Copied milan1paudel@gmail.com') },
    { label: 'Toggle Color Theme', hint: 'Dark / Light', icon: 'fas fa-circle-half-stroke', action: () => themeToggle && themeToggle.click() },
    { label: 'Open GitHub Profile', hint: 'github.com/milandoes', icon: 'fab fa-github', action: () => window.open('https://github.com/milandoes', '_blank', 'noopener,noreferrer') },
    { label: 'Open LinkedIn Profile', hint: 'in/milanpaudel7', icon: 'fab fa-linkedin', action: () => window.open('https://www.linkedin.com/in/milanpaudel7/', '_blank', 'noopener,noreferrer') }
  ];

  let filteredCommands = [...commands];
  let selectedIdx = 0;
  let lastFocusedEl = null;

  function jumpTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }

  function renderCommands() {
    if (!cmdList) return;
    cmdList.replaceChildren();
    filteredCommands.forEach((cmd, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === selectedIdx ? ' selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === selectedIdx));

      const left = document.createElement('span');
      left.className = 'cmd-item-left';
      const icon = document.createElement('i');
      icon.className = cmd.icon;
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = cmd.label;
      left.append(icon, label);

      const hint = document.createElement('span');
      hint.className = 'cmd-item-hint';
      hint.textContent = cmd.hint;

      btn.append(left, hint);
      btn.addEventListener('click', () => {
        closePalette();
        cmd.action();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openPalette() {
    if (!cmdModal || !cmdInput) return;
    lastFocusedEl = document.activeElement;
    cmdModal.hidden = false;
    cmdInput.value = '';
    filteredCommands = [...commands];
    selectedIdx = 0;
    renderCommands();
    cmdInput.focus();
  }

  function closePalette() {
    if (!cmdModal || cmdModal.hidden) return;
    cmdModal.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  if (cmdModal) {
    cmdModal.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const focusables = [cmdInput, ...cmdList.querySelectorAll('button')].filter(Boolean);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);
  if (cmdBackdrop) cmdBackdrop.addEventListener('click', closePalette);

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCommands = commands.filter(c =>
        c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      selectedIdx = 0;
      renderCommands();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIdx = (selectedIdx + 1) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIdx = (selectedIdx - 1 + filteredCommands.length) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === 'Enter' && filteredCommands[selectedIdx]) {
        e.preventDefault();
        const chosen = filteredCommands[selectedIdx];
        closePalette();
        chosen.action();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) openPalette();
      else closePalette();
    } else if (e.key === 'Escape') {
      closePalette();
      setMenuOpen(false);
    }
  });

  // --- Interactive 3D ESP32 IoT Topology Canvas (HiDPI & Visibility-Aware) ---
  const topoCanvas = document.getElementById('iot-topology-canvas');
  if (topoCanvas) {
    const ctx = topoCanvas.getContext('2d');
    const logicalW = 460;
    const logicalH = 320;

    function configureCanvasScale() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      topoCanvas.width = logicalW * dpr;
      topoCanvas.height = logicalH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    configureCanvasScale();

    const nodes = [
      { id: 'Mobile Bot', x: -120, y: 45, z: -70, type: 'mobile' },
      { id: 'ESP32 Relay 1', x: -75, y: -35, z: 45, type: 'relay' },
      { id: 'ESP32 Relay 2', x: 5, y: 55, z: 75, type: 'relay' },
      { id: 'ESP32 Relay 3', x: 85, y: -25, z: 30, type: 'relay' },
      { id: 'Collector', x: 130, y: 15, z: -65, type: 'collector' }
    ];

    const links = [
      { from: 0, to: 1, kind: 'in' },
      { from: 0, to: 2, kind: 'in' },
      { from: 1, to: 3, kind: 'out' },
      { from: 2, to: 3, kind: 'out' },
      { from: 3, to: 4, kind: 'out' },
      { from: 1, to: 4, kind: 'out' }
    ];

    const particles = links.map((_, i) => ({
      linkIdx: i,
      t: (i * 0.19) % 1,
      speed: 0.0065 + (i % 3) * 0.0015
    }));

    let yaw = 0.45;
    let pitch = 0.25;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let botPhase = 0;
    let canvasInView = true;
    let rafId = null;

    topoCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      topoCanvas.setPointerCapture(e.pointerId);
    });

    topoCanvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.008;
      pitch = Math.max(-0.9, Math.min(0.9, pitch + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
      if (reducedMotion || !rafId) drawFrame();
    });

    topoCanvas.addEventListener('pointerup', () => { dragging = false; });
    topoCanvas.addEventListener('pointercancel', () => { dragging = false; });

    function project(x, y, z) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;

      const fov = 420;
      const scale = fov / (fov + z2 + 120);
      return {
        sx: logicalW / 2 + x1 * scale,
        sy: logicalH / 2 + y2 * scale,
        scale,
        depth: z2
      };
    }

    function drawFrame() {
      const isDark = root.getAttribute('data-theme') !== 'light';
      ctx.clearRect(0, 0, logicalW, logicalH);

      if (!dragging && !reducedMotion) {
        yaw += 0.0025;
        botPhase += 0.02;
        nodes[0].y = 40 + Math.sin(botPhase) * 18;
        nodes[0].z = -65 + Math.cos(botPhase * 0.8) * 18;
      }

      const projected = nodes.map(n => ({ ...n, p: project(n.x, n.y, n.z) }));

      links.forEach(link => {
        const a = projected[link.from].p;
        const b = projected[link.to].p;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(15, 23, 42, 0.2)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      particles.forEach(pt => {
        if (!reducedMotion) pt.t = (pt.t + pt.speed) % 1;
        const link = links[pt.linkIdx];
        const a = projected[link.from].p;
        const b = projected[link.to].p;
        const px = a.sx + (b.sx - a.sx) * pt.t;
        const py = a.sy + (b.sy - a.sy) * pt.t;

        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = link.kind === 'in' ? '#F87171' : (isDark ? '#34D399' : '#059669');
        ctx.fill();
      });

      projected.sort((a, b) => b.p.depth - a.p.depth).forEach(n => {
        const radius = n.type === 'collector' ? 8 * n.p.scale : 6.5 * n.p.scale;
        ctx.beginPath();
        ctx.arc(n.p.sx, n.p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = n.type === 'mobile'
          ? '#F87171'
          : n.type === 'collector'
            ? '#38BDF8'
            : (isDark ? '#34D399' : '#059669');
        ctx.fill();

        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.fillText(n.id, n.p.sx + radius + 6, n.p.sy + 4);
      });
    }

    function tick() {
      rafId = null;
      if (!canvasInView || document.hidden || reducedMotion) return;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      if (canvasInView && !document.hidden && !reducedMotion) {
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        canvasInView = entries[0].isIntersecting;
        syncAnimation();
      }, { threshold: 0.05 }).observe(topoCanvas);
    }

    document.addEventListener('visibilitychange', syncAnimation);
    onThemeChange = drawFrame;
    drawFrame();
    syncAnimation();
  }
});
