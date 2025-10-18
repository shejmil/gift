// Config
// Default to Amazon voucher redeem page; override via ?gift= URL param if needed
let GIFT_URL = 'https://www.amazon.in/g/PSTR4NU2O2RAJHFB?ref=gc_yo';
const BG_VIDEO_SOURCES = [
  { src: 'assets/video/background.mp4', type: 'video/mp4' },
  { src: 'assets/video/background.webm', type: 'video/webm' }
];
// No reveal video needed for this flow

// Utility: create sources lazily
function attachSources(videoEl, sources) {
  if (!videoEl || videoEl.dataset.loaded) return;
  sources.forEach(s => {
    const source = document.createElement('source');
    source.src = s.src; source.type = s.type; videoEl.appendChild(source);
  });
  videoEl.dataset.loaded = 'true';
}

function onReady(fn) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
  else fn();
}

onReady(() => {
  const preloader = document.getElementById('preloader');
  const bgVideo = document.getElementById('bgVideo');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const curtainLeft = document.getElementById('curtainLeft');
  const curtainRight = document.getElementById('curtainRight');
  const petalsCanvas = document.getElementById('petals-canvas');

  // Allow ?gift=<url> override; sanitize
  try {
    const qp = new URLSearchParams(location.search);
    const g = qp.get('gift');
    if (g && /^https?:\/\//i.test(g) && g.length < 2048) {
      GIFT_URL = g;
    }
  } catch {}

  // Preloader and background video optimization
  const prefersDataSaver = navigator.connection && (navigator.connection.saveData || navigator.connection.effectiveType === '2g');
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 640;
  window.setTimeout(() => {
    if (!prefersDataSaver && !isSmall) {
      attachSources(bgVideo, BG_VIDEO_SOURCES);
      bgVideo.load();
      bgVideo.addEventListener('canplay', () => {
        bgVideo.play().catch(() => {});
        preloader.classList.add('hidden');
      }, { once: true });
      setTimeout(() => preloader.classList.add('hidden'), 2500);
    } else {
      preloader.classList.add('hidden');
    }
  }, 300);

  if (isSmall) {
    openGiftBtn.textContent = 'Tap to Open ✨';
  }

  // CTA flow: petals + 5s countdown then redirect
  let triggered = false;
  openGiftBtn.addEventListener('click', () => {
    if (triggered) return; triggered = true; openGiftBtn.disabled = true;
    document.getElementById('hero').classList.add('curtains-open');
    if (typeof petalsBurst === 'function') petalsBurst();
    startCountdownAndRedirect(openGiftBtn);
  });

  // Wishes form (local only, ephemeral)
  const wishForm = document.getElementById('wishForm');
  const wishInput = document.getElementById('wishInput');
  const wishList = document.getElementById('wishList');
  if (wishForm) {
    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = (wishInput.value || '').trim();
      if (!text) return;
      const li = document.createElement('li');
      li.textContent = text;
      wishList.prepend(li);
      wishInput.value = '';
    });
  }

  // Petals animation
  setupPetals(petalsCanvas);
});

function setupPetals(canvas) {
  const ctx = canvas.getContext('2d');
  let width, height, dpi;
  const petals = [];
  const PETAL_COUNT = 40; // kept modest for performance
  const colors = ['#ffcad4', '#ffd6a5', '#fff1a8', '#ffd1e8'];

  function resize() {
    dpi = window.devicePixelRatio || 1;
    width = canvas.clientWidth = window.innerWidth;
    height = canvas.clientHeight = window.innerHeight;
    canvas.width = Math.floor(width * dpi);
    canvas.height = Math.floor(height * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function newPetal() {
    return {
      x: Math.random() * width,
      y: -20 - Math.random() * 60,
      r: 6 + Math.random() * 10,
      vx: -0.3 + Math.random() * 0.6,
      vy: 0.8 + Math.random() * 0.8,
      rot: Math.random() * Math.PI,
      vr: -0.02 + Math.random() * 0.04,
      color: colors[(Math.random() * colors.length) | 0]
    };
  }

  for (let i = 0; i < PETAL_COUNT; i++) petals.push(newPetal());

  let rafId;
  function tick() {
    ctx.clearRect(0, 0, width, height);
    for (let p of petals) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.y - p.r > height + 10) {
        Object.assign(p, newPetal(), { y: -10 });
      }
      drawPetal(p);
    }
    rafId = requestAnimationFrame(tick);
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    // simple teardrop
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.quadraticCurveTo(p.r, 0, 0, p.r);
    ctx.quadraticCurveTo(-p.r, 0, 0, -p.r);
    ctx.fill();
    ctx.restore();
  }

  tick();

  // Burst when opening
  window.petalsBurst = function petalsBurst() {
    for (let i = 0; i < 25; i++) {
      const p = newPetal();
      p.x = width / 2 + (Math.random() - 0.5) * 80;
      p.y = height / 2 + (Math.random() - 0.5) * 40;
      p.vx = -1.5 + Math.random() * 3;
      p.vy = -2 + Math.random() * 3;
      petals.push(p);
      if (petals.length > 120) petals.shift();
    }
  };
}

function startCountdownAndRedirect(btn) {
  let seconds = 5;
  const original = btn.textContent;
  const update = () => {
    btn.textContent = `Opening in ${seconds}s…`;
    seconds -= 1;
    if (seconds < 0) {
      btn.textContent = original;
      redirectToGift();
    } else {
      setTimeout(update, 1000);
    }
  };
  update();
}

function redirectToGift() {
  if (!GIFT_URL || !/^https?:\/\//i.test(GIFT_URL)) {
    alert('Gift URL not configured yet. Please set GIFT_URL or pass ?gift=');
    return;
  }
  window.location.href = GIFT_URL;
}
