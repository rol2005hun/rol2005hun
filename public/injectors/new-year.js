(function () {
  const now = new Date();
  const params = new URLSearchParams(window.location.search);
  const forceTest = params.get('newyear') === '1';

  const month = now.getMonth();
  const day = now.getDate();
  const isNewYearWindow = (month === 11 && day === 31) || (month === 0 && day <= 7);
  if (!forceTest && !isNewYearWindow) return;
  if (
    !forceTest &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  // On Dec 31 celebrate the incoming year; on Jan 1-7 celebrate the current year
  const displayYear = month === 11 ? now.getFullYear() + 1 : now.getFullYear();

  const STORAGE_KEY = 'new_year_played';
  if (!forceTest) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const expiresAt = Number(raw);
        if (Number.isFinite(expiresAt) && now.getTime() < expiresAt) return;
        localStorage.removeItem(STORAGE_KEY);
      }
      const expireYear = month === 11 ? now.getFullYear() + 1 : now.getFullYear();
      const expiresAt = new Date(expireYear, 0, 8, 0, 0, 0, 0).getTime();
      localStorage.setItem(STORAGE_KEY, String(expiresAt));
    } catch {
      void 0;
    }
  }

  const TRANSLATIONS = {
    hu: { eyebrow: '', lines: ['Boldog', 'Új Évet'], desktopText: 'Boldog Új Évet', sub: 'kívánok!' },
    en: { eyebrow: 'Wishing you a', lines: ['Happy', 'New Year'], desktopText: 'Happy New Year', sub: '' },
    de: { eyebrow: 'Ich wünsche dir ein', lines: ['Frohes', 'Neues Jahr'], desktopText: 'Frohes Neues Jahr', sub: '' },
    fr: { eyebrow: 'Je vous souhaite une', lines: ['Bonne', 'Année'], desktopText: 'Bonne Année', sub: '' },
    es: { eyebrow: 'Te deseo un', lines: ['Feliz', 'Año Nuevo'], desktopText: 'Feliz Año Nuevo', sub: '' },
    it: { eyebrow: 'Ti auguro un', lines: ['Felice', 'Anno Nuovo'], desktopText: 'Felice Anno Nuovo', sub: '' },
    ro: { eyebrow: 'Îți urez un', lines: ['An Nou', 'Fericit'], desktopText: 'An Nou Fericit', sub: '' },
    sk: { eyebrow: 'Prajem ti', lines: ['Šťastný', 'Nový Rok'], desktopText: 'Šťastný Nový Rok', sub: '' },
    cs: { eyebrow: 'Přeji ti', lines: ['Šťastný', 'Nový Rok'], desktopText: 'Šťastný Nový Rok', sub: '' },
    pl: { eyebrow: 'Życzę ci', lines: ['Szczęśliwego', 'Nowego Roku'], desktopText: 'Szczęśliwego Nowego Roku', sub: '' },
    hr: { eyebrow: 'Želim ti', lines: ['Sretna', 'Nova Godina'], desktopText: 'Sretna Nova Godina', sub: '' },
    sr: { eyebrow: 'Želim ti', lines: ['Srećna', 'Nova Godina'], desktopText: 'Srećna Nova Godina', sub: '' },
    nl: { eyebrow: 'Ik wens je een', lines: ['Gelukkig', 'Nieuwjaar'], desktopText: 'Gelukkig Nieuwjaar', sub: '' },
    pt: { eyebrow: 'Desejo-te um', lines: ['Feliz', 'Ano Novo'], desktopText: 'Feliz Ano Novo', sub: '' },
    uk: { eyebrow: 'Бажаю тобі', lines: ['Щасливого', 'Нового Року'], desktopText: 'Щасливого Нового Року', sub: '' }
  };

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') return '';
    return raw.trim().toLowerCase().split(/[-_]/)[0];
  }

  function detectLocale() {
    const queryLang = normalizeLang(params.get('lang'));
    if (queryLang && TRANSLATIONS[queryLang]) return queryLang;

    const htmlLang = normalizeLang(document.documentElement.lang);
    if (htmlLang && TRANSLATIONS[htmlLang]) return htmlLang;

    const browserLangs = Array.isArray(navigator.languages)
      ? navigator.languages
      : [navigator.language];

    for (let i = 0; i < browserLangs.length; i++) {
      const code = normalizeLang(browserLangs[i]);
      if (code && TRANSLATIONS[code]) return code;
    }

    return 'hu';
  }

  const locale = detectLocale();
  const copy = TRANSLATIONS[locale] || TRANSLATIONS.hu;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '2147483646';
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 0.7s ease';

  const overlayBg = document.createElement('div');
  overlayBg.setAttribute('aria-hidden', 'true');
  overlayBg.setAttribute('role', 'presentation');
  overlayBg.style.position = 'fixed';
  overlayBg.style.inset = '0';
  overlayBg.style.background = '#090e1c';
  overlayBg.style.pointerEvents = 'auto';
  overlayBg.style.touchAction = 'none';
  overlayBg.style.userSelect = 'none';
  overlayBg.style.zIndex = '2147483645';
  overlayBg.style.opacity = '0';
  overlayBg.style.transition = 'opacity 0.7s ease';

  // Lock page scrolling & hide scrollbars while the fullscreen animation plays
  const prevHtmlOverflow = document.documentElement.style.overflow;
  const prevBodyOverflow = document.body.style.overflow;
  const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overscrollBehavior = 'none';
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }

  function blockScroll(e) {
    e.preventDefault();
  }
  overlayBg.addEventListener('wheel', blockScroll, { passive: false });
  overlayBg.addEventListener('touchmove', blockScroll, { passive: false });

  document.body.appendChild(overlayBg);
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < 720;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.scale(dpr, dpr);

  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;
  const easeOutBack = (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const floorY = height * (isMobile ? 0.77 : 0.8);
  const treeX = width * 0.5;
  const treeBaseY = floorY + (isMobile ? 4 : 6);
  const treeHeight = Math.min(height * (isMobile ? 0.34 : 0.44), isMobile ? 250 : 340);
  const treeHalfW = treeHeight * 0.42;
  const scaleUnit = Math.min(Math.max(treeHeight / 310, 0.65), 1.15);

  const palette = ['#ffd86b', '#fff6dc', '#ffe49e', '#8ce9ff', '#ff99c8', '#ffffff'];
  const ornamentColors = ['#ff5e62', '#ffd86b', '#56ccf2', '#ff9f43', '#f8a5c2', '#7bed9f'];

  // Shared scene particle seeds
  const outdoorStars = [];
  for (let i = 0; i < (isMobile ? 65 : 120); i++) {
    outdoorStars.push({
      x: Math.random() * width,
      y: Math.random() * floorY * 0.72,
      r: 0.7 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.002 + Math.random() * 0.004,
      bright: Math.random() < 0.22
    });
  }

  const windowSnow = [];
  for (let i = 0; i < 40; i++) {
    windowSnow.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.7,
      vy: 0.08 + Math.random() * 0.14,
      drift: Math.random() * Math.PI * 2
    });
  }

  const outdoorSnow = [];
  for (let i = 0; i < (isMobile ? 42 : 80); i++) {
    const depth = Math.random();
    outdoorSnow.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + depth * 2.1,
      vy: 0.4 + depth * 1.1,
      vx: (Math.random() - 0.5) * 0.35,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.24 + depth * 0.45
    });
  }

  // Dreamy out-of-focus foreground golden/snow bokeh orbs
  const bokehOrbs = [];
  for (let i = 0; i < (isMobile ? 10 : 18); i++) {
    bokehOrbs.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (10 + Math.random() * 18) * scaleUnit,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0004 + Math.random() * 0.0007,
      color: i % 3 === 0 ? '#ffe599' : i % 3 === 1 ? '#8ce9ff' : '#ffb3d9'
    });
  }

  // Celebratory drifting golden & pastel confetti after the midnight finale
  const confetti = [];
  const confettiColors = ['#ffd86b', '#ff6b8b', '#6ce5ff', '#7bed9f', '#fff3b0', '#c792ea'];
  for (let i = 0; i < (isMobile ? 35 : 65); i++) {
    confetti.push({
      x: Math.random() * width,
      y: -Math.random() * height * 0.8,
      w: (3.5 + Math.random() * 4.5) * scaleUnit,
      h: (2 + Math.random() * 2.5) * scaleUnit,
      vy: 0.65 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.55,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      sway: Math.random() * Math.PI * 2,
      color: confettiColors[i % confettiColors.length]
    });
  }

  const dustMotes = [];
  for (let i = 0; i < (isMobile ? 16 : 30); i++) {
    dustMotes.push({
      x: Math.random() * width,
      y: Math.random() * floorY,
      r: 0.9 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0005 + Math.random() * 0.0009
    });
  }

  const outdoorPines = [];
  const pineCount = isMobile ? 10 : 18;
  for (let i = 0; i < pineCount; i++) {
    const fx = i / (pineCount - 1);
    const px = fx * width + (Math.random() - 0.5) * 24;
    if (px > width * (isMobile ? 0.52 : 0.62)) continue;
    const h = 48 + Math.random() * 54;
    outdoorPines.push({
      x: px,
      y: floorY - 6 + Math.sin(fx * Math.PI * 2) * 8,
      h,
      w: h * 0.44
    });
  }

  const ornaments = [];
  const ornamentSeeds = [
    [0.14, -0.58], [0.18, 0.44], [0.22, -0.12], [0.28, 0.6],
    [0.32, -0.46], [0.36, 0.16], [0.42, -0.62], [0.45, 0.46],
    [0.5, -0.22], [0.54, 0.3], [0.58, -0.48], [0.64, 0.12],
    [0.68, -0.25], [0.74, 0.3], [0.78, -0.14], [0.84, 0.08]
  ];
  for (let i = 0; i < ornamentSeeds.length; i++) {
    const t = ornamentSeeds[i][0];
    const xFrac = ornamentSeeds[i][1];
    ornaments.push({
      x: treeX + xFrac * (1 - t * 0.92) * treeHalfW,
      y: treeBaseY - t * treeHeight,
      r: (4.8 + (i % 3) * 1.1) * scaleUnit,
      color: ornamentColors[i % ornamentColors.length]
    });
  }

  const lights = [];
  const lightCount = isMobile ? 30 : 46;
  for (let i = 0; i < lightCount; i++) {
    const t = 0.08 + (i / (lightCount - 1)) * 0.8;
    const radius = (1 - t) * treeHalfW * 0.92;
    const angle = t * Math.PI * 10;
    lights.push({
      x: treeX + Math.cos(angle) * radius,
      y: treeBaseY - t * treeHeight,
      depth: Math.sin(angle),
      color: ['#ffe89e', '#ff9b7a', '#fff6dc', '#9ee8ff'][i % 4],
      phase: Math.random() * Math.PI * 2
    });
  }

  const gifts = [
    { offsetX: -104 * scaleUnit, w: 44 * scaleUnit, h: 34 * scaleUnit, boxColor: '#c0392b', ribbonColor: '#ffd86b' },
    { offsetX: -46 * scaleUnit, w: 36 * scaleUnit, h: 28 * scaleUnit, boxColor: '#1f7a63', ribbonColor: '#fff2cc' },
    { offsetX: 44 * scaleUnit, w: 38 * scaleUnit, h: 30 * scaleUnit, boxColor: '#b5446e', ribbonColor: '#ffe8a3' },
    { offsetX: 102 * scaleUnit, w: 40 * scaleUnit, h: 32 * scaleUnit, boxColor: '#2c5d8f', ribbonColor: '#ffd86b' }
  ];

  // Choreographed multi-layered fireworks schedule for Scene 2
  const FIREWORK_COLORS = [
    ['#ffd86b', '#fff5cc', '#ffae52'],
    ['#ff6b8b', '#ffd6e0', '#ffb86c'],
    ['#6ce5ff', '#d4f8ff', '#a29bfe'],
    ['#7bed9f', '#fff3b0', '#70a1ff'],
    ['#ff9ff3', '#feca57', '#ffffff'],
    ['#ffd86b', '#ff6b6b', '#48dbfb']
  ];

  const fireworkSpecs = [
    { launchAt: 8550, burstAt: 9450, tx: 0.28, ty: 0.26, r: 112, cIdx: 0, style: 'peony' },
    { launchAt: 9050, burstAt: 9950, tx: 0.72, ty: 0.24, r: 120, cIdx: 2, style: 'willow' },
    { launchAt: 9750, burstAt: 10650, tx: 0.5, ty: 0.19, r: 142, cIdx: 1, style: 'double' },
    { launchAt: 10500, burstAt: 11400, tx: 0.21, ty: 0.33, r: 104, cIdx: 3, style: 'peony' },
    { launchAt: 10950, burstAt: 11850, tx: 0.8, ty: 0.3, r: 108, cIdx: 4, style: 'willow' },
    { launchAt: 11650, burstAt: 12550, tx: 0.38, ty: 0.21, r: 132, cIdx: 5, style: 'double' },
    { launchAt: 12100, burstAt: 13000, tx: 0.64, ty: 0.24, r: 128, cIdx: 0, style: 'willow' },
    // Grand midnight finale volley
    { launchAt: 13000, burstAt: 13900, tx: 0.22, ty: 0.23, r: 128, cIdx: 1, style: 'double' },
    { launchAt: 13150, burstAt: 14050, tx: 0.5, ty: 0.16, r: 165, cIdx: 0, style: 'willow' },
    { launchAt: 13300, burstAt: 14200, tx: 0.78, ty: 0.23, r: 128, cIdx: 2, style: 'double' },
    { launchAt: 14500, burstAt: 15400, tx: 0.35, ty: 0.28, r: 122, cIdx: 4, style: 'peony' },
    { launchAt: 14750, burstAt: 15650, tx: 0.66, ty: 0.27, r: 126, cIdx: 3, style: 'willow' },
    // Soft celebratory bursts while the greeting text shines
    { launchAt: 16800, burstAt: 17700, tx: 0.17, ty: 0.25, r: 102, cIdx: 0, style: 'willow' },
    { launchAt: 18400, burstAt: 19300, tx: 0.84, ty: 0.24, r: 102, cIdx: 2, style: 'peony' },
    { launchAt: 20100, burstAt: 21000, tx: 0.21, ty: 0.2, r: 98, cIdx: 1, style: 'double' },
    { launchAt: 21300, burstAt: 22200, tx: 0.79, ty: 0.21, r: 98, cIdx: 5, style: 'willow' }
  ];

  const fireworks = fireworkSpecs.map((spec) => {
    const colors = FIREWORK_COLORS[spec.cIdx % FIREWORK_COLORS.length];
    const count = isMobile ? 34 : 52;
    const sparks = [];
    for (let i = 0; i < count; i++) {
      const ring =
        spec.style === 'double'
          ? i % 2 === 0
            ? 1
            : 0.55
          : i % 3 === 0
            ? 0.68
            : 1;
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      const spd = (0.62 + Math.random() * 0.45) * spec.r * ring * (isMobile ? 0.78 : 1);
      sparks.push({
        dx: Math.cos(a) * spd,
        dy: Math.sin(a) * spd,
        size: 1.5 + Math.random() * 2.2,
        color: colors[i % colors.length],
        isStar: i % 4 === 0,
        twinklePhase: Math.random() * Math.PI * 2,
        gravity: spec.style === 'willow' ? 88 : 54
      });
    }
    return {
      ...spec,
      sx: spec.tx * width + (Math.random() - 0.5) * 65,
      bx: spec.tx * width,
      by: spec.ty * height,
      trailColor: colors[0],
      sparks
    };
  });

  // Offscreen greeting text particle sampling
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d');
  if (!offCtx) return;
  offscreen.width = width;
  offscreen.height = height;

  const maxDesktopFont = Math.min(width * 0.068, 92);
  const scaledDesktopFont = Math.max(
    42,
    Math.min(maxDesktopFont, (width * 0.82) / (copy.desktopText.length * 0.58))
  );
  const fontSize = isMobile
    ? Math.max(36, Math.min(width * 0.118, 64))
    : scaledDesktopFont;
  const textCenterY = isMobile ? height * 0.3 : height * 0.28;

  offCtx.fillStyle = '#ffffff';
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.font = `800 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;

  function drawGreetingText(targetCtx) {
    if (isMobile) {
      targetCtx.fillText(copy.lines[0], width / 2, textCenterY - fontSize * 0.56);
      targetCtx.fillText(copy.lines[1], width / 2, textCenterY + fontSize * 0.56);
    } else {
      targetCtx.fillText(copy.desktopText, width / 2, textCenterY);
    }
  }

  drawGreetingText(offCtx);
  const imageData = offCtx.getImageData(0, 0, width, height).data;
  const step = isMobile ? 4 : 5;
  const textParticles = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = imageData[(y * width + x) * 4 + 3];
      if (alpha > 128) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.max(width, height) * (0.28 + Math.random() * 0.45);
        textParticles.push({
          tx: x,
          ty: y,
          sx: treeX + Math.cos(angle) * dist * 0.7,
          sy: textCenterY + Math.sin(angle) * dist * 0.45,
          ex: x + (Math.random() - 0.5) * 240,
          ey: y - (70 + Math.random() * 200),
          size: 0.95 + Math.random() * 1.45,
          color: palette[Math.floor(Math.random() * palette.length)],
          phase: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.25,
          isStar: Math.random() < 0.22
        });
      }
    }
  }

  // Drawing primitives
  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawStar(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.4);
    ctx.quadraticCurveTo(r * 0.26, -r * 0.26, r * 2.4, 0);
    ctx.quadraticCurveTo(r * 0.26, r * 0.26, 0, r * 2.4);
    ctx.quadraticCurveTo(-r * 0.26, r * 0.26, -r * 2.4, 0);
    ctx.quadraticCurveTo(-r * 0.26, -r * 0.26, 0, -r * 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSparkler(x, y, timeMs, masterAlpha) {
    ctx.save();
    ctx.globalAlpha = masterAlpha;
    const pulse = 0.78 + 0.22 * Math.sin(timeMs * 0.042);
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 20 * scaleUnit * pulse);
    glow.addColorStop(0, 'rgba(255, 250, 212, 0.96)');
    glow.addColorStop(0.42, 'rgba(255, 210, 102, 0.48)');
    glow.addColorStop(1, 'rgba(255, 208, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 20 * scaleUnit * pulse, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 7; i++) {
      const a = timeMs * 0.02 + (Math.PI * 2 * i) / 7;
      const len = (5 + ((i * 7 + Math.floor(timeMs * 0.055)) % 8)) * scaleUnit;
      ctx.strokeStyle = i % 2 === 0 ? '#fff6c2' : '#ffd86b';
      ctx.lineWidth = 1.25 * scaleUnit;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChampagneGlass(x, y, timeMs, masterAlpha) {
    ctx.save();
    ctx.globalAlpha = masterAlpha;
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
    ctx.lineWidth = 1.3 * scaleUnit;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -6 * scaleUnit);
    ctx.moveTo(-3 * scaleUnit, 0);
    ctx.lineTo(3 * scaleUnit, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 230, 140, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-3.4 * scaleUnit, -13 * scaleUnit);
    ctx.lineTo(3.4 * scaleUnit, -13 * scaleUnit);
    ctx.lineTo(2.1 * scaleUnit, -6 * scaleUnit);
    ctx.lineTo(-2.1 * scaleUnit, -6 * scaleUnit);
    ctx.closePath();
    ctx.fill();
    // Rising tiny champagne bubble
    const bt = (timeMs * 0.002 + x) % 1;
    ctx.fillStyle = '#fff9de';
    ctx.beginPath();
    ctx.arc(Math.sin(bt * 6) * 1.2 * scaleUnit, -7 * scaleUnit - bt * 7 * scaleUnit, 1.1 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawArm(sx, sy, angle, len, sweater, skin, bendDir, mittenColor) {
    const ex = sx + Math.sin(angle) * len * 0.56;
    const ey = sy + Math.cos(angle) * len * 0.56;
    const handAngle = angle + bendDir * 0.35;
    const hx = ex + Math.sin(handAngle) * len * 0.48;
    const hy = ey + Math.cos(handAngle) * len * 0.48;

    ctx.strokeStyle = sweater;
    ctx.lineWidth = Math.max(4, len * 0.2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.fillStyle = mittenColor || skin;
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(2.6, len * (mittenColor ? 0.165 : 0.14)), 0, Math.PI * 2);
    ctx.fill();
    return { hx, hy };
  }

  function drawPerson(opts, masterAlpha, timeMs) {
    const {
      x,
      y,
      h,
      sweater,
      pants,
      hair,
      skin,
      style,
      armLeftAngle,
      armRightAngle,
      walkPhase = 0,
      facing,
      breath,
      scarfColor,
      excited,
      propLeft,
      propRight
    } = opts;
    const headR = h * 0.165;
    const torsoH = h * 0.4;
    const torsoW = h * 0.3;
    const legH = h * 0.31;

    ctx.save();
    ctx.globalAlpha = masterAlpha;
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 4, torsoW * 0.78, 5.5 * scaleUnit, 0, 0, Math.PI * 2);
    ctx.fill();

    const swing = walkPhase ? Math.sin(walkPhase) * 6.5 * scaleUnit : 0;
    const footLX = -torsoW * 0.24 + swing;
    const footRX = torsoW * 0.24 - swing;

    ctx.strokeStyle = pants;
    ctx.lineWidth = Math.max(4.2, torsoW * 0.25);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.2, -legH);
    ctx.lineTo(footLX, -3);
    ctx.moveTo(torsoW * 0.2, -legH);
    ctx.lineTo(footRX, -3);
    ctx.stroke();

    // Cute winter boots
    ctx.fillStyle = '#2d1c16';
    ctx.beginPath();
    ctx.ellipse(footLX + facing * 1.8 * scaleUnit, -1.5, Math.max(3.4, torsoW * 0.2), Math.max(2.2, torsoW * 0.12), 0, 0, Math.PI * 2);
    ctx.ellipse(footRX + facing * 1.8 * scaleUnit, -1.5, Math.max(3.4, torsoW * 0.2), Math.max(2.2, torsoW * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyTop = -legH - torsoH + breath;
    ctx.fillStyle = sweater;
    roundedRect(-torsoW / 2, bodyTop, torsoW, torsoH + 4, torsoW * 0.34);
    ctx.fill();

    if (style === 'girl') {
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.45, bodyTop + torsoH * 0.65);
      ctx.lineTo(torsoW * 0.45, bodyTop + torsoH * 0.65);
      ctx.lineTo(torsoW * 0.72, bodyTop + torsoH + 8);
      ctx.lineTo(-torsoW * 0.72, bodyTop + torsoH + 8);
      ctx.closePath();
      ctx.fill();
    }

    // Knitted sweater stripe + zigzag pattern
    ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';
    ctx.fillRect(-torsoW * 0.38, bodyTop + torsoH * 0.24, torsoW * 0.76, torsoH * 0.15);
    ctx.strokeStyle = 'rgba(180, 48, 48, 0.45)';
    ctx.lineWidth = Math.max(1, torsoW * 0.045);
    ctx.beginPath();
    const zigY = bodyTop + torsoH * 0.315;
    for (let z = 0; z <= 4; z++) {
      const zx = -torsoW * 0.32 + (z / 4) * torsoW * 0.64;
      const zy = zigY + (z % 2 === 0 ? -torsoH * 0.04 : torsoH * 0.04);
      if (z === 0) ctx.moveTo(zx, zy);
      else ctx.lineTo(zx, zy);
    }
    ctx.stroke();

    const armLen = h * 0.27;
    const mitten = scarfColor ? '#fff2dc' : null;
    const leftHand = drawArm(-torsoW * 0.42, bodyTop + torsoH * 0.18, armLeftAngle, armLen, sweater, skin, -0.25, mitten);
    const rightHand = drawArm(torsoW * 0.42, bodyTop + torsoH * 0.18, armRightAngle, armLen, sweater, skin, 0.25, mitten);

    // Fluttering winter scarf when outdoors
    if (scarfColor) {
      const flutter = Math.sin(timeMs * 0.008 + x * 0.05) * 3.5 * scaleUnit;
      ctx.fillStyle = scarfColor;
      roundedRect(-torsoW * 0.44, bodyTop - 2 * scaleUnit, torsoW * 0.88, torsoH * 0.16, 3 * scaleUnit);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-facing * torsoW * 0.18, bodyTop + torsoH * 0.08);
      ctx.quadraticCurveTo(
        -facing * (torsoW * 0.42 + flutter),
        bodyTop + torsoH * 0.34,
        -facing * (torsoW * 0.36 + flutter * 1.4),
        bodyTop + torsoH * 0.54
      );
      ctx.lineTo(-facing * (torsoW * 0.14 + flutter * 1.1), bodyTop + torsoH * 0.52);
      ctx.closePath();
      ctx.fill();
    }

    const headY = bodyTop - headR * 0.86;
    if (style === 'mom') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.ellipse(-headR * 0.82, headY + headR * 0.38, headR * 0.45, headR * 0.95, 0.12, 0, Math.PI * 2);
      ctx.ellipse(headR * 0.82, headY + headR * 0.38, headR * 0.45, headR * 0.95, -0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    if (style === 'girl') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(-headR * 1.05, headY - headR * 0.15, headR * 0.44, 0, Math.PI * 2);
      ctx.arc(headR * 1.05, headY - headR * 0.15, headR * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd86b';
      ctx.beginPath();
      ctx.arc(-headR * 0.82, headY - headR * 0.32, headR * 0.17, 0, Math.PI * 2);
      ctx.arc(headR * 0.82, headY - headR * 0.32, headR * 0.17, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, headY - headR * 0.15, headR * 1.03, Math.PI, Math.PI * 2);
    ctx.fill();

    // Festive New Year's party hats on the kids
    if (style === 'boy' || style === 'girl') {
      ctx.fillStyle = style === 'boy' ? '#ffd86b' : '#ff85a2';
      ctx.beginPath();
      ctx.moveTo(-headR * 0.82, headY - headR * 0.4);
      ctx.lineTo(0, headY - headR * 2.0);
      ctx.lineTo(headR * 0.82, headY - headR * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = style === 'boy' ? '#ff6b8b' : '#ffd86b';
      ctx.beginPath();
      ctx.arc(0, headY - headR * 2.0, headR * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive eyes with periodic natural blinks & specular highlights
    const eyeOffset = facing * headR * 0.2;
    const blinkSeed = style === 'dad' ? 0 : style === 'mom' ? 1100 : style === 'boy' ? 2300 : 3400;
    const isBlinking = (timeMs + blinkSeed) % 4100 > 3960;

    if (isBlinking) {
      ctx.strokeStyle = '#2c2220';
      ctx.lineWidth = Math.max(1.2, headR * 0.1);
      ctx.beginPath();
      ctx.moveTo(eyeOffset - headR * 0.32, headY - headR * 0.04);
      ctx.lineTo(eyeOffset - headR * 0.12, headY - headR * 0.04);
      ctx.moveTo(eyeOffset + headR * 0.12, headY - headR * 0.04);
      ctx.lineTo(eyeOffset + headR * 0.32, headY - headR * 0.04);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2c2220';
      ctx.beginPath();
      ctx.arc(eyeOffset - headR * 0.22, headY - headR * 0.04, headR * 0.11, 0, Math.PI * 2);
      ctx.arc(eyeOffset + headR * 0.22, headY - headR * 0.04, headR * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(eyeOffset - headR * 0.25, headY - headR * 0.08, headR * 0.04, 0, Math.PI * 2);
      ctx.arc(eyeOffset + headR * 0.19, headY - headR * 0.08, headR * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 130, 130, 0.44)';
    ctx.beginPath();
    ctx.arc(eyeOffset - headR * 0.42, headY + headR * 0.22, headR * 0.16, 0, Math.PI * 2);
    ctx.arc(eyeOffset + headR * 0.42, headY + headR * 0.22, headR * 0.16, 0, Math.PI * 2);
    ctx.fill();

    if (excited) {
      ctx.fillStyle = '#7a332d';
      ctx.beginPath();
      ctx.arc(eyeOffset, headY + headR * 0.2, headR * 0.28, 0.05, Math.PI - 0.05);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#6b3830';
      ctx.lineWidth = Math.max(1.2, headR * 0.1);
      ctx.beginPath();
      ctx.arc(eyeOffset, headY + headR * 0.18, headR * 0.32, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Optional hand props (sparklers or champagne flutes)
    if (propRight === 'sparkler') {
      const tipX = rightHand.hx + 8 * scaleUnit;
      const tipY = rightHand.hy - 14 * scaleUnit;
      ctx.strokeStyle = '#d7dce5';
      ctx.lineWidth = 1.6 * scaleUnit;
      ctx.beginPath();
      ctx.moveTo(rightHand.hx, rightHand.hy);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      drawSparkler(tipX, tipY, timeMs, masterAlpha);
    } else if (propRight === 'champagne') {
      drawChampagneGlass(rightHand.hx + 2 * scaleUnit, rightHand.hy - 2 * scaleUnit, timeMs, masterAlpha);
    }

    if (propLeft === 'champagne') {
      drawChampagneGlass(leftHand.hx - 2 * scaleUnit, leftHand.hy - 2 * scaleUnit, timeMs, masterAlpha);
    }

    ctx.restore();
  }

  // Scene 1: Cozy room continuation matching every upgraded detail of merry-xmas.js
  function drawRoomContinuation(elapsed, timeMs, masterAlpha) {
    if (masterAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#181e33');
    wallGrad.addColorStop(0.55, '#2b2131');
    wallGrad.addColorStop(1, '#412d29');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, floorY);

    ctx.fillStyle = 'rgba(255, 224, 180, 0.025)';
    const stripeW = Math.max(26, width / 38);
    for (let sx = 0; sx < width; sx += stripeW * 2) {
      ctx.fillRect(sx, 0, stripeW, floorY);
    }

    // Overhead festive string light swag
    const swagCount = isMobile ? 12 : 22;
    const swagSag = isMobile ? 28 : 42;
    ctx.strokeStyle = 'rgba(255, 228, 168, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= swagCount; i++) {
      const fx = i / swagCount;
      const sx = fx * width;
      const sy = 12 + Math.sin(fx * Math.PI * (isMobile ? 2 : 3)) * swagSag * 0.55 + Math.sin(fx * Math.PI) * 14;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    const swagColors = ['#ffd86b', '#ff8b7b', '#fff5d6', '#98e4ff'];
    for (let i = 1; i < swagCount; i++) {
      const fx = i / swagCount;
      const sx = fx * width;
      const sy = 12 + Math.sin(fx * Math.PI * (isMobile ? 2 : 3)) * swagSag * 0.55 + Math.sin(fx * Math.PI) * 14;
      const tw = 0.55 + 0.45 * Math.sin(timeMs * 0.004 + i * 1.1);
      const bg = ctx.createRadialGradient(sx, sy + 4, 1, sx, sy + 4, 14 * scaleUnit);
      bg.addColorStop(0, swagColors[i % swagColors.length]);
      bg.addColorStop(1, 'rgba(255, 228, 150, 0)');
      ctx.globalAlpha = masterAlpha * tw * 0.72;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(sx, sy + 4, 14 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(sx, sy + 4, 2.2 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = masterAlpha;

    // Floor, planks & festive rug
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
    floorGrad.addColorStop(0, '#553626');
    floorGrad.addColorStop(1, '#24150e');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, width, height - floorY);
    ctx.strokeStyle = 'rgba(20, 10, 6, 0.28)';
    ctx.lineWidth = 1;
    const plankStep = Math.max(18, (height - floorY) / 5);
    for (let py = floorY + plankStep; py < height; py += plankStep) {
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }
    ctx.fillStyle = '#38231a';
    ctx.fillRect(0, floorY - 8 * scaleUnit, width, 10 * scaleUnit);

    ctx.fillStyle = '#7c2529';
    ctx.beginPath();
    ctx.ellipse(treeX, floorY + 14 * scaleUnit, 220 * scaleUnit, 30 * scaleUnit, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2.5 * scaleUnit;
    ctx.beginPath();
    ctx.ellipse(treeX, floorY + 14 * scaleUnit, 204 * scaleUnit, 24 * scaleUnit, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Frosted window with winter sky, drapes, moonlight beam & poinsettia
    const winW = isMobile ? width * 0.26 : Math.min(width * 0.16, 190);
    const winH = winW * 1.18;
    const winX = isMobile ? width * 0.05 : Math.max(36, width * 0.075);
    const winY = floorY - treeHeight * 0.94;
    ctx.save();
    roundedRect(winX + 4, winY + 4, winW - 8, winH - 8, 6);
    ctx.clip();
    const skyGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    skyGrad.addColorStop(0, '#09122b');
    skyGrad.addColorStop(1, '#1d345e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(winX, winY, winW, winH);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(winX + winW * 0.72, winY + winH * 0.24, winW * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d1936';
    ctx.beginPath();
    ctx.arc(winX + winW * 0.76, winY + winH * 0.22, winW * 0.088, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < windowSnow.length; i++) {
      const s = windowSnow[i];
      const sx = winX + ((s.x + Math.sin(timeMs * 0.001 + s.drift) * 0.03 + 1) % 1) * winW;
      const sy = winY + ((s.y + timeMs * 0.00018 * (0.6 + s.vy * 4)) % 1) * winH;
      ctx.globalAlpha = masterAlpha * 0.8;
      ctx.fillStyle = '#f2f7ff';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = masterAlpha;
    ctx.strokeStyle = '#5c3d2e';
    ctx.lineWidth = 7 * scaleUnit;
    roundedRect(winX, winY, winW, winH, 8);
    ctx.stroke();
    ctx.lineWidth = 4 * scaleUnit;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();
    ctx.fillStyle = '#6c4936';
    roundedRect(winX - 8, winY + winH - 2, winW + 16, 10 * scaleUnit, 3);
    ctx.fill();

    // Soft moonlight beam through window
    ctx.save();
    const beamGrad = ctx.createLinearGradient(winX + winW * 0.5, winY + winH * 0.4, winX + winW * 1.6, floorY + 24);
    beamGrad.addColorStop(0, 'rgba(186, 214, 255, 0.1)');
    beamGrad.addColorStop(1, 'rgba(186, 214, 255, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(winX + 4, winY + winH);
    ctx.lineTo(winX + winW - 4, winY + winH);
    ctx.lineTo(winX + winW * 1.95, floorY + 24);
    ctx.lineTo(winX + winW * 0.55, floorY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Warm burgundy drapes & rod
    ctx.fillStyle = '#6d1f2d';
    roundedRect(winX - 18 * scaleUnit, winY - 6 * scaleUnit, 20 * scaleUnit, winH + 14 * scaleUnit, 4 * scaleUnit);
    ctx.fill();
    roundedRect(winX + winW - 2 * scaleUnit, winY - 6 * scaleUnit, 20 * scaleUnit, winH + 14 * scaleUnit, 4 * scaleUnit);
    ctx.fill();
    ctx.strokeStyle = '#3f281b';
    ctx.lineWidth = 5 * scaleUnit;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(winX - 26 * scaleUnit, winY - 8 * scaleUnit);
    ctx.lineTo(winX + winW + 26 * scaleUnit, winY - 8 * scaleUnit);
    ctx.stroke();
    ctx.fillStyle = '#d4a359';
    ctx.fillRect(winX - 18 * scaleUnit, winY + winH * 0.56, 20 * scaleUnit, 4 * scaleUnit);
    ctx.fillRect(winX + winW - 2 * scaleUnit, winY + winH * 0.56, 20 * scaleUnit, 4 * scaleUnit);

    // Potted festive poinsettia
    const potX = isMobile ? winX + winW * 0.25 : winX + winW * 0.16;
    const potY = floorY + 2 * scaleUnit;
    ctx.fillStyle = '#8d2d2d';
    ctx.beginPath();
    ctx.moveTo(potX - 14 * scaleUnit, potY - 22 * scaleUnit);
    ctx.lineTo(potX + 14 * scaleUnit, potY - 22 * scaleUnit);
    ctx.lineTo(potX + 10 * scaleUnit, potY);
    ctx.lineTo(potX - 10 * scaleUnit, potY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d4a359';
    ctx.fillRect(potX - 15 * scaleUnit, potY - 24 * scaleUnit, 30 * scaleUnit, 4 * scaleUnit);
    ctx.fillStyle = '#1f5e3e';
    for (let l = -1; l <= 1; l++) {
      ctx.beginPath();
      ctx.ellipse(potX + l * 10 * scaleUnit, potY - 30 * scaleUnit, 11 * scaleUnit, 5 * scaleUnit, l * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c83232';
    for (let p = 0; p < 5; p++) {
      const a = (Math.PI * 2 * p) / 5 - 0.3;
      ctx.beginPath();
      ctx.ellipse(potX + Math.cos(a) * 6.5 * scaleUnit, potY - 34 * scaleUnit + Math.sin(a) * 4.5 * scaleUnit, 6 * scaleUnit, 3.2 * scaleUnit, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd86b';
    ctx.beginPath();
    ctx.arc(potX, potY - 34 * scaleUnit, 2.2 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();

    // Desktop cozy furniture, ticking midnight wall clock & fireplace
    if (!isMobile) {
      const fpW = Math.min(width * 0.18, 210);
      const fpH = fpW * 0.78;
      const fpX = Math.min(width - fpW - 36, width * 0.765);
      const fpY = floorY - fpH;

      // Framed winter painting between window and tree
      const artW = 68 * scaleUnit;
      const artH = 48 * scaleUnit;
      const artX = lerp(winX + winW + 24 * scaleUnit, treeX - treeHalfW - 24 * scaleUnit, 0.45) - artW / 2;
      if (artX > winX + winW + 12 * scaleUnit && artX + artW < treeX - treeHalfW * 0.8) {
        const artY = floorY - treeHeight * 0.84;
        ctx.fillStyle = '#4a2e1e';
        roundedRect(artX - 4 * scaleUnit, artY - 4 * scaleUnit, artW + 8 * scaleUnit, artH + 8 * scaleUnit, 3);
        ctx.fill();
        ctx.strokeStyle = '#d4a359';
        ctx.lineWidth = 1.6 * scaleUnit;
        ctx.strokeRect(artX - 1, artY - 1, artW + 2, artH + 2);
        const ag = ctx.createLinearGradient(artX, artY, artX, artY + artH);
        ag.addColorStop(0, '#13284a');
        ag.addColorStop(1, '#314f78');
        ctx.fillStyle = ag;
        ctx.fillRect(artX, artY, artW, artH);
        ctx.fillStyle = '#eef5ff';
        ctx.beginPath();
        ctx.moveTo(artX, artY + artH);
        ctx.quadraticCurveTo(artX + artW * 0.5, artY + artH * 0.62, artX + artW, artY + artH * 0.82);
        ctx.lineTo(artX + artW, artY + artH);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#183f2f';
        ctx.beginPath();
        ctx.moveTo(artX + artW * 0.34, artY + artH * 0.36);
        ctx.lineTo(artX + artW * 0.22, artY + artH * 0.82);
        ctx.lineTo(artX + artW * 0.46, artY + artH * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(artX + artW * 0.74, artY + artH * 0.28, 5 * scaleUnit, 0, Math.PI * 2);
        ctx.fill();
      }

      // Plush armchair & steaming cocoa side table
      const chairX = winX + winW * 0.82;
      const chairY = floorY;
      if (chairX + 65 * scaleUnit < treeX - treeHalfW * 0.85) {
        ctx.fillStyle = '#6f2431';
        roundedRect(chairX - 30 * scaleUnit, chairY - 62 * scaleUnit, 60 * scaleUnit, 42 * scaleUnit, 10 * scaleUnit);
        ctx.fill();
        ctx.fillStyle = '#8b2f3e';
        roundedRect(chairX - 34 * scaleUnit, chairY - 34 * scaleUnit, 68 * scaleUnit, 24 * scaleUnit, 8 * scaleUnit);
        ctx.fill();
        ctx.fillStyle = '#5c1d28';
        roundedRect(chairX - 38 * scaleUnit, chairY - 40 * scaleUnit, 12 * scaleUnit, 28 * scaleUnit, 5 * scaleUnit);
        ctx.fill();
        roundedRect(chairX + 26 * scaleUnit, chairY - 40 * scaleUnit, 12 * scaleUnit, 28 * scaleUnit, 5 * scaleUnit);
        ctx.fill();
        ctx.fillStyle = '#e7cf9c';
        roundedRect(chairX - 18 * scaleUnit, chairY - 46 * scaleUnit, 24 * scaleUnit, 16 * scaleUnit, 4 * scaleUnit);
        ctx.fill();

        const tblX = chairX + 56 * scaleUnit;
        ctx.fillStyle = '#4f3224';
        ctx.fillRect(tblX - 16 * scaleUnit, chairY - 28 * scaleUnit, 32 * scaleUnit, 4 * scaleUnit);
        ctx.fillRect(tblX - 3 * scaleUnit, chairY - 24 * scaleUnit, 6 * scaleUnit, 24 * scaleUnit);
        ctx.fillRect(tblX - 12 * scaleUnit, chairY - 3 * scaleUnit, 24 * scaleUnit, 3 * scaleUnit);
        ctx.fillStyle = '#d94d4d';
        roundedRect(tblX - 5 * scaleUnit, chairY - 37 * scaleUnit, 10 * scaleUnit, 9 * scaleUnit, 2);
        ctx.fill();
      }

      // Live vintage wall clock ticking toward 12:00 midnight!
      const clkX = fpX - 34 * scaleUnit;
      const clkY = fpY - 42 * scaleUnit;
      if (clkX > treeX + treeHalfW * 0.9) {
        const cr = 19 * scaleUnit;
        const secToMidnight = clamp((8200 - elapsed) / 1000, 0, 8.2);
        const minAngle = -Math.PI / 2 - (secToMidnight / 60) * Math.PI * 2;
        const secAngle = -Math.PI / 2 - (Math.ceil(secToMidnight) / 60) * Math.PI * 2;
        ctx.fillStyle = '#3b2419';
        ctx.beginPath();
        ctx.arc(clkX, clkY, cr + 3 * scaleUnit, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f6ebd2';
        ctx.beginPath();
        ctx.arc(clkX, clkY, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b1e16';
        ctx.lineWidth = 1.8 * scaleUnit;
        ctx.beginPath();
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + Math.cos(-Math.PI / 2 - 0.04) * cr * 0.52, clkY + Math.sin(-Math.PI / 2 - 0.04) * cr * 0.52);
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + Math.cos(minAngle) * cr * 0.72, clkY + Math.sin(minAngle) * cr * 0.72);
        ctx.stroke();
        ctx.strokeStyle = '#c0392b';
        ctx.lineWidth = 1.1 * scaleUnit;
        ctx.beginPath();
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + Math.cos(secAngle) * cr * 0.78, clkY + Math.sin(secAngle) * cr * 0.78);
        ctx.stroke();
      }

      // Fireplace with wreath, garland, mantel candles, framed photo & rising embers
      const firePulse = 0.84 + 0.16 * Math.sin(timeMs * 0.011);
      const fireLight = ctx.createRadialGradient(fpX + fpW / 2, fpY + fpH * 0.72, 10, fpX + fpW / 2, fpY + fpH * 0.72, fpW * 1.55);
      fireLight.addColorStop(0, `rgba(255, 148, 52, ${0.3 * firePulse})`);
      fireLight.addColorStop(1, 'rgba(255, 148, 52, 0)');
      ctx.fillStyle = fireLight;
      ctx.beginPath();
      ctx.arc(fpX + fpW / 2, fpY + fpH * 0.72, fpW * 1.55, 0, Math.PI * 2);
      ctx.fill();

      const wreathX = fpX + fpW / 2;
      const wreathY = fpY - 58 * scaleUnit;
      ctx.strokeStyle = '#1f6a45';
      ctx.lineWidth = 11 * scaleUnit;
      ctx.beginPath();
      ctx.arc(wreathX, wreathY, 22 * scaleUnit, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d93838';
      ctx.beginPath();
      ctx.arc(wreathX, wreathY + 20 * scaleUnit, 5 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6e322a';
      roundedRect(fpX, fpY, fpW, fpH, 6);
      ctx.fill();
      ctx.fillStyle = '#4a2f22';
      roundedRect(fpX - 14, fpY - 12 * scaleUnit, fpW + 28, 16 * scaleUnit, 4);
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = '#1f6a45';
      ctx.lineWidth = 6 * scaleUnit;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fpX - 10, fpY - 2 * scaleUnit);
      ctx.quadraticCurveTo(fpX + fpW / 2, fpY + 8 * scaleUnit, fpX + fpW + 10, fpY - 2 * scaleUnit);
      ctx.stroke();
      ctx.restore();

      const mantelY = fpY - 12 * scaleUnit;
      const mantelCandles = [fpX + fpW * 0.16, fpX + fpW * 0.84];
      for (let c = 0; c < mantelCandles.length; c++) {
        const cx = mantelCandles[c];
        ctx.fillStyle = '#fff5e1';
        ctx.fillRect(cx - 2.6 * scaleUnit, mantelY - 16 * scaleUnit, 5.2 * scaleUnit, 16 * scaleUnit);
        const f = 0.84 + 0.16 * Math.sin(timeMs * 0.013 + c * 2);
        const g = ctx.createRadialGradient(cx, mantelY - 19 * scaleUnit, 1, cx, mantelY - 19 * scaleUnit, 16 * scaleUnit);
        g.addColorStop(0, `rgba(255, 210, 100, ${0.55 * f})`);
        g.addColorStop(1, 'rgba(255, 210, 100, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, mantelY - 19 * scaleUnit, 16 * scaleUnit, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd86b';
        ctx.beginPath();
        ctx.ellipse(cx, mantelY - 19 * scaleUnit, 2.2 * scaleUnit, 4.2 * scaleUnit * f, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(fpX + fpW * 0.42, mantelY - 22 * scaleUnit, 22 * scaleUnit, 22 * scaleUnit);
      ctx.fillStyle = '#2d3f5e';
      ctx.fillRect(fpX + fpW * 0.42 + 2.5 * scaleUnit, mantelY - 19.5 * scaleUnit, 17 * scaleUnit, 17 * scaleUnit);

      const innerW = fpW * 0.58;
      const innerH = fpH * 0.58;
      const innerX = fpX + (fpW - innerW) / 2;
      const innerY = floorY - innerH;
      ctx.fillStyle = '#1b0f0d';
      ctx.beginPath();
      ctx.moveTo(innerX, floorY);
      ctx.lineTo(innerX, innerY + 18);
      ctx.quadraticCurveTo(fpX + fpW / 2, innerY - 10, innerX + innerW, innerY + 18);
      ctx.lineTo(innerX + innerW, floorY);
      ctx.closePath();
      ctx.fill();
      const flameH = innerH * 0.58 * firePulse;
      ctx.fillStyle = '#ff6b2b';
      ctx.beginPath();
      ctx.moveTo(fpX + fpW / 2 - 22 * scaleUnit, floorY - 4);
      ctx.quadraticCurveTo(fpX + fpW / 2 - 8 * scaleUnit, floorY - flameH * 1.15, fpX + fpW / 2, floorY - flameH);
      ctx.quadraticCurveTo(fpX + fpW / 2 + 12 * scaleUnit, floorY - flameH * 1.12, fpX + fpW / 2 + 22 * scaleUnit, floorY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd86b';
      ctx.beginPath();
      ctx.moveTo(fpX + fpW / 2 - 12 * scaleUnit, floorY - 4);
      ctx.quadraticCurveTo(fpX + fpW / 2, floorY - flameH * 0.72, fpX + fpW / 2 + 12 * scaleUnit, floorY - 4);
      ctx.closePath();
      ctx.fill();
      for (let e = 0; e < 6; e++) {
        const et = (timeMs * 0.00055 + e * 0.17) % 1;
        const ex = fpX + fpW / 2 + Math.sin(et * 8 + e * 2.1) * 14 * scaleUnit;
        const ey = floorY - 12 - et * innerH * 0.92;
        ctx.save();
        ctx.globalAlpha = (1 - et) * 0.7 * masterAlpha;
        ctx.fillStyle = e % 2 === 0 ? '#ffd86b' : '#ff8c42';
        ctx.beginPath();
        ctx.arc(ex, ey, (1.8 - et * 0.9) * scaleUnit, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Lit Christmas tree with golden tinsel, glossy ornaments & rotating topper rays
    const topY = treeBaseY - treeHeight;
    const aura = ctx.createRadialGradient(treeX, treeBaseY - treeHeight * 0.45, 16, treeX, treeBaseY - treeHeight * 0.45, treeHeight * 0.92);
    aura.addColorStop(0, 'rgba(255, 224, 130, 0.38)');
    aura.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(treeX, treeBaseY - treeHeight * 0.45, treeHeight * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a2e1f';
    ctx.fillRect(treeX - 16 * scaleUnit, treeBaseY - 24 * scaleUnit, 32 * scaleUnit, 28 * scaleUnit);

    const tiers = [
      { top: 0.98, bottom: 0.62, w: 0.46, color: '#1b5e43' },
      { top: 0.78, bottom: 0.38, w: 0.74, color: '#17523a' },
      { top: 0.56, bottom: 0.14, w: 0.96, color: '#144732' },
      { top: 0.36, bottom: 0.05, w: 1.08, color: '#113c2a' }
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      const tierTopY = treeBaseY - treeHeight * tr.top;
      const tierBotY = treeBaseY - treeHeight * tr.bottom;
      const tierW = treeHalfW * tr.w;
      const tg = ctx.createLinearGradient(treeX - tierW, tierTopY, treeX + tierW, tierBotY);
      tg.addColorStop(0, '#267554');
      tg.addColorStop(0.55, tr.color);
      tg.addColorStop(1, '#0b2a1e');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(treeX, tierTopY);
      ctx.lineTo(treeX - tierW, tierBotY);
      ctx.quadraticCurveTo(treeX, tierBotY + 14 * scaleUnit, treeX + tierW, tierBotY);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 140, ${0.52 * masterAlpha})`;
      ctx.lineWidth = 1.6 * scaleUnit;
      ctx.setLineDash([4 * scaleUnit, 3 * scaleUnit]);
      ctx.beginPath();
      ctx.moveTo(treeX - tierW * 0.56, lerp(tierTopY, tierBotY, 0.58));
      ctx.quadraticCurveTo(treeX, lerp(tierTopY, tierBotY, 0.78), treeX + tierW * 0.56, lerp(tierTopY, tierBotY, 0.52));
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      const twinkle = 0.6 + 0.4 * Math.sin(timeMs * 0.007 + l.phase);
      const glowR = 9.5 * scaleUnit;
      const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, glowR);
      g.addColorStop(0, l.color);
      g.addColorStop(1, 'rgba(255, 228, 150, 0)');
      ctx.globalAlpha = twinkle * masterAlpha * 0.94;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 2.2 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = masterAlpha;
    for (let i = 0; i < ornaments.length; i++) {
      const o = ornaments[i];
      ctx.fillStyle = '#ffd86b';
      ctx.fillRect(o.x - o.r * 0.26, o.y - o.r - 1.8 * scaleUnit, o.r * 0.52, 2.2 * scaleUnit);
      const og = ctx.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.1, o.x, o.y, o.r);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.28, o.color);
      og.addColorStop(1, '#1a1220');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const starPulse = 0.9 + 0.1 * Math.sin(timeMs * 0.008);
    ctx.save();
    ctx.translate(treeX, topY);
    ctx.rotate(timeMs * 0.00045);
    ctx.globalAlpha = masterAlpha * 0.28;
    ctx.strokeStyle = '#fff1b8';
    ctx.lineWidth = 1.6 * scaleUnit;
    for (let r = 0; r < 8; r++) {
      const a = (Math.PI * 2 * r) / 8;
      const len = (r % 2 === 0 ? 38 : 24) * scaleUnit * starPulse;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6 * scaleUnit, Math.sin(a) * 6 * scaleUnit);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
    drawStar(treeX, topY, 10.2 * scaleUnit * starPulse, '#fff4c2', masterAlpha);

    // Opened gift boxes still resting beneath the tree
    for (let i = 0; i < gifts.length; i++) {
      const g = gifts[i];
      const gx = treeX + g.offsetX;
      const gy = floorY + 8;
      ctx.fillStyle = g.boxColor;
      roundedRect(gx - g.w / 2, gy - g.h, g.w, g.h, 3);
      ctx.fill();
      ctx.fillStyle = g.ribbonColor;
      ctx.fillRect(gx - g.w * 0.09, gy - g.h, g.w * 0.18, g.h);
    }

    // Same family gathered by the tree, then excitedly heading out right at midnight
    const sway = Math.sin(timeMs * 0.003) * 1.4;
    const wave = Math.sin(timeMs * 0.0085) * 0.24;
    const isNearMidnight = elapsed > 6200;
    const leaveRoomT = easeInCubic(clamp((elapsed - 7450) / 1050));
    const roomWalk = leaveRoomT > 0.01 ? timeMs * 0.013 : 0;
    const exitShift = leaveRoomT * (width * 0.35 + 140 * scaleUnit);
    drawPerson(
      {
        x: treeX - 165 * scaleUnit + exitShift,
        y: floorY + 10,
        h: 120 * scaleUnit,
        sweater: '#b83232',
        pants: '#23314a',
        hair: '#3e2723',
        skin: '#f2c9a8',
        style: 'dad',
        armLeftAngle: 0.28,
        armRightAngle: 1.9 + wave,
        walkPhase: roomWalk,
        facing: 1,
        breath: sway,
        excited: isNearMidnight,
        propRight: 'champagne'
      },
      masterAlpha,
      timeMs
    );
    drawPerson(
      {
        x: treeX + 165 * scaleUnit + exitShift,
        y: floorY + 10,
        h: 108 * scaleUnit,
        sweater: '#f0e2c8',
        pants: '#283e36',
        hair: '#5c3622',
        skin: '#f4ceb0',
        style: 'mom',
        armLeftAngle: leaveRoomT > 0.05 ? -0.3 : -1.9 - wave,
        armRightAngle: leaveRoomT > 0.05 ? 1.8 + wave : 0.25,
        walkPhase: roomWalk + 1.2,
        facing: leaveRoomT > 0.05 ? 1 : -1,
        breath: -sway,
        excited: isNearMidnight,
        propLeft: 'champagne'
      },
      masterAlpha,
      timeMs
    );
    drawPerson(
      {
        x: treeX - 78 * scaleUnit + exitShift * 1.12,
        y: floorY + 12,
        h: 82 * scaleUnit,
        sweater: '#2e6f9e',
        pants: '#1f293d',
        hair: '#3a261c',
        skin: '#f5d2b6',
        style: 'boy',
        armLeftAngle: -0.35,
        armRightAngle: 2.05 - wave,
        walkPhase: roomWalk + 2.2,
        facing: 1,
        breath: sway * 0.8,
        excited: true,
        propRight: 'sparkler'
      },
      masterAlpha,
      timeMs
    );
    drawPerson(
      {
        x: treeX + 78 * scaleUnit + exitShift * 1.08,
        y: floorY + 12,
        h: 76 * scaleUnit,
        sweater: '#c95f7c',
        pants: '#2d2336',
        hair: '#59331f',
        skin: '#f7d8c2',
        style: 'girl',
        armLeftAngle: -0.35,
        armRightAngle: 2.0 + wave,
        walkPhase: roomWalk + 3.1,
        facing: leaveRoomT > 0.05 ? 1 : -1,
        breath: -sway * 0.8,
        excited: true,
        propRight: 'sparkler'
      },
      masterAlpha,
      timeMs
    );

    // Warm floating dust motes
    for (let i = 0; i < dustMotes.length; i++) {
      const m = dustMotes[i];
      const mx = m.x + Math.sin(timeMs * m.speed + m.phase) * 18;
      const my = m.y + Math.cos(timeMs * m.speed * 0.8 + m.phase) * 12;
      ctx.globalAlpha = (0.14 + 0.16 * Math.sin(timeMs * 0.002 + m.phase)) * masterAlpha;
      ctx.fillStyle = '#ffe8a8';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing radial countdown ring (5 -> 4 -> 3 -> 2 -> 1)
    if (elapsed >= 3200 && elapsed < 8350) {
      const local = elapsed - 3200;
      const num = 5 - Math.floor(local / 1000);
      if (num >= 1 && num <= 5) {
        const sub = (local % 1000) / 1000;
        const pop = easeOutBack(clamp(sub / 0.28));
        const fade = clamp(1 - Math.max(0, sub - 0.68) / 0.32);
        const cx = width / 2;
        const cy = isMobile ? height * 0.22 : height * 0.19;
        const r = isMobile ? 48 : 62;

        ctx.save();
        ctx.globalAlpha = masterAlpha * fade;
        ctx.translate(cx, cy);
        ctx.scale(0.86 + 0.24 * pop, 0.86 + 0.24 * pop);

        // Soft glowing backdrop halo
        const cg = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.55);
        cg.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
        cg.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
        ctx.fill();

        // Crisp circular countdown ring sweeping down
        ctx.strokeStyle = 'rgba(255, 232, 163, 0.24)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffe599';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - sub));
        ctx.stroke();

        ctx.fillStyle = '#fff7d6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${isMobile ? 54 : 74}px system-ui, -apple-system, "Segoe UI", sans-serif`;
        ctx.fillText(String(num), 0, 2);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Scene 2: Midnight sky with dynamic fireworks illumination, snow reflections & confetti
  function drawFireworksScene(elapsed, timeMs, masterAlpha) {
    if (masterAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    skyGrad.addColorStop(0, '#050b1c');
    skyGrad.addColorStop(0.55, '#0f1f42');
    skyGrad.addColorStop(1, '#1c3259');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle emerald & violet winter aurora ribbon
    const auroraGrad = ctx.createLinearGradient(0, height * 0.05, 0, height * 0.28);
    auroraGrad.addColorStop(0, 'rgba(56, 214, 174, 0)');
    auroraGrad.addColorStop(0.55, 'rgba(92, 224, 198, 0.09)');
    auroraGrad.addColorStop(0.8, 'rgba(155, 130, 255, 0.07)');
    auroraGrad.addColorStop(1, 'rgba(56, 214, 174, 0)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.22);
    for (let i = 0; i <= 14; i++) {
      const px = (i / 14) * width;
      const py = height * 0.18 + Math.sin(i * 0.65 + timeMs * 0.00055) * 20;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(width, height * 0.05);
    ctx.lineTo(0, height * 0.05);
    ctx.closePath();
    ctx.fill();

    // Twinkling stars
    for (let i = 0; i < outdoorStars.length; i++) {
      const s = outdoorStars[i];
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(timeMs * s.speed + s.phase));
      const a = twinkle * masterAlpha * 0.88;
      if (s.bright) {
        drawStar(s.x, s.y, s.r * 1.4, '#fff7dc', a);
      } else {
        ctx.globalAlpha = a;
        ctx.fillStyle = '#e8f1ff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Moon
    ctx.globalAlpha = masterAlpha;
    const mx = isMobile ? width * 0.16 : width * 0.14;
    const my = height * 0.14;
    const mr = isMobile ? 20 : 28;
    const mGlow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.6);
    mGlow.addColorStop(0, 'rgba(255, 244, 204, 0.34)');
    mGlow.addColorStop(1, 'rgba(255, 244, 204, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d1';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#091530';
    ctx.beginPath();
    ctx.arc(mx + mr * 0.38, my - mr * 0.2, mr * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Distant moonlit snowy mountains with crisp rim ridges
    ctx.fillStyle = '#0c1a33';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width * 0.16, floorY - height * 0.15);
    ctx.lineTo(width * 0.32, floorY - height * 0.06);
    ctx.lineTo(width * 0.5, floorY - height * 0.18);
    ctx.lineTo(width * 0.68, floorY - height * 0.07);
    ctx.lineTo(width * 0.84, floorY - height * 0.14);
    ctx.lineTo(width, floorY - height * 0.05);
    ctx.lineTo(width, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(220, 236, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.1, floorY - height * 0.09);
    ctx.lineTo(width * 0.16, floorY - height * 0.15);
    ctx.lineTo(width * 0.22, floorY - height * 0.11);
    ctx.moveTo(width * 0.43, floorY - height * 0.12);
    ctx.lineTo(width * 0.5, floorY - height * 0.18);
    ctx.lineTo(width * 0.57, floorY - height * 0.125);
    ctx.stroke();

    // Layered pine silhouettes with snow tips
    for (let i = 0; i < outdoorPines.length; i++) {
      const p = outdoorPines[i];
      ctx.fillStyle = '#0b182e';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.h);
      ctx.lineTo(p.x - p.w * 0.68, p.y - p.h * 0.48);
      ctx.lineTo(p.x - p.w * 0.34, p.y - p.h * 0.48);
      ctx.lineTo(p.x - p.w, p.y);
      ctx.lineTo(p.x + p.w, p.y);
      ctx.lineTo(p.x + p.w * 0.34, p.y - p.h * 0.48);
      ctx.lineTo(p.x + p.w * 0.68, p.y - p.h * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(232, 244, 255, 0.26)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.h);
      ctx.lineTo(p.x - p.w * 0.24, p.y - p.h * 0.72);
      ctx.lineTo(p.x + p.w * 0.24, p.y - p.h * 0.72);
      ctx.closePath();
      ctx.fill();
    }

    // Track strongest active firework flash to tint the snow ground below
    let activeGlowColor = null;
    let activeGlowStrength = 0;
    let activeGlowX = width * 0.5;

    // Multi-layered fireworks shells with trailing streaks & glittering sparkles
    for (let f = 0; f < fireworks.length; f++) {
      const fw = fireworks[f];
      if (elapsed >= fw.launchAt && elapsed < fw.burstAt) {
        const p = easeOutCubic(clamp((elapsed - fw.launchAt) / (fw.burstAt - fw.launchAt)));
        const x = lerp(fw.sx, fw.bx, p);
        const y = lerp(floorY, fw.by, p);
        const tx = lerp(fw.sx, fw.bx, Math.max(0, p - 0.18));
        const ty = lerp(floorY, fw.by, Math.max(0, p - 0.18));
        const tg = ctx.createLinearGradient(x, y, tx, ty);
        tg.addColorStop(0, '#fff9de');
        tg.addColorStop(0.35, fw.trailColor);
        tg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.globalAlpha = masterAlpha * 0.92;
        ctx.strokeStyle = tg;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (elapsed >= fw.burstAt && elapsed < fw.burstAt + 2400) {
        const local = (elapsed - fw.burstAt) / 2400;
        const ease = easeOutCubic(local);
        const prevEase = easeOutCubic(Math.max(0, local - 0.065));
        const fade = (1 - local * local) * masterAlpha;

        // Ambient sky flash halo
        if (local < 0.35) {
          const flash = (1 - local / 0.35) * 0.48;
          if (flash > activeGlowStrength) {
            activeGlowStrength = flash;
            activeGlowColor = fw.trailColor;
            activeGlowX = fw.bx;
          }
          const fg = ctx.createRadialGradient(fw.bx, fw.by, 2, fw.bx, fw.by, fw.r * 1.15);
          fg.addColorStop(0, fw.trailColor);
          fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.save();
          ctx.globalAlpha = flash * masterAlpha;
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fw.bx, fw.by, fw.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (let i = 0; i < fw.sparks.length; i++) {
          const sp = fw.sparks[i];
          const sx = fw.bx + sp.dx * ease;
          const sy = fw.by + sp.dy * ease + local * local * sp.gravity;
          const px = fw.bx + sp.dx * prevEase;
          const py = fw.by + sp.dy * prevEase + Math.max(0, local - 0.065) * Math.max(0, local - 0.065) * sp.gravity;
          const crackle = local > 0.55 ? 0.45 + 0.55 * Math.sin(timeMs * 0.032 + sp.twinklePhase) : 1;

          // Glowing spark motion trail
          ctx.save();
          ctx.globalAlpha = fade * crackle * 0.52;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(1, sp.size * (1 - local * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          ctx.restore();

          if (sp.isStar) {
            drawStar(sx, sy, sp.size * (1 - local * 0.45), sp.color, fade * crackle);
          } else {
            ctx.save();
            ctx.globalAlpha = fade * crackle;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sx, sy, sp.size * (1 - local * 0.4), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    }

    // Snowy ground with moonlight ridge & dynamic firework color reflection!
    const groundGrad = ctx.createLinearGradient(0, floorY - 12, 0, height);
    groundGrad.addColorStop(0, '#f2f7ff');
    groundGrad.addColorStop(0.28, '#c4d7f2');
    groundGrad.addColorStop(1, '#7c9bc7');
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, floorY);
    ctx.quadraticCurveTo(width * 0.35, floorY - 18, width * 0.7, floorY - 4);
    ctx.quadraticCurveTo(width * 0.88, floorY + 6, width, floorY - 8);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    if (activeGlowColor && activeGlowStrength > 0.02) {
      const snowRef = ctx.createRadialGradient(activeGlowX, floorY + 18, 10, activeGlowX, floorY + 18, width * 0.42);
      snowRef.addColorStop(0, activeGlowColor);
      snowRef.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.globalAlpha = activeGlowStrength * 0.28 * masterAlpha;
      ctx.fillStyle = snowRef;
      ctx.fillRect(0, floorY - 22, width, height - floorY + 22);
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.quadraticCurveTo(width * 0.35, floorY - 18, width * 0.7, floorY - 4);
    ctx.quadraticCurveTo(width * 0.88, floorY + 6, width, floorY - 8);
    ctx.stroke();

    // Warm lit house matching the Christmas scene (chimney, smoke, snow roof, roof lights, lantern, door)
    const houseW = isMobile ? width * 0.36 : Math.min(width * 0.22, 230);
    const houseH = houseW * 0.64;
    const houseX = width - houseW - (isMobile ? width * 0.04 : width * 0.06);
    const houseY = floorY - houseH + 10;

    ctx.fillStyle = '#2d1c1b';
    ctx.fillRect(houseX + houseW * 0.72, houseY - houseH * 0.42, houseW * 0.12, houseH * 0.36);
    for (let s = 0; s < 3; s++) {
      const st = (timeMs * 0.00045 + s / 3) % 1;
      const sx = houseX + houseW * 0.78 + Math.sin(st * 6) * 7;
      const sy = houseY - houseH * 0.45 - st * 40;
      ctx.save();
      ctx.globalAlpha = (1 - st) * 0.28 * masterAlpha;
      ctx.fillStyle = '#e8f0fc';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5 + st * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#5c3c2f';
    roundedRect(houseX, houseY, houseW, houseH, 4);
    ctx.fill();
    ctx.fillStyle = '#3b241c';
    ctx.beginPath();
    ctx.moveTo(houseX - houseW * 0.1, houseY + 4);
    ctx.lineTo(houseX + houseW * 0.5, houseY - houseH * 0.52);
    ctx.lineTo(houseX + houseW * 1.1, houseY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#eef5ff';
    ctx.lineWidth = 9 * scaleUnit;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(houseX - houseW * 0.08, houseY + 2);
    ctx.lineTo(houseX + houseW * 0.5, houseY - houseH * 0.5);
    ctx.lineTo(houseX + houseW * 1.08, houseY + 2);
    ctx.stroke();

    // Twinkling festive roof lights along the cottage eaves
    const eaveColors = ['#ffd86b', '#ff6b6b', '#7bed9f', '#70a1ff'];
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const lx = lerp(houseX - houseW * 0.04, houseX + houseW * 1.04, f);
      const ly = houseY + 5 + Math.sin(f * Math.PI * 4) * 2.2;
      const tw = 0.55 + 0.45 * Math.sin(timeMs * 0.007 + i * 1.2);
      const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, 6 * scaleUnit);
      lg.addColorStop(0, eaveColors[i % eaveColors.length]);
      lg.addColorStop(1, 'rgba(255, 224, 140, 0)');
      ctx.save();
      ctx.globalAlpha = masterAlpha * tw * 0.9;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 6 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing windows with cross-frames
    const ws = houseW * 0.18;
    const winPositions = [houseX + houseW * 0.12, houseX + houseW * 0.7];
    for (let w = 0; w < winPositions.length; w++) {
      const wx = winPositions[w];
      const wy = houseY + houseH * 0.26;
      const wGlow = ctx.createRadialGradient(wx + ws / 2, wy + ws / 2, 2, wx + ws / 2, wy + ws / 2, ws * 1.45);
      wGlow.addColorStop(0, 'rgba(255, 212, 118, 0.34)');
      wGlow.addColorStop(1, 'rgba(255, 212, 118, 0)');
      ctx.fillStyle = wGlow;
      ctx.beginPath();
      ctx.arc(wx + ws / 2, wy + ws / 2, ws * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd573';
      roundedRect(wx, wy, ws, ws, 3);
      ctx.fill();
      ctx.strokeStyle = '#472d22';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wx + ws / 2, wy);
      ctx.lineTo(wx + ws / 2, wy + ws);
      ctx.moveTo(wx, wy + ws / 2);
      ctx.lineTo(wx + ws, wy + ws / 2);
      ctx.stroke();
    }

    // Front door swings open as the family comes outside, then closes gently behind them
    const doorW = houseW * 0.2;
    const doorH = houseH * 0.54;
    const doorX = houseX + houseW * 0.4;
    const doorY = houseY + houseH - doorH;
    const doorCenterX = doorX + doorW * 0.5;
    const doorOpenT =
      elapsed < 8050
        ? 0
        : elapsed < 10350
          ? easeOutCubic(clamp((elapsed - 8050) / 480))
          : 1 - easeInCubic(clamp((elapsed - 10350) / 550));

    if (doorOpenT > 0.02) {
      const spill = ctx.createRadialGradient(
        doorCenterX,
        doorY + doorH * 0.65,
        6,
        doorCenterX,
        floorY + 12,
        houseW * 0.72
      );
      spill.addColorStop(0, `rgba(255, 214, 120, ${0.65 * doorOpenT})`);
      spill.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(doorCenterX, floorY + 12, houseW * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm glowing doorway interior + hinged swinging wooden door panel
    ctx.fillStyle = doorOpenT > 0.02 ? '#ffe094' : '#3a2219';
    roundedRect(doorX, doorY, doorW, doorH, 3);
    ctx.fill();
    const panelW = doorW * (1 - doorOpenT * 0.85);
    ctx.fillStyle = '#3a2219';
    ctx.fillRect(doorX + doorW - panelW, doorY, panelW, doorH);
    if (panelW > doorW * 0.45) {
      ctx.fillStyle = '#ffd86b';
      ctx.beginPath();
      ctx.arc(doorX + doorW - panelW * 0.25, doorY + doorH * 0.54, 2.5 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }

    const lanternX = doorX - 7 * scaleUnit;
    const lanternY = doorY + doorH * 0.24;
    const lFlicker = 0.88 + 0.12 * Math.sin(timeMs * 0.011);
    const lGlow = ctx.createRadialGradient(lanternX, lanternY, 1, lanternX, lanternY, 22 * scaleUnit);
    lGlow.addColorStop(0, `rgba(255, 212, 118, ${0.56 * lFlicker})`);
    lGlow.addColorStop(1, 'rgba(255, 212, 118, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 22 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291710';
    ctx.fillRect(lanternX - 3 * scaleUnit, lanternY - 4 * scaleUnit, 6 * scaleUnit, 8 * scaleUnit);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(lanternX - 1.8 * scaleUnit, lanternY - 2.6 * scaleUnit, 3.6 * scaleUnit, 5.2 * scaleUnit);

    // Family walks out of the cottage doorway one by one into the snowy yard to watch the fireworks!
    const fx = isMobile ? width * 0.32 : width * 0.4;
    const cheer = Math.sin(timeMs * 0.0085) * 0.22;
    const hop = Math.abs(Math.sin(timeMs * 0.0075)) * 4.5 * scaleUnit;

    const boyOutRaw = clamp((elapsed - 8220) / 1450);
    const girlOutRaw = clamp((elapsed - 8480) / 1400);
    const dadOutRaw = clamp((elapsed - 8720) / 1480);
    const momOutRaw = clamp((elapsed - 9020) / 1380);

    const boyT = easeOutCubic(boyOutRaw);
    const girlT = easeOutCubic(girlOutRaw);
    const dadT = easeOutCubic(dadOutRaw);
    const momT = easeOutCubic(momOutRaw);

    const dadX = lerp(doorCenterX, fx - 64 * scaleUnit, dadT);
    const momX = lerp(doorCenterX, fx + 64 * scaleUnit, momT);
    const boyX = lerp(doorCenterX, fx - 20 * scaleUnit, boyT);
    const girlX = lerp(doorCenterX, fx + 22 * scaleUnit, girlT);

    if (dadOutRaw > 0.01) {
      const walking = dadOutRaw < 0.98;
      drawPerson(
        {
          x: dadX,
          y: floorY + 10,
          h: 108 * scaleUnit,
          sweater: '#b83232',
          pants: '#23314a',
          hair: '#3e2723',
          skin: '#f2c9a8',
          style: 'dad',
          armLeftAngle: 0.25,
          armRightAngle: walking ? 1.55 : 2.1 + cheer,
          walkPhase: walking ? timeMs * 0.012 : 0,
          facing: walking ? -1 : 1,
          breath: 0,
          scarfColor: '#ffd86b',
          excited: true,
          propRight: 'champagne'
        },
        masterAlpha * clamp(dadOutRaw / 0.2),
        timeMs
      );
    }

    if (momOutRaw > 0.01) {
      const walking = momOutRaw < 0.98;
      drawPerson(
        {
          x: momX,
          y: floorY + 10,
          h: 98 * scaleUnit,
          sweater: '#f0e2c8',
          pants: '#283e36',
          hair: '#5c3622',
          skin: '#f4ceb0',
          style: 'mom',
          armLeftAngle: walking ? -1.45 : -2.05 - cheer,
          armRightAngle: 0.25,
          walkPhase: walking ? timeMs * 0.012 + 1.1 : 0,
          facing: -1,
          breath: 0,
          scarfColor: '#c83232',
          excited: true,
          propLeft: 'champagne'
        },
        masterAlpha * clamp(momOutRaw / 0.2),
        timeMs
      );
    }

    if (boyOutRaw > 0.01) {
      const walking = boyOutRaw < 0.98;
      drawPerson(
        {
          x: boyX,
          y: floorY + 12 - (walking ? Math.abs(Math.sin(timeMs * 0.013)) * 3 * scaleUnit : hop),
          h: 74 * scaleUnit,
          sweater: '#2e6f9e',
          pants: '#1f293d',
          hair: '#3a261c',
          skin: '#f5d2b6',
          style: 'boy',
          armLeftAngle: -0.25,
          armRightAngle: walking ? 1.8 : 2.2 - cheer,
          walkPhase: walking ? timeMs * 0.014 + 2.1 : 0,
          facing: walking ? -1 : 1,
          breath: 0,
          scarfColor: '#d93838',
          excited: true,
          propRight: 'sparkler'
        },
        masterAlpha * clamp(boyOutRaw / 0.2),
        timeMs
      );
    }

    if (girlOutRaw > 0.01) {
      const walking = girlOutRaw < 0.98;
      drawPerson(
        {
          x: girlX,
          y:
            floorY +
            12 -
            (walking
              ? Math.abs(Math.sin(timeMs * 0.013 + 1.2)) * 3 * scaleUnit
              : Math.abs(Math.sin(timeMs * 0.0075 + 1.4)) * 4.5 * scaleUnit),
          h: 70 * scaleUnit,
          sweater: '#c95f7c',
          pants: '#2d2336',
          hair: '#59331f',
          skin: '#f7d8c2',
          style: 'girl',
          armLeftAngle: -0.25,
          armRightAngle: walking ? 1.75 : 2.15 + cheer,
          walkPhase: walking ? timeMs * 0.014 + 3.0 : 0,
          facing: -1,
          breath: 0,
          scarfColor: '#ffe599',
          excited: true,
          propRight: 'sparkler'
        },
        masterAlpha * clamp(girlOutRaw / 0.2),
        timeMs
      );
    }

    // Gentle snow drifting in the foreground
    for (let i = 0; i < outdoorSnow.length; i++) {
      const f = outdoorSnow[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(timeMs * 0.001 + f.drift) * 0.24;
      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      ctx.globalAlpha = f.alpha * masterAlpha;
      ctx.fillStyle = '#f2f7ff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Celebratory fluttering confetti after the grand finale volley
    if (elapsed > 14050) {
      const confFade = clamp((elapsed - 14050) / 1200);
      for (let i = 0; i < confetti.length; i++) {
        const c = confetti[i];
        c.y += c.vy;
        c.x += c.vx + Math.sin(timeMs * 0.003 + c.sway) * 0.45;
        c.rot += c.rotSpeed;
        if (c.y > height + 12) {
          c.y = -12;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.globalAlpha = masterAlpha * confFade * 0.85;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }

    // Dreamy foreground bokeh orbs
    for (let i = 0; i < bokehOrbs.length; i++) {
      const b = bokehOrbs[i];
      const bx = b.x + Math.sin(timeMs * b.speed + b.phase) * 28;
      const by = b.y + Math.cos(timeMs * b.speed * 0.8 + b.phase) * 18;
      const pulse = 0.45 + 0.55 * Math.sin(timeMs * 0.002 + b.phase);
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
      bg.addColorStop(0, b.color);
      bg.addColorStop(1, 'rgba(255, 224, 140, 0)');
      ctx.save();
      ctx.globalAlpha = masterAlpha * pulse * 0.1;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Zero-dependency Web Audio engine: ticks, champagne pop, launch whistles, booms & melody
  function createAudioEngine() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return { update() {}, fadeOutAndStop() {}, destroy() {} };
    }

    let audioCtx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let muted = false;
    let unlocked = false;
    let lastMelodyStep = -1;
    const triggered = new Set();

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle animation sound');
    btn.style.position = 'fixed';
    btn.style.right = '20px';
    btn.style.bottom = '20px';
    btn.style.zIndex = '2147483647';
    btn.style.width = '42px';
    btn.style.height = '42px';
    btn.style.borderRadius = '9999px';
    btn.style.border = '1px solid rgba(255, 232, 163, 0.35)';
    btn.style.background = 'rgba(9, 14, 28, 0.65)';
    btn.style.backdropFilter = 'blur(8px)';
    btn.style.webkitBackdropFilter = 'blur(8px)';
    btn.style.color = '#ffe8a3';
    btn.style.fontSize = '18px';
    btn.style.lineHeight = '1';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.cursor = 'pointer';
    btn.style.pointerEvents = 'auto';
    btn.style.opacity = '0';
    btn.style.transition = 'opacity 0.5s ease';
    btn.textContent = '🔇';
    document.body.appendChild(btn);

    function updateButtonIcon() {
      btn.textContent = muted || !unlocked ? '🔇' : '🔊';
      btn.title = muted || !unlocked ? 'Sound on' : 'Mute sound';
    }

    function ensureContext() {
      if (audioCtx) return true;
      try {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = muted ? 0 : 0.42;
        masterGain.connect(audioCtx.destination);
        const sr = audioCtx.sampleRate;
        noiseBuffer = audioCtx.createBuffer(1, sr * 2, sr);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        return true;
      } catch {
        return false;
      }
    }

    function tryUnlock() {
      if (!ensureContext()) return;
      if (audioCtx.state === 'running') {
        unlocked = true;
        updateButtonIcon();
        return;
      }
      audioCtx
        .resume()
        .then(() => {
          unlocked = audioCtx.state === 'running';
          updateButtonIcon();
        })
        .catch(() => {
          void 0;
        });
    }

    function onBtnClick(e) {
      e.stopPropagation();
      if (!unlocked) {
        muted = false;
        tryUnlock();
        return;
      }
      muted = !muted;
      if (masterGain && audioCtx) {
        const t = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, t, 0.04);
      }
      updateButtonIcon();
    }

    function onFirstInteraction() {
      if (!unlocked && !muted) tryUnlock();
    }

    btn.addEventListener('click', onBtnClick);
    window.addEventListener('pointerdown', onFirstInteraction, { once: true });
    window.addEventListener('keydown', onFirstInteraction, { once: true });

    // Only create AudioContext immediately if the user already interacted with the page;
    // otherwise wait for the first user gesture to avoid browser autoplay warnings.
    if (navigator.userActivation && navigator.userActivation.hasBeenActive) {
      tryUnlock();
    }
    requestAnimationFrame(() => {
      btn.style.opacity = '0.9';
    });

    function playBell(freq, duration = 1.2, gainLevel = 0.14, delay = 0) {
      if (!audioCtx || !masterGain || !unlocked || muted) return;
      const t = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainLevel, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    }

    function playWhistle() {
      if (!audioCtx || !masterGain || !unlocked || muted) return;
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480 + Math.random() * 160, t);
      osc.frequency.exponentialRampToValueAtTime(1450 + Math.random() * 320, t + 0.55);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.025, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.65);
    }

    function playChampagnePop() {
      if (!audioCtx || !masterGain || !noiseBuffer || !unlocked || muted) return;
      const t = audioCtx.currentTime;
      // Cork pop
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.14);
      // Sparkling fizz shimmer
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3200, t + 0.05);
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, t + 0.05);
      ng.gain.linearRampToValueAtTime(0.06, t + 0.12);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(masterGain);
      src.start(t + 0.05);
      src.stop(t + 0.9);
    }

    function playFireworkBoom(gainLevel = 0.18) {
      if (!audioCtx || !masterGain || !noiseBuffer || !unlocked || muted) return;
      const t = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, t);
      filter.frequency.exponentialRampToValueAtTime(160, t + 0.6);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainLevel, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start(t, Math.random() * 0.6);
      src.stop(t + 0.75);
      // Multi-sparkle crackle
      playBell(1320 + Math.random() * 520, 0.35, 0.036, 0.06);
      playBell(1760 + Math.random() * 440, 0.28, 0.026, 0.14);
      playBell(2180 + Math.random() * 420, 0.24, 0.02, 0.24);
    }

    function playChord(freqs, duration = 2.8, gainLevel = 0.08, stagger = 0.06) {
      freqs.forEach((f, idx) => playBell(f, duration, gainLevel, idx * stagger));
    }

    function once(key, elapsed, atMs, fn) {
      if (elapsed >= atMs && !triggered.has(key)) {
        triggered.add(key);
        fn();
      }
    }

    // Celebratory Auld Lang Syne-inspired music-box motif + warm bass harmony
    const MELODY = [
      392.0, 523.25, 523.25, 523.25, 659.25, 587.33, 523.25, 587.33,
      659.25, 523.25, 523.25, 659.25, 783.99, 880.0, 0, 0
    ];
    const BASS = [130.81, 174.61, 130.81, 196.0];

    function update(elapsed) {
      if (!audioCtx || !unlocked || muted) return;

      if (elapsed >= 8600 && elapsed < 24500) {
        const step = Math.floor((elapsed - 8600) / 560);
        if (step !== lastMelodyStep) {
          lastMelodyStep = step;
          const note = MELODY[step % MELODY.length];
          if (note > 0) playBell(note, 1.15, 0.07);
          if (step % 4 === 0) {
            playBell(BASS[Math.floor(step / 4) % BASS.length], 2.2, 0.05);
          }
        }
      }

      // Countdown ticks (5 -> 4 -> 3 -> 2 -> 1)
      for (let i = 0; i < 5; i++) {
        once(`tick_${i}`, elapsed, 3200 + i * 1000, () => {
          playBell(587.33 + i * 65, 0.32, 0.125);
        });
      }

      // Midnight champagne pop & festive bell chord
      once('midnight_pop', elapsed, 8180, playChampagnePop);
      once('midnight', elapsed, 8250, () => {
        playChord([523.25, 659.25, 783.99, 1046.5], 2.8, 0.1, 0.06);
      });

      // Synced firework launch whistles (selected shells) & booms
      for (let f = 0; f < fireworks.length; f++) {
        if (f % 3 === 0) {
          once(`fw_l_${f}`, elapsed, fireworks[f].launchAt, playWhistle);
        }
        once(`fw_${f}`, elapsed, fireworks[f].burstAt, () => {
          playFireworkBoom(f >= 7 && f <= 9 ? 0.21 : 0.13);
        });
      }

      // Final warm greeting chord
      once('ny_final', elapsed, 19800, () => {
        playChord([523.25, 659.25, 783.99, 987.77, 1318.51], 3.3, 0.088, 0.07);
      });
    }

    function fadeOutAndStop(durationSec = 1.6) {
      btn.style.opacity = '0';
      if (masterGain && audioCtx && audioCtx.state === 'running') {
        const t = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setTargetAtTime(0.0001, t, durationSec / 4);
      }
    }

    function destroy() {
      btn.removeEventListener('click', onBtnClick);
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      btn.remove();
      if (audioCtx) {
        audioCtx.close().catch(() => {
          void 0;
        });
        audioCtx = null;
      }
    }

    return { update, fadeOutAndStop, destroy };
  }

  const audio = createAudioEngine();

  const TOTAL_MS = 26800;
  const startTime = performance.now();
  let stopped = false;

  function unlockPageInteraction() {
    overlayBg.style.pointerEvents = 'none';
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
  }

  function cleanup() {
    if (stopped) return;
    stopped = true;
    window.removeEventListener('keydown', onKeyDown);
    overlayBg.removeEventListener('wheel', blockScroll);
    overlayBg.removeEventListener('touchmove', blockScroll);
    unlockPageInteraction();
    audio.destroy();
    canvas.remove();
    overlayBg.remove();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      unlockPageInteraction();
      overlayBg.style.opacity = '0';
      canvas.style.opacity = '0';
      audio.fadeOutAndStop(0.35);
      setTimeout(cleanup, 400);
      return;
    }
    e.preventDefault();
  }
  window.addEventListener('keydown', onKeyDown);

  requestAnimationFrame(() => {
    overlayBg.style.opacity = '1';
    canvas.style.opacity = '1';
  });

  function render(nowTime) {
    if (stopped) return;
    const elapsed = nowTime - startTime;
    if (elapsed >= TOTAL_MS) {
      cleanup();
      return;
    }

    audio.update(elapsed);
    if (elapsed > 24600) {
      unlockPageInteraction();
      audio.fadeOutAndStop(1.8);
    }

    ctx.clearRect(0, 0, width, height);

    const fadeIn = clamp(elapsed / 800);
    const fadeOut = elapsed > 24600 ? clamp(1 - (elapsed - 24600) / 2200) : 1;
    const masterAlpha = fadeIn * fadeOut;
    overlayBg.style.opacity = String(masterAlpha);

    const roomAlpha = elapsed < 7800 ? masterAlpha : masterAlpha * (1 - clamp((elapsed - 7800) / 900));
    const skyAlpha = elapsed < 8000 ? 0 : masterAlpha * clamp((elapsed - 8000) / 900);

    if (roomAlpha > 0.01) {
      drawRoomContinuation(elapsed, nowTime, roomAlpha);
    }
    if (skyAlpha > 0.01) {
      drawFireworksScene(elapsed, nowTime, skyAlpha);
    }

    // Golden midnight & grand finale flash blooms
    const midnightBloom =
      elapsed > 8000 && elapsed < 9200 ? Math.sin(((elapsed - 8000) / 1200) * Math.PI) * 0.22 : 0;
    const finaleBloom =
      elapsed > 13900 && elapsed < 14750 ? Math.sin(((elapsed - 13900) / 850) * Math.PI) * 0.16 : 0;
    const bloom = Math.max(midnightBloom, finaleBloom);
    if (bloom > 0.005) {
      ctx.save();
      ctx.globalAlpha = bloom * masterAlpha;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Subtle cinematic edge vignette
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      Math.min(width, height) * 0.34,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 7, 16, 0.36)');
    ctx.save();
    ctx.globalAlpha = masterAlpha;
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Particle greeting text
    const textStart = 18500;
    const textGather = 1900;
    const textHoldEnd = 24200;
    const textDisperse = 1900;

    if (elapsed > textStart) {
      const shadeIn = clamp((elapsed - textStart) / 900);
      ctx.save();
      ctx.globalAlpha = shadeIn * fadeOut * 0.42;
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      if (elapsed > textStart + 1400) {
        const haloIn = clamp((elapsed - (textStart + 1400)) / 700);
        const haloOut = elapsed > textHoldEnd ? clamp(1 - (elapsed - textHoldEnd) / 1000) : 1;
        ctx.save();
        ctx.globalAlpha = haloIn * haloOut * 0.24;
        ctx.fillStyle = '#ffd86b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
        drawGreetingText(ctx);
        ctx.restore();
      }

      for (let i = 0; i < textParticles.length; i++) {
        const p = textParticles[i];
        let x = p.tx;
        let y = p.ty;
        let alpha = 1;
        if (elapsed < textStart + textGather) {
          const local = clamp(((elapsed - textStart) / textGather - p.delay) / (1 - p.delay));
          const t = easeOutCubic(local);
          x = p.sx + (p.tx - p.sx) * t;
          y = p.sy + (p.ty - p.sy) * t;
          alpha = 0.2 + 0.8 * t;
        } else if (elapsed > textHoldEnd) {
          const t = easeInCubic(clamp((elapsed - textHoldEnd) / textDisperse));
          x = p.tx + (p.ex - p.tx) * t;
          y = p.ty + (p.ey - p.ty) * t;
          alpha = 1 - t;
        }

        const twinkle = 0.72 + 0.28 * Math.sin(nowTime * 0.008 + p.phase);
        const finalAlpha = clamp(alpha * twinkle * fadeOut);
        if (p.isStar) {
          drawStar(x, y, p.size * 0.85, p.color, finalAlpha);
        } else {
          ctx.globalAlpha = finalAlpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (elapsed > textStart + 1600) {
        const capIn = clamp((elapsed - (textStart + 1600)) / 700);
        const capOut = elapsed > textHoldEnd ? clamp(1 - (elapsed - textHoldEnd) / 1000) : 1;
        const capA = capIn * capOut * fadeOut;

        if (copy.eyebrow) {
          const eyebrowY = isMobile ? textCenterY - fontSize * 1.48 : textCenterY - fontSize * 0.92;
          ctx.save();
          ctx.globalAlpha = capA * 0.95;
          ctx.fillStyle = '#e8f1ff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${isMobile ? 16 : 20}px system-ui, -apple-system, "Segoe UI", sans-serif`;
          ctx.fillText(copy.eyebrow, width / 2, eyebrowY);
          ctx.restore();
        }

        const subBaseY = isMobile ? textCenterY + fontSize * 1.38 : textCenterY + fontSize * 0.82;
        if (copy.sub) {
          ctx.save();
          ctx.globalAlpha = capA * 0.95;
          ctx.fillStyle = '#e8f1ff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${isMobile ? 16 : 20}px system-ui, -apple-system, "Segoe UI", sans-serif`;
          ctx.fillText(copy.sub, width / 2, subBaseY);
          ctx.restore();
        }

        const yearY = copy.sub ? subBaseY + (isMobile ? 28 : 30) : subBaseY;
        ctx.save();
        ctx.globalAlpha = capA * 0.94;
        ctx.fillStyle = '#ffe5a3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${isMobile ? 15 : 18}px system-ui, -apple-system, "Segoe UI", sans-serif`;
        ctx.fillText(`✦ ${displayYear} ✦`, width / 2, yearY);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
