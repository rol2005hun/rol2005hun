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
  canvas.style.zIndex = '99999';
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 0.7s ease';

  const overlayBg = document.createElement('div');
  overlayBg.setAttribute('aria-hidden', 'true');
  overlayBg.setAttribute('role', 'presentation');
  overlayBg.style.position = 'fixed';
  overlayBg.style.inset = '0';
  overlayBg.style.background = '#090e1c';
  overlayBg.style.pointerEvents = 'none';
  overlayBg.style.zIndex = '99998';
  overlayBg.style.opacity = '0';
  overlayBg.style.transition = 'opacity 0.7s ease';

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

  const ornaments = [];
  const ornamentSeeds = [
    [0.14, -0.58], [0.18, 0.44], [0.22, -0.12], [0.28, 0.6],
    [0.32, -0.46], [0.36, 0.16], [0.42, -0.62], [0.45, 0.46],
    [0.5, -0.22], [0.54, 0.3], [0.58, -0.48], [0.64, 0.12],
    [0.68, -0.25], [0.74, 0.3], [0.78, -0.14], [0.84, 0.08]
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
  const fontSize = isMobile
    ? Math.max(36, Math.min(width * 0.118, 64))
    : scaledDesktopFont;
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

  function drawArm(sx, sy, angle, len, sweater, skin, bendDir) {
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

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(2.6, len * 0.14), 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPerson(opts, masterAlpha) {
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
      breath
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
    ctx.strokeStyle = pants;
    ctx.lineWidth = Math.max(4.2, torsoW * 0.25);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.2, -legH);
    ctx.lineTo(-torsoW * 0.24 + swing, -2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(torsoW * 0.2, -legH);
    ctx.lineTo(torsoW * 0.24 - swing, -2);
    ctx.stroke();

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

    ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';
    ctx.fillRect(-torsoW * 0.38, bodyTop + torsoH * 0.25, torsoW * 0.76, torsoH * 0.13);

    const armLen = h * 0.27;
    drawArm(-torsoW * 0.42, bodyTop + torsoH * 0.18, armLeftAngle, armLen, sweater, skin, -0.25);
    drawArm(torsoW * 0.42, bodyTop + torsoH * 0.18, armRightAngle, armLen, sweater, skin, 0.25);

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

    const eyeOffset = facing * headR * 0.2;
    ctx.fillStyle = '#2c2220';
    ctx.beginPath();
    ctx.arc(eyeOffset - headR * 0.22, headY - headR * 0.04, headR * 0.1, 0, Math.PI * 2);
    ctx.arc(eyeOffset + headR * 0.22, headY - headR * 0.04, headR * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 130, 130, 0.4)';
    ctx.beginPath();
    ctx.arc(eyeOffset - headR * 0.42, headY + headR * 0.22, headR * 0.16, 0, Math.PI * 2);
    ctx.arc(eyeOffset + headR * 0.42, headY + headR * 0.22, headR * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6b3830';
    ctx.lineWidth = Math.max(1.2, headR * 0.1);
    ctx.beginPath();
    ctx.arc(eyeOffset, headY + headR * 0.18, headR * 0.32, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSnowman(x, y, elapsed, alpha) {
    const baseT = easeOutBack(clamp((elapsed - 650) / 1100));
    const midT = easeOutBack(clamp((elapsed - 1800) / 1100));
    const headT = easeOutBack(clamp((elapsed - 2950) / 950));
    const propsT = easeOutBack(clamp((elapsed - 3650) / 700));
    const u = scaleUnit;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    if (baseT > 0.01) {
      ctx.fillStyle = 'rgba(20, 36, 68, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 34 * u * Math.min(baseT, 1.05), 7 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f2f7ff';
      ctx.beginPath();
      ctx.arc(0, -24 * u, 28 * u * Math.max(0.1, baseT), 0, Math.PI * 2);
      ctx.fill();
    }

    if (midT > 0.01) {
      ctx.fillStyle = '#f6faff';
      ctx.beginPath();
      ctx.arc(0, -60 * u, 21 * u * Math.max(0.1, midT), 0, Math.PI * 2);
      ctx.fill();
    }

    if (headT > 0.01) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -90 * u, 15 * u * Math.max(0.1, headT), 0, Math.PI * 2);
      ctx.fill();
    }

    if (propsT > 0.01) {
      ctx.strokeStyle = '#5c3b28';
      ctx.lineWidth = 3 * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18 * u, -62 * u);
      ctx.lineTo(-42 * u, -76 * u);
      ctx.moveTo(18 * u, -62 * u);
      ctx.lineTo(42 * u, -76 * u);
      ctx.stroke();

      ctx.fillStyle = '#d93838';
      roundedRect(-15 * u, -78 * u, 30 * u, 8 * u, 3 * u);
      ctx.fill();
      ctx.fillRect(6 * u, -74 * u, 7 * u, 18 * u);

      ctx.fillStyle = '#212630';
      ctx.beginPath();
      ctx.arc(-5 * u, -93 * u, 2 * u, 0, Math.PI * 2);
      ctx.arc(5 * u, -93 * u, 2 * u, 0, Math.PI * 2);
      ctx.arc(0, -64 * u, 2.3 * u, 0, Math.PI * 2);
      ctx.arc(0, -54 * u, 2.3 * u, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff8c3a';
      ctx.beginPath();
      ctx.moveTo(0, -89 * u);
      ctx.lineTo(13 * u * Math.min(propsT, 1.05), -86 * u);
      ctx.lineTo(0, -84 * u);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1b202b';
      ctx.fillRect(-16 * u, -104 * u, 32 * u, 4 * u);
      ctx.fillRect(-11 * u, -124 * u, 22 * u, 20 * u);
      ctx.fillStyle = '#d93838';
      ctx.fillRect(-11 * u, -108 * u, 22 * u, 4 * u);

      if (elapsed > 3650 && elapsed < 4350) {
        const sp = 1 - (elapsed - 3650) / 700;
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

    const auroraGrad = ctx.createLinearGradient(0, height * 0.06, 0, height * 0.28);
    auroraGrad.addColorStop(0, 'rgba(56, 214, 174, 0)');
    auroraGrad.addColorStop(0.6, 'rgba(56, 214, 174, 0.09)');
    auroraGrad.addColorStop(1, 'rgba(56, 214, 174, 0)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.22);
    for (let i = 0; i <= 14; i++) {
      const px = (i / 14) * width;
      const py = height * 0.2 + Math.sin(i * 0.65 + timeMs * 0.0006) * 22;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(width, height * 0.06);
    ctx.lineTo(0, height * 0.06);
    ctx.closePath();
    ctx.fill();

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

    for (let i = 0; i < outdoorPines.length; i++) {
      const p = outdoorPines[i];
      ctx.fillStyle = '#0d1d34';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.h);
      ctx.lineTo(p.x - p.w, p.y);
      ctx.lineTo(p.x + p.w, p.y);
      ctx.closePath();
      ctx.fill();
    }

    const groundGrad = ctx.createLinearGradient(0, floorY - 12, 0, height);
    groundGrad.addColorStop(0, '#eef5ff');
    groundGrad.addColorStop(0.3, '#cadcf5');
    groundGrad.addColorStop(1, '#8ea9cf');
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, floorY);
    ctx.quadraticCurveTo(width * 0.3, floorY - 22, width * 0.65, floorY - 4);
    ctx.quadraticCurveTo(width * 0.85, floorY + 8, width, floorY - 10);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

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
      const st = ((timeMs * 0.00045 + s / 3) % 1);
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

    ctx.strokeStyle = '#eef5ff';
    ctx.lineWidth = 10 * scaleUnit;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(houseX - houseW * 0.08, houseY + 2);
    ctx.lineTo(houseX + houseW * 0.5, houseY - houseH * 0.5);
    ctx.lineTo(houseX + houseW * 1.08, houseY + 2);
    ctx.stroke();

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

    if (doorOpenT > 0.2) {
      drawPerson(
        {
          x: doorX + doorW * 0.5,
          y: floorY + 10,
          h: 98 * scaleUnit,
          sweater: '#f0e2c8',
          pants: '#283e36',
          hair: '#5c3622',
          skin: '#f4ceb0',
          style: 'mom',
          armLeftAngle: -1.85 - Math.sin(timeMs * 0.012) * 0.35,
          armRightAngle: -0.25,
          walkPhase: 0,
          crouch: 0,
          facing: -1,
          breath: 0
        },
        masterAlpha * clamp((doorOpenT - 0.15) / 0.4)
      );
    }

    const panelW = doorW * (1 - doorOpenT * 0.85);
    ctx.fillStyle = '#3a2219';
    ctx.fillRect(doorX + doorW - panelW, doorY, panelW, doorH);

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
        breath: Math.sin(timeMs * 0.003) * scaleUnit
      },
      outsidePeopleAlpha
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
        breath: 0
      },
      outsidePeopleAlpha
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
        breath: 0
      },
      outsidePeopleAlpha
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

    ctx.restore();
  }

  function drawRoom(timeMs, masterAlpha) {
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#1b2136');
    wallGrad.addColorStop(0.55, '#2b2232');
    wallGrad.addColorStop(1, '#3e2c2a');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, floorY);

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
    ctx.ellipse(candleX, candleY - 22 * scaleUnit, 3 * scaleUnit, 5.5 * scaleUnit * flicker, 0, 0, Math.PI * 2);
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

      ctx.fillStyle = '#3d2218';
      roundedRect(fpX + fpW / 2 - 26 * scaleUnit, floorY - 10 * scaleUnit, 52 * scaleUnit, 9 * scaleUnit, 4);
      ctx.fill();

      const stockingColors = ['#c0392b', '#1e7a5a', '#b5446e', '#2c5d8f'];
      for (let i = 0; i < stockingColors.length; i++) {
        const sx = fpX + fpW * (0.18 + i * 0.21);
        const sy = fpY + 4 * scaleUnit;
        ctx.fillStyle = stockingColors[i];
        ctx.fillRect(sx - 5.5 * scaleUnit, sy, 11 * scaleUnit, 20 * scaleUnit);
        ctx.beginPath();
        ctx.ellipse(sx + 3.5 * scaleUnit, sy + 20 * scaleUnit, 8 * scaleUnit, 5 * scaleUnit, 0, 0, Math.PI * 2);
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
    ctx.fillRect(treeX - 16 * scaleUnit, treeBaseY - 24 * scaleUnit, 32 * scaleUnit, 28 * scaleUnit);

    const tiers = [
      { top: 0.98, bottom: 0.62, w: 0.46, color: '#1b5e43' },
      { top: 0.78, bottom: 0.38, w: 0.74, color: '#17523a' },
      { top: 0.56, bottom: 0.14, w: 0.96, color: '#144732' },
      { top: 0.36, bottom: 0.05, w: 1.08, color: '#113c2a' }
    ];

    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      ctx.fillStyle = tr.color;
      ctx.beginPath();
      ctx.moveTo(treeX, treeBaseY - treeHeight * tr.top);
      ctx.lineTo(treeX - treeHalfW * tr.w, treeBaseY - treeHeight * tr.bottom);
      ctx.quadraticCurveTo(
        treeX,
        treeBaseY - treeHeight * tr.bottom + 14 * scaleUnit,
        treeX + treeHalfW * tr.w,
        treeBaseY - treeHeight * tr.bottom
      );
      ctx.closePath();
      ctx.fill();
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
      ctx.globalAlpha = masterAlpha;
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x, o.y, Math.max(0.5, o.r * pop), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(o.x - o.r * 0.3, o.y - o.r * 0.3, Math.max(0.2, o.r * 0.28 * pop), 0, Math.PI * 2);
      ctx.fill();

      if (age < 420) {
        const spA = (1 - age / 420) * masterAlpha;
        drawStar(o.x, o.y, 3.8 * scaleUnit * (1 - age / 520), '#fff6d6', spA);
      }
    }

    if (starLit) {
      const pop = easeOutBack(clamp((elapsed - starStart) / 480));
      const pulse = 0.9 + 0.1 * Math.sin(timeMs * 0.008);
      const halo = ctx.createRadialGradient(treeX, topY, 2, treeX, topY, 46 * scaleUnit * pop);
      halo.addColorStop(0, 'rgba(255, 232, 138, 0.92)');
      halo.addColorStop(1, 'rgba(255, 232, 138, 0)');
      ctx.globalAlpha = masterAlpha;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(treeX, topY, 46 * scaleUnit * pop, 0, Math.PI * 2);
      ctx.fill();
      drawStar(treeX, topY, 9.8 * scaleUnit * pop * pulse, '#fff4c2', masterAlpha);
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
      ctx.ellipse(-7 * scaleUnit, -11 * scaleUnit, 7 * scaleUnit, 4 * scaleUnit, -0.45, 0, Math.PI * 2);
      ctx.ellipse(7 * scaleUnit, -11 * scaleUnit, 7 * scaleUnit, 4 * scaleUnit, 0.45, 0, Math.PI * 2);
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

    const walkCycle =
      (t >= 500 && t < 2200) || (t >= 6900 && t < 8000) ? timeMs * 0.011 : 0;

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
        breath: breathA
      },
      masterAlpha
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
        breath: breathB
      },
      masterAlpha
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
        breath: breathB
      },
      masterAlpha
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
        breath: breathA
      },
      masterAlpha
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

  const TOTAL_MS = 27800;
  const startTime = performance.now();
  let stopped = false;

  function cleanup() {
    if (stopped) return;
    stopped = true;
    window.removeEventListener('keydown', onKeyDown);
    canvas.remove();
    overlayBg.remove();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      overlayBg.style.opacity = '0';
      canvas.style.opacity = '0';
      setTimeout(cleanup, 400);
    }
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

    ctx.clearRect(0, 0, width, height);

    const fadeIn = clamp(elapsed / 800);
    const fadeOut = elapsed > 25600 ? clamp(1 - (elapsed - 25600) / 2200) : 1;
    const masterAlpha = fadeIn * fadeOut;
    overlayBg.style.opacity = String(masterAlpha);

    const outdoorAlpha =
      elapsed < 9800 ? masterAlpha : masterAlpha * (1 - clamp((elapsed - 9800) / 1100));
    const indoorAlpha =
      elapsed < 10000 ? 0 : masterAlpha * clamp((elapsed - 10000) / 1100);

    if (outdoorAlpha > 0.01) {
      drawOutdoorScene(elapsed, nowTime, outdoorAlpha);
    }

    if (indoorAlpha > 0.01) {
      drawRoom(nowTime, indoorAlpha);
      drawTree(elapsed, nowTime, indoorAlpha);
      drawGifts(elapsed, indoorAlpha);
      drawIndoorFamily(elapsed, nowTime, indoorAlpha);
      drawBursts(elapsed, indoorAlpha);
    }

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
          const eyebrowY = isMobile
            ? textCenterY - fontSize * 1.48
            : textCenterY - fontSize * 0.92;
          ctx.save();
          ctx.globalAlpha = capA * 0.95;
          ctx.fillStyle = '#e8f1ff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${isMobile ? 16 : 20}px system-ui, -apple-system, "Segoe UI", sans-serif`;
          ctx.fillText(copy.eyebrow, width / 2, eyebrowY);
          ctx.restore();
        }

        const subBaseY = isMobile
          ? textCenterY + fontSize * 1.38
          : textCenterY + fontSize * 0.82;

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
