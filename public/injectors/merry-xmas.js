(function () {
  const now = new Date();
  const params = new URLSearchParams(window.location.search);
  const forceTest = params.get('xmas') === '1';

  const day = now.getDate();
  if (!forceTest && (now.getMonth() !== 11 || day < 24 || day > 27)) return;
  if (
    !forceTest &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const STORAGE_KEY = 'merry_xmas_played';
  if (!forceTest) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const expiresAt = Number(raw);
        if (Number.isFinite(expiresAt) && now.getTime() < expiresAt) return;
        localStorage.removeItem(STORAGE_KEY);
      }
      const expiresAt = new Date(now.getFullYear(), 11, 28, 0, 0, 0, 0).getTime();
      localStorage.setItem(STORAGE_KEY, String(expiresAt));
    } catch {
      void 0;
    }
  }

  const TRANSLATIONS = {
    hu: {
      eyebrow: '',
      lines: ['Boldog', 'Karácsonyt'],
      desktopText: 'Boldog Karácsonyt',
      sub: 'kívánok!'
    },
    en: {
      eyebrow: 'I wish you a',
      lines: ['Merry', 'Christmas'],
      desktopText: 'Merry Christmas',
      sub: ''
    },
    de: {
      eyebrow: 'Ich wünsche dir',
      lines: ['Frohe', 'Weihnachten'],
      desktopText: 'Frohe Weihnachten',
      sub: ''
    },
    fr: {
      eyebrow: 'Je vous souhaite un',
      lines: ['Joyeux', 'Noël'],
      desktopText: 'Joyeux Noël',
      sub: ''
    },
    es: {
      eyebrow: 'Te deseo una',
      lines: ['Feliz', 'Navidad'],
      desktopText: 'Feliz Navidad',
      sub: ''
    },
    it: {
      eyebrow: 'Ti auguro',
      lines: ['Buon', 'Natale'],
      desktopText: 'Buon Natale',
      sub: ''
    },
    ro: {
      eyebrow: 'Îți urez',
      lines: ['Crăciun', 'Fericit'],
      desktopText: 'Crăciun Fericit',
      sub: ''
    },
    sk: {
      eyebrow: 'Prajem ti',
      lines: ['Veselé', 'Vianoce'],
      desktopText: 'Veselé Vianoce',
      sub: ''
    },
    cs: {
      eyebrow: 'Přeji ti',
      lines: ['Veselé', 'Vánoce'],
      desktopText: 'Veselé Vánoce',
      sub: ''
    },
    pl: {
      eyebrow: 'Życzę ci',
      lines: ['Wesołych', 'Świąt'],
      desktopText: 'Wesołych Świąt',
      sub: ''
    },
    hr: {
      eyebrow: 'Želim ti',
      lines: ['Sretan', 'Božić'],
      desktopText: 'Sretan Božić',
      sub: ''
    },
    sr: {
      eyebrow: 'Želim ti',
      lines: ['Srećan', 'Božić'],
      desktopText: 'Srećan Božić',
      sub: ''
    },
    nl: {
      eyebrow: 'Ik wens je',
      lines: ['Fijne', 'Kerstdagen'],
      desktopText: 'Fijne Kerstdagen',
      sub: ''
    },
    pt: {
      eyebrow: 'Desejo-te um',
      lines: ['Feliz', 'Natal'],
      desktopText: 'Feliz Natal',
      sub: ''
    },
    uk: {
      eyebrow: 'Бажаю тобі',
      lines: ['Щасливого', 'Різдва'],
      desktopText: 'Щасливого Різдва',
      sub: ''
    }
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
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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

  const palette = ['#ffd86b', '#fff6dc', '#ffe49e', '#ffb86c', '#ffffff'];
  const ornamentColors = ['#ff5e62', '#ffd86b', '#56ccf2', '#ff9f43', '#f8a5c2', '#7bed9f'];

  const outdoorStars = [];
  for (let i = 0; i < (isMobile ? 55 : 100); i++) {
    outdoorStars.push({
      x: Math.random() * width,
      y: Math.random() * floorY * 0.75,
      r: 0.7 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.002 + Math.random() * 0.004,
      bright: Math.random() < 0.18
    });
  }

  const outdoorSnow = [];
  for (let i = 0; i < (isMobile ? 50 : 95); i++) {
    const depth = Math.random();
    outdoorSnow.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + depth * 2.5,
      vy: 0.45 + depth * 1.3,
      vx: (Math.random() - 0.5) * 0.45,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.3 + depth * 0.55
    });
  }

  const outdoorPines = [];
  const pineCount = isMobile ? 10 : 18;
  for (let i = 0; i < pineCount; i++) {
    const fx = i / (pineCount - 1);
    const px = fx * width + (Math.random() - 0.5) * 26;
    if (px > width * (isMobile ? 0.52 : 0.62)) continue;
    const h = 48 + Math.random() * 54;
    outdoorPines.push({
      x: px,
      y: floorY - 6 + Math.sin(fx * Math.PI * 2) * 8,
      h,
      w: h * 0.44
    });
  }

  const windowSnow = [];
  for (let i = 0; i < 42; i++) {
    windowSnow.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.8,
      vy: 0.08 + Math.random() * 0.14,
      drift: Math.random() * Math.PI * 2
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

  // Dreamy out-of-focus foreground snow bokeh for cinematic depth
  const bokehFlakes = [];
  for (let i = 0; i < (isMobile ? 8 : 14); i++) {
    bokehFlakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (10 + Math.random() * 16) * scaleUnit,
      vy: 0.35 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.25,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.04 + Math.random() * 0.07
    });
  }

  // Warm golden foreground bokeh orbs that float once the tree lights up
  const goldenBokeh = [];
  for (let i = 0; i < (isMobile ? 10 : 18); i++) {
    goldenBokeh.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (8 + Math.random() * 18) * scaleUnit,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0004 + Math.random() * 0.0007,
      color: i % 3 === 0 ? '#ffe599' : i % 3 === 1 ? '#ffb870' : '#fff5d6'
    });
  }

  const ornaments = [];
  const ornamentSeeds = [
    [0.14, -0.58],
    [0.18, 0.44],
    [0.22, -0.12],
    [0.28, 0.6],
    [0.32, -0.46],
    [0.36, 0.16],
    [0.42, -0.62],
    [0.45, 0.46],
    [0.5, -0.22],
    [0.54, 0.3],
    [0.58, -0.48],
    [0.64, 0.12],
    [0.68, -0.25],
    [0.74, 0.3],
    [0.78, -0.14],
    [0.84, 0.08]
  ];
  const INDOOR_OFFSET = 10400;
  for (let i = 0; i < ornamentSeeds.length; i++) {
    const t = ornamentSeeds[i][0];
    const xFrac = ornamentSeeds[i][1];
    ornaments.push({
      x: treeX + xFrac * (1 - t * 0.92) * treeHalfW,
      y: treeBaseY - t * treeHeight,
      r: (4.8 + (i % 3) * 1.1) * scaleUnit,
      color: ornamentColors[i % ornamentColors.length],
      appearAt: INDOOR_OFFSET + 2300 + i * 190,
      phase: Math.random() * Math.PI * 2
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
      phase: Math.random() * Math.PI * 2,
      appearAt: INDOOR_OFFSET + 2800 + i * (2800 / lightCount)
    });
  }

  const gifts = [
    {
      offsetX: -104 * scaleUnit,
      w: 44 * scaleUnit,
      h: 34 * scaleUnit,
      boxColor: '#c0392b',
      ribbonColor: '#ffd86b',
      openAt: INDOOR_OFFSET + 8100,
      tiltDir: -1
    },
    {
      offsetX: -46 * scaleUnit,
      w: 36 * scaleUnit,
      h: 28 * scaleUnit,
      boxColor: '#1f7a63',
      ribbonColor: '#fff2cc',
      openAt: INDOOR_OFFSET + 8700,
      tiltDir: -1
    },
    {
      offsetX: 44 * scaleUnit,
      w: 38 * scaleUnit,
      h: 30 * scaleUnit,
      boxColor: '#b5446e',
      ribbonColor: '#ffe8a3',
      openAt: INDOOR_OFFSET + 9250,
      tiltDir: 1
    },
    {
      offsetX: 102 * scaleUnit,
      w: 40 * scaleUnit,
      h: 32 * scaleUnit,
      boxColor: '#2c5d8f',
      ribbonColor: '#ffd86b',
      openAt: INDOOR_OFFSET + 9800,
      tiltDir: 1
    }
  ];

  const giftMagic = [];
  for (let g = 0; g < gifts.length; g++) {
    const list = [];
    for (let i = 0; i < 16; i++) {
      list.push({
        dx: (Math.random() - 0.5) * 68 * scaleUnit,
        vy: 56 + Math.random() * 90,
        size: 2.5 + Math.random() * 3.4,
        delay: i * 48,
        type: i % 4 === 0 ? 'heart' : i % 2 === 0 ? 'star' : 'dot',
        color: i % 4 === 0 ? '#ff6b81' : palette[i % palette.length]
      });
    }
    giftMagic.push(list);
  }

  const starBursts = [
    {
      x: treeX,
      y: treeBaseY - treeHeight,
      start: INDOOR_OFFSET + 6400,
      count: 32,
      spread: 96 * scaleUnit,
      color: '#ffe699'
    }
  ].map((cfg) => {
    const sparks = [];
    for (let i = 0; i < cfg.count; i++) {
      const a = (Math.PI * 2 * i) / cfg.count + (Math.random() - 0.5) * 0.14;
      const spd = 25 + Math.random() * cfg.spread;
      sparks.push({ dx: Math.cos(a) * spd, dy: Math.sin(a) * spd, size: 1.5 + Math.random() * 2 });
    }
    return { x: cfg.x, y: cfg.y, start: cfg.start, color: cfg.color, sparks };
  });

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
  const fontSize = isMobile ? Math.max(36, Math.min(width * 0.118, 64)) : scaledDesktopFont;
  const textCenterY = isMobile ? height * 0.28 : height * 0.26;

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
          isStar: Math.random() < 0.2
        });
      }
    }
  }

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

  function drawHeart(x, y, size, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.scale(size / 10, size / 10);
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(-5, -2, -10, 2, 0, 10);
    ctx.bezierCurveTo(10, 2, 5, -2, 0, 3);
    ctx.closePath();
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

  function drawPerson(opts, masterAlpha, timeMs = 0) {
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
      walkPhase,
      crouch,
      facing,
      breath,
      scarfColor,
      excited,
      holdingStar
    } = opts;

    const crouchDrop = crouch * h * 0.22;
    const headR = h * 0.165;
    const torsoH = h * (0.4 - crouch * 0.08);
    const torsoW = h * 0.3;
    const legH = h * (0.31 - crouch * 0.22);

    ctx.save();
    ctx.globalAlpha = masterAlpha;
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 4, torsoW * 0.78, 5.5 * scaleUnit, 0, 0, Math.PI * 2);
    ctx.fill();

    const swing = Math.sin(walkPhase) * 6.5 * scaleUnit * (1 - crouch);
    const footLX = -torsoW * 0.24 + swing;
    const footRX = torsoW * 0.24 - swing;

    ctx.strokeStyle = pants;
    ctx.lineWidth = Math.max(4.2, torsoW * 0.25);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.2, -legH);
    ctx.lineTo(footLX, -3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(torsoW * 0.2, -legH);
    ctx.lineTo(footRX, -3);
    ctx.stroke();

    // Cozy little boots at the ends of legs
    ctx.fillStyle = '#2d1c16';
    ctx.beginPath();
    ctx.ellipse(footLX + facing * 1.8 * scaleUnit, -1.5, Math.max(3.4, torsoW * 0.2), Math.max(2.2, torsoW * 0.12), 0, 0, Math.PI * 2);
    ctx.ellipse(footRX + facing * 1.8 * scaleUnit, -1.5, Math.max(3.4, torsoW * 0.2), Math.max(2.2, torsoW * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyTop = -legH - torsoH + crouchDrop * 0.2 + breath;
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

    // Knitted holiday sweater chest band with subtle zigzag accents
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
    const handL = drawArm(-torsoW * 0.42, bodyTop + torsoH * 0.18, armLeftAngle, armLen, sweater, skin, -0.25, mitten);
    const handR = drawArm(torsoW * 0.42, bodyTop + torsoH * 0.18, armRightAngle, armLen, sweater, skin, 0.25, mitten);

    // Optional glowing Christmas topper star held up by the boy while lifted
    if (holdingStar) {
      const sx = (handL.hx + handR.hx) * 0.5;
      const sy = Math.min(handL.hy, handR.hy) - 6 * scaleUnit;
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, 20 * scaleUnit);
      halo.addColorStop(0, 'rgba(255, 236, 148, 0.9)');
      halo.addColorStop(1, 'rgba(255, 236, 148, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, 20 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
      drawStar(sx, sy, 6.2 * scaleUnit, '#fff5c4', masterAlpha);
    }

    // Cozy fluttering winter scarf when outdoors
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
      ctx.ellipse(
        -headR * 0.82,
        headY + headR * 0.38,
        headR * 0.45,
        headR * 0.95,
        0.12,
        0,
        Math.PI * 2
      );
      ctx.ellipse(
        headR * 0.82,
        headY + headR * 0.38,
        headR * 0.45,
        headR * 0.95,
        -0.12,
        0,
        Math.PI * 2
      );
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

    if (style === 'boy') {
      ctx.fillStyle = '#d93838';
      ctx.beginPath();
      ctx.moveTo(-headR * 1.02, headY - headR * 0.35);
      ctx.quadraticCurveTo(headR * 0.18, headY - headR * 2.15, headR * 1.02, headY - headR * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(headR * 0.12, headY - headR * 1.38, headR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-headR * 1.02, headY - headR * 0.5, headR * 2.04, headR * 0.28);
    }

    // Expressive eyes with natural periodic blinks & tiny specular glints
    const eyeOffset = facing * headR * 0.2;
    const blinkSeed = style === 'dad' ? 0 : style === 'mom' ? 1100 : style === 'boy' ? 2300 : 3400;
    const blinkPhase = (timeMs + blinkSeed) % 4200;
    const isBlinking = blinkPhase > 4060;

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

    ctx.restore();
  }

  function drawSnowman(x, y, elapsed, alpha) {
    const u = scaleUnit;

    // Squash-and-stretch bounce helper after landing
    function landingScale(age) {
      if (age <= 0 || age >= 380) return { sx: 1, sy: 1 };
      const p = age / 380;
      const wave = Math.sin(p * Math.PI * 2) * (1 - p) * 0.16;
      return { sx: 1 + wave, sy: 1 - wave };
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    // 1) Bottom snowball rolls in from the left and grows into place
    const baseRaw = clamp((elapsed - 650) / 850);
    if (baseRaw > 0) {
      const p = easeOutCubic(baseRaw);
      const bx = lerp(-68 * u, 0, p);
      const br = lerp(12 * u, 28 * u, p);
      const bounce = landingScale(elapsed - 1500);

      // Soft ground shadow grows with the bottom snowball
      ctx.fillStyle = 'rgba(20, 36, 68, 0.26)';
      ctx.beginPath();
      ctx.ellipse(bx, 4, 34 * u * (0.4 + 0.6 * p), 7 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(bx, -br * bounce.sy);
      ctx.scale(bounce.sx, bounce.sy);
      const bg = ctx.createRadialGradient(-br * 0.28, -br * 0.28, br * 0.1, 0, 0, br);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(1, '#dce8fa');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSnowPuff(0, -2 * u, elapsed - 1500, alpha * 0.7);
    }

    // 2) Middle snowball arcs up from the right onto the base
    const midRaw = clamp((elapsed - 1550) / 750);
    if (midRaw > 0) {
      const p = easeOutCubic(midRaw);
      const mx = lerp(58 * u, 0, p);
      const my = lerp(-18 * u, -60 * u, p) - Math.sin(p * Math.PI) * 34 * u;
      const mr = lerp(10 * u, 21 * u, p);
      const bounce = landingScale(elapsed - 2300);

      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(bounce.sx, bounce.sy);
      const mg = ctx.createRadialGradient(-mr * 0.28, -mr * 0.28, mr * 0.1, 0, 0, mr);
      mg.addColorStop(0, '#ffffff');
      mg.addColorStop(1, '#e4eefc');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSnowPuff(0, -48 * u, elapsed - 2300, alpha * 0.6);
    }

    // 3) Head snowball hops up from the left onto the torso
    const headRaw = clamp((elapsed - 2350) / 650);
    if (headRaw > 0) {
      const p = easeOutCubic(headRaw);
      const hx = lerp(-44 * u, 0, p);
      const hy = lerp(-48 * u, -90 * u, p) - Math.sin(p * Math.PI) * 38 * u;
      const hr = lerp(8 * u, 15 * u, p);
      const bounce = landingScale(elapsed - 3000);

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(bounce.sx, bounce.sy);
      const hg = ctx.createRadialGradient(-hr * 0.28, -hr * 0.28, hr * 0.1, 0, 0, hr);
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(1, '#edf4ff');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, 0, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSnowPuff(0, -78 * u, elapsed - 3000, alpha * 0.55);
    }

    // 4) Stick arms grow outward from the torso
    const armRaw = clamp((elapsed - 3050) / 320);
    if (armRaw > 0) {
      const p = easeOutBack(armRaw);
      ctx.strokeStyle = '#5c3b28';
      ctx.lineWidth = 3 * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18 * u, -62 * u);
      ctx.lineTo(lerp(-18 * u, -42 * u, p), lerp(-62 * u, -76 * u, p));
      ctx.moveTo(18 * u, -62 * u);
      ctx.lineTo(lerp(18 * u, 42 * u, p), lerp(-62 * u, -76 * u, p));
      ctx.stroke();
    }

    // 5) Scarf wraps across the neck, then the tail drops down
    const scarfWrap = easeOutCubic(clamp((elapsed - 3200) / 280));
    if (scarfWrap > 0) {
      ctx.fillStyle = '#d93838';
      roundedRect(-15 * u, -78 * u, 30 * u * scarfWrap, 8 * u, 3 * u);
      ctx.fill();
      const tailDrop = easeOutBack(clamp((elapsed - 3400) / 240));
      if (tailDrop > 0) {
        ctx.fillRect(6 * u, -74 * u, 7 * u, 18 * u * Math.max(0, tailDrop));
      }
    }

    // 6) Buttons pop in one by one
    const btn1 = easeOutBack(clamp((elapsed - 3350) / 200));
    const btn2 = easeOutBack(clamp((elapsed - 3490) / 200));
    ctx.fillStyle = '#212630';
    if (btn1 > 0) {
      ctx.beginPath();
      ctx.arc(0, -64 * u, Math.max(0.2, 2.3 * u * btn1), 0, Math.PI * 2);
      ctx.fill();
    }
    if (btn2 > 0) {
      ctx.beginPath();
      ctx.arc(0, -54 * u, Math.max(0.2, 2.3 * u * btn2), 0, Math.PI * 2);
      ctx.fill();
    }

    // 7) Eyes pop in one after another
    const eyeL = easeOutBack(clamp((elapsed - 3520) / 180));
    const eyeR = easeOutBack(clamp((elapsed - 3640) / 180));
    if (eyeL > 0) {
      ctx.beginPath();
      ctx.arc(-5 * u, -93 * u, Math.max(0.2, 2 * u * eyeL), 0, Math.PI * 2);
      ctx.fill();
    }
    if (eyeR > 0) {
      ctx.beginPath();
      ctx.arc(5 * u, -93 * u, Math.max(0.2, 2 * u * eyeR), 0, Math.PI * 2);
      ctx.fill();
    }

    // 8) Carrot nose slides out playfully
    const noseT = easeOutBack(clamp((elapsed - 3680) / 240));
    if (noseT > 0) {
      ctx.fillStyle = '#ff8c3a';
      ctx.beginPath();
      ctx.moveTo(0, -89 * u);
      ctx.lineTo(13 * u * Math.max(0.05, noseT), -86 * u);
      ctx.lineTo(0, -84 * u);
      ctx.closePath();
      ctx.fill();
    }

    // 9) Top hat drops gently from above with a slight wobble
    const hatRaw = clamp((elapsed - 3740) / 380);
    if (hatRaw > 0) {
      const p = easeOutBack(hatRaw);
      const hatOffsetY = lerp(-42 * u, 0, clamp(p, 0, 1.08));
      const tilt = (1 - easeOutCubic(hatRaw)) * -0.28 + Math.sin(clamp((elapsed - 4080) / 320) * Math.PI * 2) * (1 - clamp((elapsed - 4080) / 320)) * 0.08;

      ctx.save();
      ctx.translate(0, -104 * u + hatOffsetY);
      ctx.rotate(tilt);
      ctx.fillStyle = '#1b202b';
      ctx.fillRect(-16 * u, 0, 32 * u, 4 * u);
      ctx.fillRect(-11 * u, -20 * u, 22 * u, 20 * u);
      ctx.fillStyle = '#d93838';
      ctx.fillRect(-11 * u, -4 * u, 22 * u, 4 * u);
      ctx.restore();

      if (elapsed > 4060 && elapsed < 4650) {
        const sp = 1 - (elapsed - 4060) / 590;
        drawStar(0, -126 * u, 5.5 * u, '#ffe699', sp * alpha);
      }
    }

    ctx.restore();
  }

  function drawSnowballThrow(sx, sy, ex, ey, t, alpha) {
    if (t <= 0 || t >= 1) return;
    const x = lerp(sx, ex, t);
    const y = lerp(sy, ey, t) - Math.sin(t * Math.PI) * 58 * scaleUnit;
    ctx.save();
    // Soft icy motion trail behind the flying snowball
    for (let k = 1; k <= 3; k++) {
      const pt = Math.max(0, t - k * 0.045);
      const tx = lerp(sx, ex, pt);
      const ty = lerp(sy, ey, pt) - Math.sin(pt * Math.PI) * 58 * scaleUnit;
      ctx.globalAlpha = alpha * (0.38 - k * 0.1);
      ctx.fillStyle = '#d8ebff';
      ctx.beginPath();
      ctx.arc(tx, ty, (5.2 - k * 1.1) * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 5.2 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnowPuff(x, y, age, alpha) {
    if (age <= 0 || age >= 450) return;
    const p = age / 450;
    ctx.save();
    ctx.globalAlpha = (1 - p) * alpha * 0.85;
    ctx.fillStyle = '#f2f7ff';
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      const d = p * 22 * scaleUnit;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, (3.2 - p * 2) * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOutdoorScene(elapsed, timeMs, masterAlpha) {
    if (masterAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    skyGrad.addColorStop(0, '#071127');
    skyGrad.addColorStop(0.6, '#13264d');
    skyGrad.addColorStop(1, '#253f6b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Dual-ribbon aurora borealis shimmer
    const auroraGrad = ctx.createLinearGradient(0, height * 0.05, 0, height * 0.3);
    auroraGrad.addColorStop(0, 'rgba(56, 214, 174, 0)');
    auroraGrad.addColorStop(0.5, 'rgba(56, 214, 174, 0.12)');
    auroraGrad.addColorStop(0.75, 'rgba(130, 170, 255, 0.08)');
    auroraGrad.addColorStop(1, 'rgba(56, 214, 174, 0)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.23);
    for (let i = 0; i <= 16; i++) {
      const px = (i / 16) * width;
      const py = height * 0.2 + Math.sin(i * 0.62 + timeMs * 0.0006) * 24;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(width, height * 0.05);
    ctx.lineTo(0, height * 0.05);
    ctx.closePath();
    ctx.fill();

    const auroraGrad2 = ctx.createLinearGradient(0, height * 0.08, 0, height * 0.26);
    auroraGrad2.addColorStop(0, 'rgba(148, 122, 255, 0)');
    auroraGrad2.addColorStop(0.55, 'rgba(104, 232, 204, 0.08)');
    auroraGrad2.addColorStop(1, 'rgba(148, 122, 255, 0)');
    ctx.fillStyle = auroraGrad2;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.18);
    for (let i = 0; i <= 14; i++) {
      const px = (i / 14) * width;
      const py = height * 0.15 + Math.cos(i * 0.72 + timeMs * 0.00048) * 18;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(width, height * 0.06);
    ctx.lineTo(0, height * 0.06);
    ctx.closePath();
    ctx.fill();

    // Subtle shooting stars in the winter sky
    const shoots = [
      { start: 1900, dur: 950, sx: 0.72, sy: 0.11, dx: -0.22, dy: 0.09 },
      { start: 6700, dur: 850, sx: 0.62, sy: 0.08, dx: -0.18, dy: 0.08 }
    ];
    for (let i = 0; i < shoots.length; i++) {
      const sh = shoots[i];
      const p = (elapsed - sh.start) / sh.dur;
      if (p > 0 && p < 1) {
        const hx = (sh.sx + sh.dx * p) * width;
        const hy = (sh.sy + sh.dy * p) * height;
        const tx = hx - sh.dx * width * 0.26 * (1 - p * 0.35);
        const ty = hy - sh.dy * height * 0.26 * (1 - p * 0.35);
        const fade = Math.sin(p * Math.PI);
        const sg = ctx.createLinearGradient(hx, hy, tx, ty);
        sg.addColorStop(0, `rgba(255, 250, 232, ${0.95 * fade})`);
        sg.addColorStop(1, 'rgba(255, 250, 232, 0)');
        ctx.save();
        ctx.globalAlpha = masterAlpha;
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (let i = 0; i < outdoorStars.length; i++) {
      const s = outdoorStars[i];
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(timeMs * s.speed + s.phase));
      const a = twinkle * masterAlpha * 0.9;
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

    ctx.globalAlpha = masterAlpha;
    const mx = isMobile ? width * 0.18 : width * 0.16;
    const my = height * 0.16;
    const mr = isMobile ? 22 : 30;
    const mGlow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.8);
    mGlow.addColorStop(0, 'rgba(255, 244, 204, 0.34)');
    mGlow.addColorStop(1, 'rgba(255, 244, 204, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d1';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1c3b';
    ctx.beginPath();
    ctx.arc(mx + mr * 0.38, my - mr * 0.2, mr * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Distant moonlit snowy mountains for depth
    ctx.fillStyle = '#0f203d';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width * 0.14, floorY - height * 0.16);
    ctx.lineTo(width * 0.28, floorY - height * 0.07);
    ctx.lineTo(width * 0.44, floorY - height * 0.19);
    ctx.lineTo(width * 0.6, floorY - height * 0.08);
    ctx.lineTo(width * 0.78, floorY - height * 0.15);
    ctx.lineTo(width, floorY - height * 0.05);
    ctx.lineTo(width, floorY);
    ctx.closePath();
    ctx.fill();

    // Soft snow-capped ridges on the distant peaks
    ctx.strokeStyle = 'rgba(220, 236, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, floorY - height * 0.095);
    ctx.lineTo(width * 0.14, floorY - height * 0.16);
    ctx.lineTo(width * 0.2, floorY - height * 0.115);
    ctx.moveTo(width * 0.37, floorY - height * 0.125);
    ctx.lineTo(width * 0.44, floorY - height * 0.19);
    ctx.lineTo(width * 0.51, floorY - height * 0.13);
    ctx.stroke();

    // Layered pine silhouettes with subtle snow dusting
    for (let i = 0; i < outdoorPines.length; i++) {
      const p = outdoorPines[i];
      ctx.fillStyle = '#0d1d34';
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

      // Snow tip on top of each pine
      ctx.fillStyle = 'rgba(232, 244, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.h);
      ctx.lineTo(p.x - p.w * 0.24, p.y - p.h * 0.72);
      ctx.lineTo(p.x + p.w * 0.24, p.y - p.h * 0.72);
      ctx.closePath();
      ctx.fill();
    }

    const groundGrad = ctx.createLinearGradient(0, floorY - 12, 0, height);
    groundGrad.addColorStop(0, '#f2f7ff');
    groundGrad.addColorStop(0.28, '#cadcf5');
    groundGrad.addColorStop(1, '#84a2cb');
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, floorY);
    ctx.quadraticCurveTo(width * 0.3, floorY - 22, width * 0.65, floorY - 4);
    ctx.quadraticCurveTo(width * 0.85, floorY + 8, width, floorY - 10);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Subtle moonlight sheen along the snow ridge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.quadraticCurveTo(width * 0.3, floorY - 22, width * 0.65, floorY - 4);
    ctx.quadraticCurveTo(width * 0.85, floorY + 8, width, floorY - 10);
    ctx.stroke();

    const houseW = isMobile ? width * 0.42 : Math.min(width * 0.26, 280);
    const houseH = houseW * 0.66;
    const houseX = width - houseW - (isMobile ? width * 0.04 : width * 0.07);
    const houseY = floorY - houseH + 12;

    const doorOpenT =
      elapsed < 7600
        ? 0
        : elapsed < 9900
          ? easeOutCubic(clamp((elapsed - 7600) / 550))
          : 1 - easeInCubic(clamp((elapsed - 9900) / 500));

    ctx.fillStyle = '#2d1c1b';
    ctx.fillRect(houseX + houseW * 0.72, houseY - houseH * 0.42, houseW * 0.12, houseH * 0.36);

    for (let s = 0; s < 3; s++) {
      const st = (timeMs * 0.00045 + s / 3) % 1;
      const sx = houseX + houseW * 0.78 + Math.sin(st * 6) * 8;
      const sy = houseY - houseH * 0.45 - st * 44;
      ctx.globalAlpha = (1 - st) * 0.28 * masterAlpha;
      ctx.fillStyle = '#e8f0fc';
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + st * 9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = masterAlpha;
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

    // Magical silhouette of Santa's sleigh gliding across the moonlit winter sky
    const sleighT = clamp((elapsed - 2600) / 5600);
    if (sleighT > 0 && sleighT < 1) {
      const sFade = Math.sin(sleighT * Math.PI);
      const slX = lerp(-90, width + 110, sleighT);
      const slY = height * (isMobile ? 0.21 : 0.17) - Math.sin(sleighT * Math.PI) * 34;
      const su = isMobile ? 0.65 : 0.85;

      // Golden stardust wake trailing behind the sleigh
      for (let t = 1; t <= 12; t++) {
        const tx = slX - t * 13 * su;
        const ty = slY + Math.sin(timeMs * 0.01 + t * 0.9) * 4 * su + t * 0.8 * su;
        const ta = (1 - t / 13) * 0.68 * sFade * masterAlpha;
        drawStar(tx, ty, (2.2 - t * 0.12) * su, t % 2 === 0 ? '#ffe599' : '#fff8dc', ta);
      }

      ctx.save();
      ctx.globalAlpha = 0.86 * sFade * masterAlpha;
      ctx.translate(slX, slY);
      ctx.scale(su, su);
      ctx.fillStyle = '#070f22';
      ctx.strokeStyle = '#070f22';
      // Sleigh body & curved runner
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.lineTo(-18, -6);
      ctx.lineTo(-4, -2);
      ctx.lineTo(4, -7);
      ctx.lineTo(10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-28, 8);
      ctx.quadraticCurveTo(0, 10, 14, 5);
      ctx.stroke();
      // Santa & gift sack silhouette
      ctx.beginPath();
      ctx.arc(-8, -9, 5.5, 0, Math.PI * 2);
      ctx.arc(-17, -7, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Reins + two leaping reindeer silhouettes
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, -2);
      ctx.lineTo(48, -5);
      ctx.stroke();
      const deerX = [26, 46];
      for (let d = 0; d < deerX.length; d++) {
        const dx = deerX[d];
        const bob = Math.sin(timeMs * 0.014 + d * 1.8) * 2.5;
        ctx.fillStyle = '#070f22';
        ctx.beginPath();
        ctx.ellipse(dx, -2 + bob, 6.5, 3, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dx + 6, -6 + bob, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Tiny glowing red Rudolph nose!
      const rGlow = ctx.createRadialGradient(55, -6, 0.5, 55, -6, 7);
      rGlow.addColorStop(0, 'rgba(255, 72, 72, 0.95)');
      rGlow.addColorStop(1, 'rgba(255, 72, 72, 0)');
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(55, -6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff4d4d';
      ctx.beginPath();
      ctx.arc(55, -6, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = '#eef5ff';
    ctx.lineWidth = 10 * scaleUnit;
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
      const ly = houseY + 5 + Math.sin(f * Math.PI * 4) * 2.5;
      const tw = 0.55 + 0.45 * Math.sin(timeMs * 0.007 + i * 1.2);
      const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, 6.5 * scaleUnit);
      lg.addColorStop(0, eaveColors[i % eaveColors.length]);
      lg.addColorStop(1, 'rgba(255, 224, 140, 0)');
      ctx.save();
      ctx.globalAlpha = masterAlpha * tw * 0.9;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 6.5 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const winSize = houseW * 0.18;
    const winPositions = [houseX + houseW * 0.12, houseX + houseW * 0.68];
    for (let w = 0; w < winPositions.length; w++) {
      const wx = winPositions[w];
      const wy = houseY + houseH * 0.28;
      const wGlow = ctx.createRadialGradient(
        wx + winSize / 2,
        wy + winSize / 2,
        2,
        wx + winSize / 2,
        wy + winSize / 2,
        winSize * 1.5
      );
      wGlow.addColorStop(0, 'rgba(255, 212, 118, 0.36)');
      wGlow.addColorStop(1, 'rgba(255, 212, 118, 0)');
      ctx.fillStyle = wGlow;
      ctx.beginPath();
      ctx.arc(wx + winSize / 2, wy + winSize / 2, winSize * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd573';
      roundedRect(wx, wy, winSize, winSize, 3);
      ctx.fill();
      ctx.strokeStyle = '#472d22';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx + winSize / 2, wy);
      ctx.lineTo(wx + winSize / 2, wy + winSize);
      ctx.moveTo(wx, wy + winSize / 2);
      ctx.lineTo(wx + winSize, wy + winSize / 2);
      ctx.stroke();
    }

    const doorW = houseW * 0.2;
    const doorH = houseH * 0.56;
    const doorX = houseX + houseW * 0.4;
    const doorY = houseY + houseH - doorH;

    if (doorOpenT > 0.02) {
      const spill = ctx.createRadialGradient(
        doorX + doorW / 2,
        doorY + doorH * 0.65,
        8,
        doorX + doorW / 2,
        floorY + 12,
        houseW * 0.72
      );
      spill.addColorStop(0, `rgba(255, 214, 120, ${0.65 * doorOpenT})`);
      spill.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(doorX + doorW / 2, floorY + 12, houseW * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = doorOpenT > 0.02 ? '#ffe094' : '#3a2219';
    roundedRect(doorX, doorY, doorW, doorH, 3);
    ctx.fill();

    const panelW = doorW * (1 - doorOpenT * 0.85);
    ctx.fillStyle = '#3a2219';
    ctx.fillRect(doorX + doorW - panelW, doorY, panelW, doorH);

    // Warm glowing porch lantern beside the front door
    const lanternX = doorX - 8 * scaleUnit;
    const lanternY = doorY + doorH * 0.22;
    const lFlicker = 0.88 + 0.12 * Math.sin(timeMs * 0.011);
    const lGlow = ctx.createRadialGradient(lanternX, lanternY, 1, lanternX, lanternY, 24 * scaleUnit);
    lGlow.addColorStop(0, `rgba(255, 212, 118, ${0.58 * lFlicker})`);
    lGlow.addColorStop(1, 'rgba(255, 212, 118, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 24 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291710';
    ctx.fillRect(lanternX - 3.5 * scaleUnit, lanternY - 4.5 * scaleUnit, 7 * scaleUnit, 9 * scaleUnit);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(lanternX - 2 * scaleUnit, lanternY - 3 * scaleUnit, 4 * scaleUnit, 6 * scaleUnit);

    // Draw mom stepping gently into the warm doorway, waving & beckoning the family inside
    if (doorOpenT > 0.2) {
      const momAlpha = masterAlpha * clamp((doorOpenT - 0.15) / 0.35);
      const momX = doorX + doorW * 0.44 - doorOpenT * 6 * scaleUnit;
      const momY = floorY + 10;
      const momH = 98 * scaleUnit;
      const waveCycle = Math.sin(timeMs * 0.0095);
      // Clear "come inside" beckoning arc (sweeps up toward the family and back toward the door)
      const beckonAngle = -2.25 + waveCycle * 0.52;

      drawPerson(
        {
          x: momX,
          y: momY,
          h: momH,
          sweater: '#f0e2c8',
          pants: '#283e36',
          hair: '#5c3622',
          skin: '#f4ceb0',
          style: 'mom',
          armLeftAngle: beckonAngle,
          armRightAngle: 0.28,
          walkPhase: 0,
          crouch: 0,
          facing: -1,
          breath: Math.sin(timeMs * 0.004) * 1.4
        },
        momAlpha,
        timeMs
      );

      // Subtle warm beckoning arc lines next to mom's waving hand so the gesture reads clearly
      if (elapsed >= 7750 && elapsed < 9650) {
        const arcPulse = 0.35 + 0.65 * Math.abs(Math.sin(timeMs * 0.0095));
        ctx.save();
        ctx.globalAlpha = momAlpha * arcPulse * 0.8;
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 1.8 * scaleUnit;
        ctx.lineCap = 'round';
        const hx = momX - 28 * scaleUnit;
        const hy = momY - momH * 0.72;
        ctx.beginPath();
        ctx.arc(hx, hy, 9 * scaleUnit, -Math.PI * 0.9, -Math.PI * 0.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx - 4 * scaleUnit, hy - 3 * scaleUnit, 14 * scaleUnit, -Math.PI * 0.92, -Math.PI * 0.38);
        ctx.stroke();
        ctx.restore();
      }
    }

    const snowmanX = isMobile ? width * 0.26 : width * 0.32;
    drawSnowman(snowmanX, floorY + 8, elapsed, masterAlpha);

    const goHomeT = easeInOutCubic(clamp((elapsed - 8150) / 1850));
    const fightPhase = elapsed >= 4500 && elapsed < 7800;
    const walkOut = elapsed >= 8150 && elapsed < 10000;
    const dadWalkBuild = elapsed >= 1400 && elapsed < 3600;
    const doorCenterX = doorX + doorW * 0.5;

    const dadX = walkOut
      ? lerp(snowmanX - 58 * scaleUnit, doorCenterX - 8, goHomeT)
      : snowmanX - (dadWalkBuild ? 52 : 58) * scaleUnit;
    const boyX = walkOut
      ? lerp(snowmanX + 68 * scaleUnit, doorCenterX + 4, goHomeT)
      : fightPhase
        ? snowmanX + 68 * scaleUnit + Math.sin(timeMs * 0.008) * 6 * scaleUnit
        : snowmanX + 54 * scaleUnit;
    const girlX = walkOut
      ? lerp(snowmanX - 118 * scaleUnit, doorCenterX - 18, goHomeT)
      : fightPhase
        ? snowmanX - 118 * scaleUnit + Math.sin(timeMs * 0.0085 + 1) * 6 * scaleUnit
        : snowmanX - 96 * scaleUnit;

    const outsidePeopleAlpha = masterAlpha * (1 - clamp((elapsed - 9550) / 450));
    const outWalkCycle = walkOut || dadWalkBuild ? timeMs * 0.011 : 0;

    drawPerson(
      {
        x: dadX,
        y: floorY + 10,
        h: 120 * scaleUnit,
        sweater: '#b83232',
        pants: '#23314a',
        hair: '#3e2723',
        skin: '#f2c9a8',
        style: 'dad',
        armLeftAngle: 0.25,
        armRightAngle:
          elapsed < 4200
            ? 1.55 + Math.sin(timeMs * 0.009) * 0.25
            : fightPhase
              ? 1.2 + Math.sin(timeMs * 0.012) * 0.3
              : 0.28,
        walkPhase: outWalkCycle,
        crouch: 0,
        facing: 1,
        breath: Math.sin(timeMs * 0.003) * scaleUnit,
        scarfColor: '#ffd86b'
      },
      outsidePeopleAlpha,
      timeMs
    );

    drawPerson(
      {
        x: boyX,
        y: floorY + 10 - (fightPhase ? Math.abs(Math.sin(timeMs * 0.01)) * 6 * scaleUnit : 0),
        h: 74 * scaleUnit,
        sweater: '#2e7d5b',
        pants: '#283b5c',
        hair: '#4a2f1e',
        skin: '#f6d5bc',
        style: 'boy',
        armLeftAngle: fightPhase ? -1.8 + Math.sin(timeMs * 0.014) * 0.5 : -0.35,
        armRightAngle: fightPhase ? 1.8 : 0.3,
        walkPhase: outWalkCycle + 1.5,
        crouch: 0,
        facing: walkOut ? 1 : -1,
        breath: 0,
        scarfColor: '#d93838',
        excited: fightPhase
      },
      outsidePeopleAlpha,
      timeMs
    );

    drawPerson(
      {
        x: girlX,
        y: floorY + 10 - (fightPhase ? Math.abs(Math.sin(timeMs * 0.01 + 1.2)) * 6 * scaleUnit : 0),
        h: 70 * scaleUnit,
        sweater: '#b5446e',
        pants: '#3b2b4a',
        hair: '#693c24',
        skin: '#f7d8c2',
        style: 'girl',
        armLeftAngle: -0.28,
        armRightAngle: fightPhase ? 1.8 - Math.sin(timeMs * 0.014) * 0.5 : 0.45,
        walkPhase: outWalkCycle + 2.4,
        crouch: 0,
        facing: 1,
        breath: 0,
        scarfColor: '#ffe599',
        excited: fightPhase
      },
      outsidePeopleAlpha,
      timeMs
    );

    if (fightPhase) {
      const throw1 = (elapsed - 4700) / 850;
      const throw2 = (elapsed - 5750) / 850;
      const throw3 = (elapsed - 6750) / 850;
      const boyHandY = floorY - 36 * scaleUnit;
      const girlHandY = floorY - 34 * scaleUnit;

      drawSnowballThrow(boyX - 8, boyHandY, girlX + 6, girlHandY, throw1, masterAlpha);
      drawSnowPuff(girlX + 6, girlHandY, elapsed - 5550, masterAlpha);

      drawSnowballThrow(girlX + 8, girlHandY, boyX - 6, boyHandY, throw2, masterAlpha);
      drawSnowPuff(boyX - 6, boyHandY, elapsed - 6600, masterAlpha);

      drawSnowballThrow(boyX - 8, boyHandY, girlX + 6, girlHandY, throw3, masterAlpha);
      drawSnowPuff(girlX + 6, girlHandY, elapsed - 7600, masterAlpha);
    }

    for (let i = 0; i < outdoorSnow.length; i++) {
      const f = outdoorSnow[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(timeMs * 0.001 + f.drift) * 0.28;
      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.globalAlpha = f.alpha * masterAlpha;
      ctx.fillStyle = '#f2f7ff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft out-of-focus foreground snow bokeh for dreamy depth
    for (let i = 0; i < bokehFlakes.length; i++) {
      const b = bokehFlakes[i];
      b.y += b.vy;
      b.x += b.vx + Math.sin(timeMs * 0.0008 + b.drift) * 0.25;
      if (b.y > height + b.r) {
        b.y = -b.r;
        b.x = Math.random() * width;
      }
      const bg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      bg.addColorStop(0, `rgba(230, 244, 255, ${b.alpha * 1.4})`);
      bg.addColorStop(1, 'rgba(230, 244, 255, 0)');
      ctx.globalAlpha = masterAlpha;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawRoom(timeMs, masterAlpha) {
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#181e33');
    wallGrad.addColorStop(0.55, '#2b2131');
    wallGrad.addColorStop(1, '#412d29');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, floorY);

    // Subtle vertical wallpaper stripes for cozy warmth
    ctx.fillStyle = 'rgba(255, 224, 180, 0.025)';
    const stripeW = Math.max(26, width / 38);
    for (let sx = 0; sx < width; sx += stripeW * 2) {
      ctx.fillRect(sx, 0, stripeW, floorY);
    }

    // Festive overhead string light swag framing the top of the room
    const swagCount = isMobile ? 12 : 22;
    const swagSag = isMobile ? 28 : 42;
    ctx.save();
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
      const bulbColor = swagColors[i % swagColors.length];
      const bg = ctx.createRadialGradient(sx, sy + 4, 1, sx, sy + 4, 14 * scaleUnit);
      bg.addColorStop(0, bulbColor);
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
    ctx.restore();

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

    const winW = isMobile ? width * 0.26 : Math.min(width * 0.16, 190);
    const winH = winW * 1.18;
    const winX = isMobile ? width * 0.05 : Math.max(36, width * 0.075);
    const winY = floorY - treeHeight * 0.94;

    ctx.fillStyle = '#0c162d';
    roundedRect(winX, winY, winW, winH, 8);
    ctx.fill();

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

    ctx.fillStyle = '#dce8fa';
    ctx.beginPath();
    ctx.moveTo(winX, winY + winH);
    ctx.quadraticCurveTo(winX + winW * 0.5, winY + winH * 0.78, winX + winW, winY + winH * 0.88);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < windowSnow.length; i++) {
      const s = windowSnow[i];
      const sx = winX + ((s.x + Math.sin(timeMs * 0.001 + s.drift) * 0.03 + 1) % 1) * winW;
      const sy = winY + ((s.y + timeMs * 0.00018 * (0.6 + s.vy * 4)) % 1) * winH;
      ctx.globalAlpha = masterAlpha * 0.82;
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

    // Soft volumetric moonlight beam slanting through the frosted window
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

    // Warm burgundy drapes framing the window
    ctx.fillStyle = '#6d1f2d';
    roundedRect(winX - 18 * scaleUnit, winY - 6 * scaleUnit, 20 * scaleUnit, winH + 14 * scaleUnit, 4 * scaleUnit);
    ctx.fill();
    roundedRect(winX + winW - 2 * scaleUnit, winY - 6 * scaleUnit, 20 * scaleUnit, winH + 14 * scaleUnit, 4 * scaleUnit);
    ctx.fill();
    // Subtle curtain rod & golden tiebacks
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

    // Potted festive poinsettia plant near the left wall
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
      ctx.ellipse(
        potX + Math.cos(a) * 6.5 * scaleUnit,
        potY - 34 * scaleUnit + Math.sin(a) * 4.5 * scaleUnit,
        6 * scaleUnit,
        3.2 * scaleUnit,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#ffd86b';
    ctx.beginPath();
    ctx.arc(potX, potY - 34 * scaleUnit, 2.2 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();

    const candleX = winX + winW * 0.25;
    const candleY = winY + winH - 2;
    ctx.fillStyle = '#fff5e1';
    ctx.fillRect(candleX - 4 * scaleUnit, candleY - 18 * scaleUnit, 8 * scaleUnit, 18 * scaleUnit);
    const flicker = 0.85 + 0.15 * Math.sin(timeMs * 0.012);
    const cGlow = ctx.createRadialGradient(
      candleX,
      candleY - 22 * scaleUnit,
      1,
      candleX,
      candleY - 22 * scaleUnit,
      28 * scaleUnit
    );
    cGlow.addColorStop(0, `rgba(255, 200, 90, ${0.48 * flicker})`);
    cGlow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = cGlow;
    ctx.beginPath();
    ctx.arc(candleX, candleY - 22 * scaleUnit, 28 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd86b';
    ctx.beginPath();
    ctx.ellipse(
      candleX,
      candleY - 22 * scaleUnit,
      3 * scaleUnit,
      5.5 * scaleUnit * flicker,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (!isMobile) {
      const fpW = Math.min(width * 0.18, 210);
      const fpH = fpW * 0.78;
      const fpX = Math.min(width - fpW - 36, width * 0.765);
      const fpY = floorY - fpH;

      const firePulse = 0.84 + 0.16 * Math.sin(timeMs * 0.011);
      const fireLight = ctx.createRadialGradient(
        fpX + fpW / 2,
        fpY + fpH * 0.72,
        10,
        fpX + fpW / 2,
        fpY + fpH * 0.72,
        fpW * 1.55
      );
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
      ctx.arc(wreathX - 16 * scaleUnit, wreathY - 12 * scaleUnit, 2.8 * scaleUnit, 0, Math.PI * 2);
      ctx.arc(wreathX + 16 * scaleUnit, wreathY - 12 * scaleUnit, 2.8 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6e322a';
      roundedRect(fpX, fpY, fpW, fpH, 6);
      ctx.fill();

      ctx.fillStyle = '#4a2f22';
      roundedRect(fpX - 14, fpY - 12 * scaleUnit, fpW + 28, 16 * scaleUnit, 4);
      ctx.fill();

      // Framed festive winter painting between the window and tree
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

      // Cozy plush armchair & side table with steaming hot cocoa on the left
      const chairX = winX + winW * 0.82;
      const chairY = floorY;
      if (chairX + 65 * scaleUnit < treeX - treeHalfW * 0.85) {
        // Armchair back & seat
        ctx.fillStyle = '#6f2431';
        roundedRect(chairX - 30 * scaleUnit, chairY - 62 * scaleUnit, 60 * scaleUnit, 42 * scaleUnit, 10 * scaleUnit);
        ctx.fill();
        ctx.fillStyle = '#8b2f3e';
        roundedRect(chairX - 34 * scaleUnit, chairY - 34 * scaleUnit, 68 * scaleUnit, 24 * scaleUnit, 8 * scaleUnit);
        ctx.fill();
        // Armrests & wooden legs
        ctx.fillStyle = '#5c1d28';
        roundedRect(chairX - 38 * scaleUnit, chairY - 40 * scaleUnit, 12 * scaleUnit, 28 * scaleUnit, 5 * scaleUnit);
        ctx.fill();
        roundedRect(chairX + 26 * scaleUnit, chairY - 40 * scaleUnit, 12 * scaleUnit, 28 * scaleUnit, 5 * scaleUnit);
        ctx.fill();
        ctx.fillStyle = '#3b2419';
        ctx.fillRect(chairX - 24 * scaleUnit, chairY - 10 * scaleUnit, 5 * scaleUnit, 12 * scaleUnit);
        ctx.fillRect(chairX + 19 * scaleUnit, chairY - 10 * scaleUnit, 5 * scaleUnit, 12 * scaleUnit);
        // Cozy folded pillow
        ctx.fillStyle = '#e7cf9c';
        roundedRect(chairX - 18 * scaleUnit, chairY - 46 * scaleUnit, 24 * scaleUnit, 16 * scaleUnit, 4 * scaleUnit);
        ctx.fill();

        // Small wooden side table with a steaming mug of hot cocoa
        const tblX = chairX + 56 * scaleUnit;
        ctx.fillStyle = '#4f3224';
        ctx.fillRect(tblX - 16 * scaleUnit, chairY - 28 * scaleUnit, 32 * scaleUnit, 4 * scaleUnit);
        ctx.fillRect(tblX - 3 * scaleUnit, chairY - 24 * scaleUnit, 6 * scaleUnit, 24 * scaleUnit);
        ctx.fillRect(tblX - 12 * scaleUnit, chairY - 3 * scaleUnit, 24 * scaleUnit, 3 * scaleUnit);
        // Mug
        ctx.fillStyle = '#d94d4d';
        roundedRect(tblX - 5 * scaleUnit, chairY - 37 * scaleUnit, 10 * scaleUnit, 9 * scaleUnit, 2);
        ctx.fill();
        // Gentle rising steam wisps
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 246, 232, 0.42)';
        ctx.lineWidth = 1.4;
        for (let st = 0; st < 2; st++) {
          const sp = (timeMs * 0.0007 + st * 0.5) % 1;
          ctx.globalAlpha = (1 - sp) * 0.55 * masterAlpha;
          ctx.beginPath();
          ctx.arc(tblX - 2 * scaleUnit + st * 4 * scaleUnit + Math.sin(sp * 6) * 2, chairY - 40 * scaleUnit - sp * 14 * scaleUnit, 2.2, 0, Math.PI);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Vintage round wall clock to the upper-left of the fireplace
      const clkX = fpX - 34 * scaleUnit;
      const clkY = fpY - 42 * scaleUnit;
      if (clkX > treeX + treeHalfW * 0.9) {
        const cr = 18 * scaleUnit;
        ctx.fillStyle = '#3b2419';
        ctx.beginPath();
        ctx.arc(clkX, clkY, cr + 3 * scaleUnit, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f6ebd2';
        ctx.beginPath();
        ctx.arc(clkX, clkY, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b1e16';
        ctx.lineWidth = 1.6 * scaleUnit;
        ctx.beginPath();
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + cr * 0.48, clkY - cr * 0.2);
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX, clkY - cr * 0.68);
        ctx.stroke();
      }

      // Festive garland drape across the fireplace mantel + tiny lit taper candles & framed photo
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
      // Small framed family photo on the mantel
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(fpX + fpW * 0.42, mantelY - 22 * scaleUnit, 22 * scaleUnit, 22 * scaleUnit);
      ctx.fillStyle = '#2d3f5e';
      ctx.fillRect(fpX + fpW * 0.42 + 2.5 * scaleUnit, mantelY - 19.5 * scaleUnit, 17 * scaleUnit, 17 * scaleUnit);
      ctx.fillStyle = '#f4ceb0';
      ctx.beginPath();
      ctx.arc(fpX + fpW * 0.42 + 8 * scaleUnit, mantelY - 12 * scaleUnit, 2.5 * scaleUnit, 0, Math.PI * 2);
      ctx.arc(fpX + fpW * 0.42 + 14 * scaleUnit, mantelY - 12 * scaleUnit, 2.5 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();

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
      ctx.quadraticCurveTo(
        fpX + fpW / 2 - 8 * scaleUnit,
        floorY - flameH * 1.15,
        fpX + fpW / 2,
        floorY - flameH
      );
      ctx.quadraticCurveTo(
        fpX + fpW / 2 + 12 * scaleUnit,
        floorY - flameH * 1.12,
        fpX + fpW / 2 + 22 * scaleUnit,
        floorY - 4
      );
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd86b';
      ctx.beginPath();
      ctx.moveTo(fpX + fpW / 2 - 12 * scaleUnit, floorY - 4);
      ctx.quadraticCurveTo(
        fpX + fpW / 2,
        floorY - flameH * 0.72,
        fpX + fpW / 2 + 12 * scaleUnit,
        floorY - 4
      );
      ctx.closePath();
      ctx.fill();

      // Soft rising embers from the fireplace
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

      ctx.fillStyle = '#3d2218';
      roundedRect(
        fpX + fpW / 2 - 26 * scaleUnit,
        floorY - 10 * scaleUnit,
        52 * scaleUnit,
        9 * scaleUnit,
        4
      );
      ctx.fill();

      const stockingColors = ['#c0392b', '#1e7a5a', '#b5446e', '#2c5d8f'];
      for (let i = 0; i < stockingColors.length; i++) {
        const sx = fpX + fpW * (0.18 + i * 0.21);
        const sy = fpY + 4 * scaleUnit;
        ctx.fillStyle = stockingColors[i];
        ctx.fillRect(sx - 5.5 * scaleUnit, sy, 11 * scaleUnit, 20 * scaleUnit);
        ctx.beginPath();
        ctx.ellipse(
          sx + 3.5 * scaleUnit,
          sy + 20 * scaleUnit,
          8 * scaleUnit,
          5 * scaleUnit,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = '#fff5e6';
        ctx.fillRect(sx - 6.5 * scaleUnit, sy, 13 * scaleUnit, 5.5 * scaleUnit);
      }
    }

    for (let i = 0; i < dustMotes.length; i++) {
      const m = dustMotes[i];
      const mx = m.x + Math.sin(timeMs * m.speed + m.phase) * 18;
      const my = m.y + Math.cos(timeMs * m.speed * 0.8 + m.phase) * 12;
      const a = (0.14 + 0.16 * Math.sin(timeMs * 0.002 + m.phase)) * masterAlpha;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe8a8';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawTree(elapsed, timeMs, masterAlpha) {
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const topY = treeBaseY - treeHeight;
    const starStart = INDOOR_OFFSET + 6400;
    const starLit = elapsed >= starStart;
    const litAmount = starLit ? easeOutCubic(clamp((elapsed - starStart) / 900)) : 0;

    if (litAmount > 0.01) {
      const aura = ctx.createRadialGradient(
        treeX,
        treeBaseY - treeHeight * 0.45,
        16,
        treeX,
        treeBaseY - treeHeight * 0.45,
        treeHeight * 0.9
      );
      aura.addColorStop(0, `rgba(255, 224, 130, ${0.38 * litAmount})`);
      aura.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(treeX, treeBaseY - treeHeight * 0.45, treeHeight * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#4a2e1f';
    ctx.fillRect(
      treeX - 16 * scaleUnit,
      treeBaseY - 24 * scaleUnit,
      32 * scaleUnit,
      28 * scaleUnit
    );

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

      // Subtle vertical gradient per tier for volume
      const tg = ctx.createLinearGradient(treeX - tierW, tierTopY, treeX + tierW, tierBotY);
      tg.addColorStop(0, litAmount > 0.05 ? '#267554' : tr.color);
      tg.addColorStop(0.55, tr.color);
      tg.addColorStop(1, '#0b2a1e');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(treeX, tierTopY);
      ctx.lineTo(treeX - tierW, tierBotY);
      ctx.quadraticCurveTo(treeX, tierBotY + 14 * scaleUnit, treeX + tierW, tierBotY);
      ctx.closePath();
      ctx.fill();

      // Delicate golden tinsel garland curving across each tier
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 140, ${(0.22 + litAmount * 0.35) * masterAlpha})`;
      ctx.lineWidth = 1.6 * scaleUnit;
      ctx.setLineDash([4 * scaleUnit, 3 * scaleUnit]);
      ctx.beginPath();
      ctx.moveTo(treeX - tierW * 0.56, lerp(tierTopY, tierBotY, 0.58));
      ctx.quadraticCurveTo(
        treeX,
        lerp(tierTopY, tierBotY, 0.78),
        treeX + tierW * 0.56,
        lerp(tierTopY, tierBotY, 0.52)
      );
      ctx.stroke();
      ctx.restore();
    }

    let prevLight = null;
    ctx.strokeStyle = 'rgba(255, 232, 168, 0.24)';
    ctx.lineWidth = 1.4 * scaleUnit;
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      if (elapsed < l.appearAt) {
        prevLight = null;
        continue;
      }
      if (prevLight && l.depth > -0.25 && prevLight.depth > -0.25) {
        ctx.globalAlpha = 0.28 * masterAlpha;
        ctx.beginPath();
        ctx.moveTo(prevLight.x, prevLight.y);
        ctx.lineTo(l.x, l.y);
        ctx.stroke();
      }
      prevLight = l;
    }

    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      if (elapsed < l.appearAt) continue;
      const a = clamp((elapsed - l.appearAt) / 380);
      const twinkle = 0.6 + 0.4 * Math.sin(timeMs * 0.007 + l.phase);
      const glowR = (starLit ? 9.5 : 5.8) * scaleUnit;
      const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, glowR);
      g.addColorStop(0, l.color);
      g.addColorStop(1, 'rgba(255, 228, 150, 0)');
      ctx.globalAlpha = a * twinkle * masterAlpha * (starLit ? 0.96 : 0.72);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 2.2 * scaleUnit, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < ornaments.length; i++) {
      const o = ornaments[i];
      if (elapsed < o.appearAt) continue;
      const age = elapsed - o.appearAt;
      const pop = easeOutBack(clamp(age / 380));
      const r = Math.max(0.5, o.r * pop);
      ctx.globalAlpha = masterAlpha;
      // Tiny golden ornament cap
      ctx.fillStyle = '#ffd86b';
      ctx.fillRect(o.x - r * 0.26, o.y - r - 1.8 * scaleUnit, r * 0.52, 2.2 * scaleUnit);
      // Shaded glossy bauble body
      const og = ctx.createRadialGradient(o.x - r * 0.3, o.y - r * 0.3, r * 0.1, o.x, o.y, r);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.28, o.color);
      og.addColorStop(1, '#1a1220');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.beginPath();
      ctx.arc(o.x - r * 0.32, o.y - r * 0.32, Math.max(0.2, r * 0.24), 0, Math.PI * 2);
      ctx.fill();

      if (age < 420) {
        const spA = (1 - age / 420) * masterAlpha;
        drawStar(o.x, o.y, 3.8 * scaleUnit * (1 - age / 520), '#fff6d6', spA);
      }
    }

    if (starLit) {
      const pop = easeOutBack(clamp((elapsed - starStart) / 480));
      const pulse = 0.9 + 0.1 * Math.sin(timeMs * 0.008);
      const halo = ctx.createRadialGradient(treeX, topY, 2, treeX, topY, 56 * scaleUnit * pop);
      halo.addColorStop(0, 'rgba(255, 236, 148, 0.95)');
      halo.addColorStop(0.45, 'rgba(255, 214, 110, 0.34)');
      halo.addColorStop(1, 'rgba(255, 232, 138, 0)');
      ctx.globalAlpha = masterAlpha;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(treeX, topY, 56 * scaleUnit * pop, 0, Math.PI * 2);
      ctx.fill();

      // Rotating soft light rays behind the topper star
      ctx.save();
      ctx.translate(treeX, topY);
      ctx.rotate(timeMs * 0.00045);
      ctx.globalAlpha = masterAlpha * 0.28 * pop;
      ctx.strokeStyle = '#fff1b8';
      ctx.lineWidth = 1.6 * scaleUnit;
      for (let r = 0; r < 8; r++) {
        const a = (Math.PI * 2 * r) / 8;
        const len = (r % 2 === 0 ? 38 : 24) * scaleUnit * pulse;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 6 * scaleUnit, Math.sin(a) * 6 * scaleUnit);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();

      drawStar(treeX, topY, 10.2 * scaleUnit * pop * pulse, '#fff4c2', masterAlpha);
    }

    ctx.restore();
  }

  function drawGifts(elapsed, masterAlpha) {
    for (let i = 0; i < gifts.length; i++) {
      const g = gifts[i];
      const gx = treeX + g.offsetX;
      const gy = floorY + 12 * scaleUnit;
      const openT = clamp((elapsed - g.openAt) / 650);
      const wiggle =
        elapsed > g.openAt - 440 && elapsed < g.openAt
          ? Math.sin((elapsed - g.openAt) * 0.045) * 0.09
          : 0;

      ctx.save();
      ctx.globalAlpha = masterAlpha;
      ctx.translate(gx, gy);
      ctx.rotate(wiggle);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 2, g.w * 0.62, 5 * scaleUnit, 0, 0, Math.PI * 2);
      ctx.fill();

      if (openT > 0) {
        const beam = ctx.createRadialGradient(0, -g.h, 2, 0, -g.h - 26 * scaleUnit, g.w * 1.25);
        beam.addColorStop(0, `rgba(255, 232, 145, ${0.62 * openT})`);
        beam.addColorStop(1, 'rgba(255, 232, 145, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.arc(0, -g.h - 12 * scaleUnit, g.w * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = g.boxColor;
      roundedRect(-g.w / 2, -g.h, g.w, g.h, 4 * scaleUnit);
      ctx.fill();

      ctx.fillStyle = g.ribbonColor;
      ctx.fillRect(-4 * scaleUnit, -g.h, 8 * scaleUnit, g.h);

      const lidLift = easeOutBack(openT) * 28 * scaleUnit;
      const lidSlide = easeOutCubic(openT) * 24 * scaleUnit * g.tiltDir;
      const lidRot = easeOutCubic(openT) * 0.78 * g.tiltDir;

      ctx.save();
      ctx.translate(lidSlide, -g.h - lidLift);
      ctx.rotate(lidRot);
      ctx.fillStyle = g.boxColor;
      roundedRect(-g.w * 0.56, -8 * scaleUnit, g.w * 1.12, 10 * scaleUnit, 3 * scaleUnit);
      ctx.fill();
      ctx.fillStyle = g.ribbonColor;
      ctx.fillRect(-4 * scaleUnit, -8 * scaleUnit, 8 * scaleUnit, 10 * scaleUnit);
      ctx.beginPath();
      ctx.ellipse(
        -7 * scaleUnit,
        -11 * scaleUnit,
        7 * scaleUnit,
        4 * scaleUnit,
        -0.45,
        0,
        Math.PI * 2
      );
      ctx.ellipse(
        7 * scaleUnit,
        -11 * scaleUnit,
        7 * scaleUnit,
        4 * scaleUnit,
        0.45,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      ctx.restore();

      if (elapsed > g.openAt) {
        const sparks = giftMagic[i];
        for (let s = 0; s < sparks.length; s++) {
          const sp = sparks[s];
          const local = (elapsed - g.openAt - sp.delay) / 1650;
          if (local <= 0 || local >= 1) continue;
          const sx = gx + sp.dx * easeOutCubic(local);
          const sy = gy - g.h - sp.vy * scaleUnit * easeOutCubic(local);
          const sa = (1 - local) * masterAlpha;
          if (sp.type === 'heart') {
            drawHeart(sx, sy, sp.size * 1.9 * scaleUnit, sp.color, sa);
          } else if (sp.type === 'star') {
            drawStar(sx, sy, sp.size * scaleUnit, sp.color, sa);
          } else {
            ctx.globalAlpha = sa;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sx, sy, sp.size * 0.7 * scaleUnit, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  function drawIndoorFamily(elapsed, timeMs, masterAlpha) {
    const t = elapsed - INDOOR_OFFSET;
    const walkIn = easeOutCubic(clamp((t - 500) / 1700));
    const moveToGifts = easeInOutCubic(clamp((t - 6900) / 1100));
    const isDecorating = t >= 2200 && t < 5400;
    const isLifting = t >= 5400 && t < 6900;
    const liftAmount = isLifting ? Math.sin(clamp((t - 5400) / 1500) * Math.PI) : 0;
    const joyBounce = t > 8100 ? Math.abs(Math.sin(timeMs * 0.008)) * 6 * scaleUnit : 0;

    const dadX =
      t < 5400
        ? lerp(-75 * scaleUnit, treeX - (treeHalfW + 36 * scaleUnit), walkIn)
        : t < 6900
          ? lerp(
              treeX - (treeHalfW + 36 * scaleUnit),
              treeX - 36 * scaleUnit,
              easeInOutCubic(clamp((t - 5400) / 550))
            )
          : lerp(treeX - 36 * scaleUnit, treeX - 150 * scaleUnit, moveToGifts);

    const boyX =
      t < 5400
        ? lerp(-128 * scaleUnit, treeX - (treeHalfW + 78 * scaleUnit), walkIn)
        : t < 6900
          ? lerp(
              treeX - (treeHalfW + 78 * scaleUnit),
              treeX - 4 * scaleUnit,
              easeInOutCubic(clamp((t - 5400) / 550))
            )
          : lerp(treeX - 4 * scaleUnit, treeX - 58 * scaleUnit, moveToGifts);

    const momX =
      t < 6900
        ? lerp(width + 75 * scaleUnit, treeX + (treeHalfW + 38 * scaleUnit), walkIn)
        : lerp(treeX + (treeHalfW + 38 * scaleUnit), treeX + 150 * scaleUnit, moveToGifts);

    const girlX =
      t < 6900
        ? lerp(width + 128 * scaleUnit, treeX + (treeHalfW + 80 * scaleUnit), walkIn)
        : lerp(treeX + (treeHalfW + 80 * scaleUnit), treeX + 58 * scaleUnit, moveToGifts);

    const boyY =
      floorY +
      10 * scaleUnit -
      liftAmount * (treeHeight - 92 * scaleUnit) -
      (t > 8100 ? joyBounce * 1.15 : 0);

    const girlY =
      floorY +
      11 * scaleUnit -
      (t > 8100 ? Math.abs(Math.sin(timeMs * 0.0085 + 1.1)) * 7 * scaleUnit : 0);

    const walkCycle = (t >= 500 && t < 2200) || (t >= 6900 && t < 8000) ? timeMs * 0.011 : 0;

    const breathA = Math.sin(timeMs * 0.003) * 1.2 * scaleUnit;
    const breathB = Math.sin(timeMs * 0.003 + 1.5) * 1.2 * scaleUnit;

    drawPerson(
      {
        x: dadX,
        y: floorY + 12 * scaleUnit - (t > 8100 ? joyBounce * 0.35 : 0),
        h: 138 * scaleUnit,
        sweater: '#b83232',
        pants: '#23314a',
        hair: '#3e2723',
        skin: '#f2c9a8',
        style: 'dad',
        armLeftAngle: isLifting ? -0.9 : 0.25,
        armRightAngle: isDecorating
          ? 1.65 + Math.sin(timeMs * 0.008) * 0.3
          : isLifting
            ? 2.4
            : t > 8100
              ? 1.15
              : 0.28,
        walkPhase: walkCycle,
        crouch: moveToGifts * 0.68,
        facing: 1,
        breath: breathA,
        excited: t > 8100
      },
      masterAlpha,
      timeMs
    );

    drawPerson(
      {
        x: momX,
        y: floorY + 12 * scaleUnit - (t > 8100 ? joyBounce * 0.35 : 0),
        h: 128 * scaleUnit,
        sweater: '#f0e2c8',
        pants: '#283e36',
        hair: '#5c3622',
        skin: '#f4ceb0',
        style: 'mom',
        armLeftAngle: isDecorating
          ? -1.65 - Math.sin(timeMs * 0.007 + 1) * 0.3
          : t > 8100
            ? -1.15
            : -0.26,
        armRightAngle: isLifting ? -0.35 : -0.22,
        walkPhase: walkCycle + 1.3,
        crouch: moveToGifts * 0.68,
        facing: -1,
        breath: breathB,
        excited: t > 8100
      },
      masterAlpha,
      timeMs
    );

    drawPerson(
      {
        x: boyX,
        y: boyY,
        h: 82 * scaleUnit,
        sweater: '#2e7d5b',
        pants: '#283b5c',
        hair: '#4a2f1e',
        skin: '#f6d5bc',
        style: 'boy',
        armLeftAngle: isLifting ? -2.2 : t > 8100 ? -2.1 + Math.sin(timeMs * 0.01) * 0.3 : -0.2,
        armRightAngle: isLifting ? 2.2 : t > 8100 ? 2.1 - Math.sin(timeMs * 0.01) * 0.3 : 0.28,
        walkPhase: walkCycle + 2.4,
        crouch: moveToGifts * 0.45,
        facing: 1,
        breath: breathB,
        excited: t > 6400,
        holdingStar: isLifting && elapsed < INDOOR_OFFSET + 6400
      },
      masterAlpha,
      timeMs
    );

    drawPerson(
      {
        x: girlX,
        y: girlY,
        h: 78 * scaleUnit,
        sweater: '#b5446e',
        pants: '#3b2b4a',
        hair: '#693c24',
        skin: '#f7d8c2',
        style: 'girl',
        armLeftAngle: isDecorating
          ? -1.45 - Math.sin(timeMs * 0.009) * 0.28
          : t > 8100
            ? -2.15 + Math.sin(timeMs * 0.011) * 0.32
            : -0.24,
        armRightAngle: t > 8100 ? 2.15 - Math.sin(timeMs * 0.011) * 0.32 : 0.22,
        walkPhase: walkCycle + 3.1,
        crouch: moveToGifts * 0.45,
        facing: -1,
        breath: breathA,
        excited: t > 8100
      },
      masterAlpha,
      timeMs
    );

    if (t > 8700 && t < 11600) {
      const hT1 = ((t - 8700) % 1300) / 1300;
      const hT2 = ((t - 9150) % 1300) / 1300;
      drawHeart(
        boyX,
        boyY - 98 * scaleUnit - hT1 * 24 * scaleUnit,
        9.5 * scaleUnit,
        '#ff6b81',
        Math.sin(hT1 * Math.PI) * masterAlpha
      );
      if (t > 9150) {
        drawHeart(
          girlX,
          girlY - 94 * scaleUnit - hT2 * 24 * scaleUnit,
          9.5 * scaleUnit,
          '#ffd86b',
          Math.sin(hT2 * Math.PI) * masterAlpha
        );
      }
    }
  }

  function drawBursts(elapsed, masterAlpha) {
    for (let b = 0; b < starBursts.length; b++) {
      const burst = starBursts[b];
      const local = (elapsed - burst.start) / 1450;
      if (local <= 0 || local >= 1) continue;
      const ease = easeOutCubic(local);
      const fade = (1 - local) * masterAlpha;
      for (let i = 0; i < burst.sparks.length; i++) {
        const sp = burst.sparks[i];
        const sx = burst.x + sp.dx * ease;
        const sy = burst.y + sp.dy * ease + local * local * 20;
        drawStar(sx, sy, sp.size * (1 - local * 0.35), burst.color, fade);
      }
    }
  }

  function createAudioEngine() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return {
        isAvailable: false,
        update() {},
        fadeOutAndStop() {},
        destroy() {}
      };
    }

    let audioCtx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let muted = false;
    let unlocked = false;
    let lastMelodyStep = -1;
    let lastLightChime = -1;
    let lastOrnamentChime = -1;
    const triggered = new Set();

    // Subtle floating mute/unmute button (also unlocks audio if autoplay is blocked)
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
    btn.style.transition = 'opacity 0.5s ease, transform 0.2s ease, background 0.2s ease';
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

        // Pre-generate a reusable white noise buffer for wind, snow puffs and crackles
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
      if (!unlocked && !muted) {
        tryUnlock();
      }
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

    // Bell / celesta-like musical tone
    function playBell(freq, duration = 1.1, gainLevel = 0.16, delay = 0) {
      if (!audioCtx || !masterGain || !unlocked || muted) return;
      const t = audioCtx.currentTime + delay;

      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);

      const overtoneGain = audioCtx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainLevel, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(masterGain);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + duration + 0.05);
      osc2.stop(t + duration + 0.05);
    }

    // Soft filtered noise burst (snow puff, wind shimmer, transition whoosh)
    function playNoise(duration, filterFreq, q, gainLevel, freqEnd) {
      if (!audioCtx || !masterGain || !noiseBuffer || !unlocked || muted) return;
      const t = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, t);
      if (freqEnd) {
        filter.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
      }
      filter.Q.setValueAtTime(q, t);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainLevel, t + Math.min(0.04, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      src.start(t, Math.random() * 0.8);
      src.stop(t + duration + 0.05);
    }

    // Warm chord swell for magical reveals
    function playChord(freqs, duration = 2.6, gainLevel = 0.09, stagger = 0.06) {
      freqs.forEach((f, idx) => {
        playBell(f, duration, gainLevel, idx * stagger);
      });
    }

    // Soft pop for snowman balls & gift lids
    function playPop(startFreq, endFreq, duration = 0.16, gainLevel = 0.14) {
      if (!audioCtx || !masterGain || !unlocked || muted) return;
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainLevel, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(t);
      osc.stop(t + duration + 0.03);
    }

    // Gentle music-box holiday motif in G major (note Hz, 0 = rest) + warm bass accompaniment
    const MELODY = [
      392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 0,
      392.0, 493.88, 587.33, 783.99, 739.99, 659.25, 587.33, 0,
      659.25, 587.33, 493.88, 587.33, 659.25, 783.99, 880.0, 783.99,
      659.25, 587.33, 493.88, 440.0, 392.0, 0, 0, 0
    ];
    const BASS_HARMONY = [196.0, 146.83, 164.81, 130.81, 196.0, 146.83, 164.81, 196.0];
    const STEP_MS = 620;
    const SCALE_PENTATONIC = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];

    function playSleighBells() {
      if (!audioCtx || !masterGain || !unlocked || muted) return;
      for (let i = 0; i < 6; i++) {
        playBell(2400 + (i % 3) * 340 + Math.random() * 140, 0.22, 0.028, i * 0.085);
      }
    }

    function once(key, elapsed, atMs, fn) {
      if (elapsed >= atMs && !triggered.has(key)) {
        triggered.add(key);
        fn();
      }
    }

    function update(elapsed) {
      if (!audioCtx || !unlocked || muted) return;

      // Gentle music-box melody + warm harmonic bass pad softly behind the whole scene
      if (elapsed >= 400 && elapsed < 25200) {
        const step = Math.floor((elapsed - 400) / STEP_MS);
        if (step !== lastMelodyStep) {
          lastMelodyStep = step;
          const note = MELODY[step % MELODY.length];
          if (note > 0) {
            const level = elapsed > 21000 ? 0.065 : 0.085;
            playBell(note, 1.35, level);
          }
          if (step % 4 === 0) {
            const bass = BASS_HARMONY[Math.floor(step / 4) % BASS_HARMONY.length];
            playBell(bass, 2.3, 0.055);
          }
          // Subtle warm fireplace crackle while inside the living room
          if (elapsed > 10500 && elapsed < 22500 && step % 3 === 1) {
            playNoise(0.06, 2800 + Math.random() * 1200, 2.2, 0.025);
          }
        }
      }

      // Sleigh bells as Santa glides across the moonlit winter sky
      once('sleigh_1', elapsed, 3700, playSleighBells);
      once('sleigh_2', elapsed, 5300, playSleighBells);

      // Snowman building landing pops, accessory ticks & hat sparkle chime
      once('sm_base', elapsed, 1500, () => playPop(140, 260, 0.16, 0.14));
      once('sm_mid', elapsed, 2300, () => playPop(185, 340, 0.15, 0.13));
      once('sm_head', elapsed, 3000, () => playPop(240, 440, 0.14, 0.13));
      once('sm_btn1', elapsed, 3350, () => playPop(420, 620, 0.08, 0.07));
      once('sm_btn2', elapsed, 3490, () => playPop(480, 680, 0.08, 0.07));
      once('sm_nose', elapsed, 3680, () => playPop(360, 560, 0.1, 0.08));
      once('sm_props', elapsed, 4060, () => {
        playBell(1046.5, 0.9, 0.12, 0);
        playBell(1318.51, 1.1, 0.11, 0.08);
      });

      // Snowball fight puffs
      once('snow_1', elapsed, 5550, () => playNoise(0.22, 1800, 1.1, 0.12, 600));
      once('snow_2', elapsed, 6600, () => playNoise(0.22, 1600, 1.1, 0.12, 550));
      once('snow_3', elapsed, 7600, () => playNoise(0.25, 2000, 1.0, 0.13, 620));

      // Warm shimmer transition from outdoors to indoors
      once('scene_indoor', elapsed, 9850, () => {
        playNoise(1.1, 500, 0.7, 0.09, 1900);
        playChord([293.66, 392.0, 493.88, 587.33], 2.2, 0.075, 0.07);
      });

      // Delicate ornament chimes (every 3rd ornament to keep it clean and pleasant)
      if (elapsed >= INDOOR_OFFSET + 2300 && elapsed < INDOOR_OFFSET + 5600) {
        for (let i = 0; i < ornaments.length; i += 3) {
          if (elapsed >= ornaments[i].appearAt && i > lastOrnamentChime) {
            lastOrnamentChime = i;
            const f = SCALE_PENTATONIC[(i / 3) % SCALE_PENTATONIC.length] * 1.5;
            playBell(f, 0.55, 0.055);
          }
        }
      }

      // Twinkling fairy-light chimes ascending up the tree
      if (elapsed >= INDOOR_OFFSET + 2800 && elapsed < INDOOR_OFFSET + 6000) {
        for (let i = 0; i < lights.length; i += 6) {
          if (elapsed >= lights[i].appearAt && i > lastLightChime) {
            lastLightChime = i;
            const f = SCALE_PENTATONIC[Math.floor(i / 6) % SCALE_PENTATONIC.length];
            playBell(f, 0.75, 0.065);
          }
        }
      }

      // Tree topper star burst grand chime
      once('star_burst', elapsed, INDOOR_OFFSET + 6400, () => {
        playChord([587.33, 739.99, 880.0, 1174.66, 1479.98], 2.8, 0.1, 0.06);
        playNoise(0.9, 2600, 1.4, 0.07, 4800);
      });

      // Gift boxes opening with playful pops and sparkling notes
      for (let g = 0; g < gifts.length; g++) {
        once(`gift_${g}`, elapsed, gifts[g].openAt, () => {
          playPop(260 + g * 35, 580 + g * 50, 0.16, 0.13);
          const base = SCALE_PENTATONIC[g % SCALE_PENTATONIC.length];
          playBell(base, 0.9, 0.08, 0.05);
          playBell(base * 1.25, 1.0, 0.07, 0.12);
        });
      }

      // Greeting text particle gather sweep
      once('text_gather', elapsed, 21200, () => {
        playNoise(1.4, 1400, 0.9, 0.065, 3600);
        playChord([392.0, 493.88, 587.33, 783.99], 2.5, 0.07, 0.09);
      });

      // Final warm glowing chord when text fully shines
      once('text_final', elapsed, 22600, () => {
        playChord([392.0, 493.88, 587.33, 739.99, 987.77], 3.2, 0.085, 0.07);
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

    return { isAvailable: true, update, fadeOutAndStop, destroy };
  }

  const audio = createAudioEngine();

  const TOTAL_MS = 27800;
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
    if (elapsed > 25600) {
      unlockPageInteraction();
      audio.fadeOutAndStop(1.8);
    }

    ctx.clearRect(0, 0, width, height);

    const fadeIn = clamp(elapsed / 800);
    const fadeOut = elapsed > 25600 ? clamp(1 - (elapsed - 25600) / 2200) : 1;
    const masterAlpha = fadeIn * fadeOut;
    overlayBg.style.opacity = String(masterAlpha);

    const outdoorAlpha =
      elapsed < 9800 ? masterAlpha : masterAlpha * (1 - clamp((elapsed - 9800) / 1100));
    const indoorAlpha = elapsed < 10000 ? 0 : masterAlpha * clamp((elapsed - 10000) / 1100);

    if (outdoorAlpha > 0.01) {
      drawOutdoorScene(elapsed, nowTime, outdoorAlpha);
    }

    if (indoorAlpha > 0.01) {
      drawRoom(nowTime, indoorAlpha);
      drawTree(elapsed, nowTime, indoorAlpha);
      drawGifts(elapsed, indoorAlpha);
      drawIndoorFamily(elapsed, nowTime, indoorAlpha);
      drawBursts(elapsed, indoorAlpha);

      // Dreamy floating golden bokeh orbs once the treetop star lights up
      const bokehFade = clamp((elapsed - (INDOOR_OFFSET + 6400)) / 1200);
      if (bokehFade > 0.01) {
        for (let i = 0; i < goldenBokeh.length; i++) {
          const b = goldenBokeh[i];
          const bx = b.x + Math.sin(nowTime * b.speed + b.phase) * 28;
          const by = b.y + Math.cos(nowTime * b.speed * 0.8 + b.phase) * 18;
          const pulse = 0.45 + 0.55 * Math.sin(nowTime * 0.002 + b.phase);
          const bg = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
          bg.addColorStop(0, b.color);
          bg.addColorStop(1, 'rgba(255, 224, 140, 0)');
          ctx.save();
          ctx.globalAlpha = indoorAlpha * bokehFade * pulse * 0.14;
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Warm golden glow bloom during outdoor->indoor transition & treetop star ignition
    const transPulse =
      elapsed > 9700 && elapsed < 11000
        ? Math.sin(((elapsed - 9700) / 1300) * Math.PI) * 0.16
        : 0;
    const starFlash =
      elapsed > INDOOR_OFFSET + 6350 && elapsed < INDOOR_OFFSET + 7150
        ? Math.sin(((elapsed - (INDOOR_OFFSET + 6350)) / 800) * Math.PI) * 0.18
        : 0;
    const bloomAlpha = Math.max(transPulse, starFlash);
    if (bloomAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = bloomAlpha * masterAlpha;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Subtle cinematic edge vignette tying the whole scene together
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

    const textStart = 21200;
    const textGather = 1900;
    const textHoldEnd = 25500;
    const textDisperse = 1900;

    if (elapsed > textStart) {
      const shadeIn = clamp((elapsed - textStart) / 900);
      ctx.save();
      ctx.globalAlpha = shadeIn * fadeOut * 0.56;
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      if (elapsed > textStart + 1400) {
        const haloIn = clamp((elapsed - (textStart + 1400)) / 700);
        const haloOut = elapsed > textHoldEnd ? clamp(1 - (elapsed - textHoldEnd) / 1000) : 1;
        ctx.save();
        ctx.globalAlpha = haloIn * haloOut * 0.22;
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
        ctx.globalAlpha = capA * 0.92;
        ctx.fillStyle = '#ffe5a3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${isMobile ? 14 : 16}px system-ui, -apple-system, "Segoe UI", sans-serif`;
        ctx.fillText(`✦ ${now.getFullYear()} ✦`, width / 2, yearY);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
