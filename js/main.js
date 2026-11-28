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

  // --- Theme Toggle ---
  const themeToggle = document.getElementById('theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
    if (themeToggle) {
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B0F17' : '#F8FAFC');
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

  // --- Scroll Progress, Header, Active Nav ---
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (header) header.classList.toggle('scrolled', scrollY > 24);
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 420);

    const marker = scrollY + 140;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (marker >= top && marker < bottom) {
        const id = sec.getAttribute('id');
        navItems.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();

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

    [name, email, message].forEach(el => el.classList.remove('error'));
    [nameErr, emailErr, msgErr].forEach(el => { el.textContent = ''; });

    let valid = true;
    if (name.value.trim().length < 2) {
      name.classList.add('error');
      nameErr.textContent = 'Please enter your name.';
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      email.classList.add('error');
      emailErr.textContent = 'Please enter a valid email address.';
      valid = false;
    }

    if (message.value.trim().length < 10) {
      message.classList.add('error');
      msgErr.textContent = 'Please enter a message (at least 10 characters).';
      valid = false;
    }

    return valid
      ? {
          name: name.value.trim(),
          email: email.value.trim(),
          subject: subject.value.trim() || 'Portfolio Inquiry',
          message: message.value.trim()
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

  function jumpTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    filteredCommands.forEach((cmd, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === selectedIdx ? ' selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === selectedIdx));
      btn.innerHTML = `
        <span class="cmd-item-left"><i class="${cmd.icon}" aria-hidden="true"></i><span>${cmd.label}</span></span>
        <span class="cmd-item-hint">${cmd.hint}</span>
      `;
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
    cmdModal.hidden = false;
    cmdInput.value = '';
    filteredCommands = [...commands];
    selectedIdx = 0;
    renderCommands();
    cmdInput.focus();
  }

  function closePalette() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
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

  // --- Interactive 3D ESP32 IoT Topology Canvas ---
  const topoCanvas = document.getElementById('iot-topology-canvas');
  if (topoCanvas) {
    const ctx = topoCanvas.getContext('2d');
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

    const particles = links.map((link, i) => ({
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
    });

    topoCanvas.addEventListener('pointerup', () => { dragging = false; });
    topoCanvas.addEventListener('pointercancel', () => { dragging = false; });

    function project(x, y, z, w, h) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;

      const fov = 420;
      const scale = fov / (fov + z2 + 120);
      return {
        sx: w / 2 + x1 * scale,
        sy: h / 2 + y2 * scale,
        scale,
        depth: z2
      };
    }

    function drawTopology() {
      const w = topoCanvas.width;
      const h = topoCanvas.height;
      const isDark = root.getAttribute('data-theme') !== 'light';

      ctx.clearRect(0, 0, w, h);

      if (!dragging && !reducedMotion) {
        yaw += 0.0025;
        botPhase += 0.02;
        nodes[0].y = 40 + Math.sin(botPhase) * 18;
        nodes[0].z = -65 + Math.cos(botPhase * 0.8) * 18;
      }

      const projected = nodes.map((n, idx) => ({
        ...n,
        idx,
        p: project(n.x, n.y, n.z, w, h)
      }));

      // Links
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

      // Signal particles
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

      // Depth-sorted nodes
      projected.sort((a, b) => b.p.depth - a.p.depth).forEach(n => {
        const radius = n.type === 'collector' ? 8 * n.p.scale : 6.5 * n.p.scale;
        ctx.beginPath();
        ctx.arc(n.p.sx, n.p.sy, radius, 0, Math.PI * 2);

        if (n.type === 'mobile') ctx.fillStyle = '#F87171';
        else if (n.type === 'collector') ctx.fillStyle = '#38BDF8';
        else ctx.fillStyle = isDark ? '#34D399' : '#059669';

        ctx.fill();

        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.fillText(n.id, n.p.sx + radius + 6, n.p.sy + 4);
      });

      requestAnimationFrame(drawTopology);
    }

    drawTopology();
  }
});
