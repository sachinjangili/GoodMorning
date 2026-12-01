(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const state = {
    to: params.get('to')?.trim() || 'Cutie',
    isSunrise: false,
    musicEnabled: true,
  };

  const body = document.body;
  const introStage = document.getElementById('intro-stage');
  const mainStage = document.getElementById('main-stage');
  const wakeBtn = document.getElementById('wake-btn');

  const recipientEl = document.getElementById('recipient-name');
  const liveClockEl = document.getElementById('live-clock');
  const musicBtn = document.getElementById('music-btn');
  const animeCard = document.getElementById('anime-card');
  const blushOverlay = document.getElementById('blush-overlay');

  const personalizeModal = document.getElementById('personalize-modal');
  const personalizeBtn = document.getElementById('personalize-btn');
  const closePersonalizeBtn = document.getElementById('close-personalize-btn');
  const personalizeForm = document.getElementById('personalize-form');
  const inputTo = document.getElementById('input-to');
  const copyStatus = document.getElementById('copy-status');

  function applyPersonalization() {
    recipientEl.textContent = state.to;
    inputTo.value = state.to === 'Cutie' ? '' : state.to;
  }

  function updateClock() {
    liveClockEl.textContent = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  updateClock();
  setInterval(updateClock, 10000);

  // =========================================================
  // WEB AUDIO API: ROMANTIC MUSIC BOX & SPARKLE CHIMES
  // =========================================================
  class MorningAudio {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.loopTimer = null;
      this.step = 0;
      this.melody = [
        523.25, 659.25, 783.99, 1046.5, 880.0, 783.99,
        659.25, 587.33, 523.25, 659.25, 783.99, 659.25,
        698.46, 880.0, 1046.5, 880.0, 783.99, 659.25,
      ];
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playTone(freq, duration = 0.7, volume = 0.05, type = 'sine', delay = 0) {
      if (!state.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    playSunriseChord() {
      this.init();
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51].forEach((f, i) =>
        this.playTone(f, 1.4, 0.055, 'triangle', i * 0.09)
      );
    }

    playSparkle() {
      this.init();
      [880, 1174.66, 1318.51].forEach((f, i) =>
        this.playTone(f, 0.42, 0.04, 'sine', i * 0.05)
      );
    }

    playFireworks() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) =>
        this.playTone(f, 0.85, 0.055, 'triangle', i * 0.07)
      );
    }

    startMusicBox() {
      this.init();
      if (this.isPlaying) return;
      this.isPlaying = true;
      const tick = () => {
        if (!this.isPlaying || !state.musicEnabled) return;
        const freq = this.melody[this.step % this.melody.length];
        this.playTone(freq, 1.1, 0.032, 'sine', 0);
        if (this.step % 3 === 0) {
          this.playTone(freq * 0.5, 1.4, 0.018, 'triangle', 0.02);
        }
        this.step++;
        this.loopTimer = setTimeout(tick, 620);
      };
      tick();
    }

    stopMusicBox() {
      this.isPlaying = false;
      clearTimeout(this.loopTimer);
    }
  }

  const audio = new MorningAudio();

  // =========================================================
  // CANVAS PARTICLE ENGINE (Stars, Sakura, Floating Hearts, Rain & Fireworks)
  // =========================================================
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const stars = Array.from({ length: 65 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.8 + 0.6,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.025 + 0.01,
  }));

  const petals = Array.from({ length: 36 }, () => createPetal(true));
  const risingHearts = Array.from({ length: 14 }, () => createRisingHeart(true));
  const fireflies = Array.from({ length: 24 }, () => createFirefly());
  const magicDust = [];
  const magicRings = [];
  const shootingStars = [];
  const bursts = [];

  function createFirefly() {
    const colors = ['255, 223, 128', '255, 168, 210', '216, 180, 254'];
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3.5 + 2,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.5,
      phase: Math.random() * Math.PI * 2,
      rgb: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function spawnMagicRing(x, y, color = '255, 190, 220') {
    magicRings.push({ x, y, r: 16, maxR: Math.max(width, height) * 0.45, alpha: 0.9, color });
  }

  function triggerMagicSpell() {
    audio.playFireworks();
    animeCard.classList.add('magic-cast');
    setTimeout(() => animeCard.classList.remove('magic-cast'), 1800);

    const rect = animeCard.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    spawnMagicRing(cx, cy, '251, 191, 36');
    setTimeout(() => spawnMagicRing(cx, cy, '244, 114, 182'), 180);
    setTimeout(() => spawnMagicRing(cx, cy, '192, 132, 252'), 360);

    // Spiral fairy dust vortex
    const dustColors = ['251, 191, 36', '244, 114, 182', '192, 132, 252', '255, 255, 255'];
    for (let i = 0; i < 60; i++) {
      const angle = i * 0.32;
      const speed = 1.8 + (i / 60) * 6.5;
      magicDust.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 4 + 2.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        rgb: dustColors[i % dustColors.length],
      });
    }

    spawnBurst(cx, cy, ['✨', '🪄', '🌟', '💖', '🦋'], 26, 1.3);
    spawnEmojiRain(['✨', '🌟', '💫', '🦋', '💖'], 26);
  }

  function createPetal(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20,
      size: Math.random() * 7 + 6,
      vx: Math.random() * 0.9 - 0.35,
      vy: Math.random() * 1.1 + 0.75,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      sway: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.45 + 0.45,
      hue: Math.random() > 0.3 ? '#ffb3c6' : '#ffd6e0',
    };
  }

  function createRisingHeart(randomY = false) {
    const icons = ['💖', '💕', '🩷', '✨'];
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 30,
      vy: -(Math.random() * 0.75 + 0.45),
      sway: Math.random() * Math.PI * 2,
      size: Math.random() * 10 + 14,
      alpha: Math.random() * 0.35 + 0.25,
      icon: icons[Math.floor(Math.random() * icons.length)],
    };
  }

  function spawnBurst(x, y, emojis = ['💖', '🌸', '✨'], count = 18, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = (Math.random() * 5 + 2.4) * speedScale;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        gravity: 0.11,
        life: 1,
        decay: Math.random() * 0.013 + 0.012,
        size: Math.random() * 14 + 16,
        rot: (Math.random() - 0.5) * 0.5,
        vRot: (Math.random() - 0.5) * 0.08,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
      });
    }
  }

  function spawnEmojiRain(emojis, count = 28) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        bursts.push({
          x: Math.random() * width,
          y: -25,
          vx: (Math.random() - 0.5) * 2.4,
          vy: Math.random() * 3.2 + 2.4,
          gravity: 0.04,
          life: 1,
          decay: 0.0055,
          size: Math.random() * 16 + 20,
          rot: (Math.random() - 0.5) * 0.4,
          vRot: (Math.random() - 0.5) * 0.06,
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
        });
      }, i * 35);
    }
  }

  function triggerFireworksShow() {
    audio.playFireworks();
    const spots = [
      [width * 0.22, height * 0.3],
      [width * 0.78, height * 0.26],
      [width * 0.5, height * 0.2],
      [width * 0.32, height * 0.48],
      [width * 0.68, height * 0.46],
    ];
    spots.forEach(([sx, sy], idx) => {
      setTimeout(() => {
        spawnBurst(sx, sy, ['💖', '🌸', '✨', '☀️', '💕', '🥰'], 26, 1.4);
      }, idx * 190);
    });
  }

  // Cursor Fairy Dust Trail
  let lastTrail = 0;
  window.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastTrail < 28 || !state.isSunrise) return;
    lastTrail = now;
    const dustColors = ['251, 191, 36', '244, 114, 182', '216, 180, 254'];
    for (let i = 0; i < 2; i++) {
      magicDust.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -Math.random() * 1.2 - 0.2,
        r: Math.random() * 3 + 2,
        life: 1,
        decay: 0.028,
        rgb: dustColors[Math.floor(Math.random() * dustColors.length)],
      });
    }
  });

  // Click anywhere on background for cute heart/sticker pop
  document.addEventListener('click', (e) => {
    if (!state.isSunrise) return;
    if (e.target.closest('button, .anime-card, .modal-card')) return;
    spawnBurst(e.clientX, e.clientY, ['💖', '🌸', '✨', '🥰'], 10, 0.85);
  });

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    if (!state.isSunrise) {
      stars.forEach((s) => {
        s.phase += s.speed;
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 240, 250, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Occasional shooting star in twilight
      if (Math.random() < 0.012 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.4,
          vx: 9,
          vy: 4.5,
          life: 1,
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.028;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 5, st.y - st.vy * 5);
        grad.addColorStop(0, `rgba(255, 245, 255, ${st.life})`);
        grad.addColorStop(1, 'rgba(255, 200, 235, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 5, st.y - st.vy * 5);
        ctx.stroke();
      }
    } else {
      // Glowing Fireflies / Fairy Motes
      fireflies.forEach((f) => {
        f.phase += 0.04;
        f.x += f.vx;
        f.y += f.vy;
        if (f.x < 0) f.x = width;
        if (f.x > width) f.x = 0;
        if (f.y < 0) f.y = height;
        if (f.y > height) f.y = 0;

        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(f.phase));
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 4.5);
        grad.addColorStop(0, `rgba(${f.rgb}, ${pulse})`);
        grad.addColorStop(1, `rgba(${f.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      petals.forEach((p, idx) => {
        p.sway += 0.025;
        p.x += p.vx + Math.sin(p.sway) * 0.55;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
          petals[idx] = createPetal(false);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      risingHearts.forEach((h, idx) => {
        h.sway += 0.02;
        h.x += Math.sin(h.sway) * 0.45;
        h.y += h.vy;
        if (h.y < -30) risingHearts[idx] = createRisingHeart(false);
        ctx.save();
        ctx.globalAlpha = h.alpha;
        ctx.font = `${h.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(h.icon, h.x, h.y);
        ctx.restore();
      });
    }

    // Expanding Magic Rings
    for (let i = magicRings.length - 1; i >= 0; i--) {
      const mr = magicRings[i];
      mr.r += 8;
      mr.alpha -= 0.018;
      if (mr.alpha <= 0 || mr.r >= mr.maxR) {
        magicRings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(${mr.color}, ${mr.alpha})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(mr.x, mr.y, mr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing Fairy Dust
    for (let i = magicDust.length - 1; i >= 0; i--) {
      const d = magicDust[i];
      d.x += d.vx;
      d.y += d.vy;
      d.life -= d.decay;
      if (d.life <= 0) {
        magicDust.splice(i, 1);
        continue;
      }
      const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3.2);
      grad.addColorStop(0, `rgba(${d.rgb}, ${d.life})`);
      grad.addColorStop(1, `rgba(${d.rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += b.gravity;
      b.rot += b.vRot;
      b.life -= b.decay;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.font = `${b.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.emoji, 0, 0);
      ctx.restore();
    }

    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  // =========================================================
  // STAGE 1 -> STAGE 2 SUNRISE
  // =========================================================
  wakeBtn.addEventListener('click', () => {
    if (state.isSunrise) return;
    state.isSunrise = true;

    const rect = wakeBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['💖', '☀️', '🌸', '✨'], 30, 1.35);

    audio.playSunriseChord();
    setTimeout(() => {
      if (state.musicEnabled) audio.startMusicBox();
    }, 650);

    body.classList.remove('state-twilight');
    body.classList.add('state-sunrise');
    introStage.classList.add('fade-out');

    setTimeout(() => {
      introStage.hidden = true;
      mainStage.hidden = false;
      spawnEmojiRain(['💖', '🌸', '✨', '🥰'], 22);
    }, 700);
  });

  // =========================================================
  // INTERACTIONS: MUSIC, ANIME CARD, FX BAR, STICKER DOCK
  // =========================================================
  musicBtn.addEventListener('click', () => {
    state.musicEnabled = !state.musicEnabled;
    const textEl = musicBtn.querySelector('.btn-text');
    if (state.musicEnabled) {
      textEl.textContent = 'On';
      audio.startMusicBox();
    } else {
      textEl.textContent = 'Off';
      audio.stopMusicBox();
    }
  });

  animeCard.addEventListener('pointermove', (e) => {
    const rect = animeCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    animeCard.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-4px)`;
  });

  animeCard.addEventListener('pointerleave', () => {
    animeCard.style.transform = '';
  });

  function triggerHugMoment(e) {
    animeCard.classList.remove('hugging');
    void animeCard.offsetWidth; // restart hug animation
    animeCard.classList.add('hugging');
    blushOverlay.classList.add('active');

    setTimeout(() => {
      animeCard.classList.remove('hugging');
      blushOverlay.classList.remove('active');
    }, 1450);

    audio.playSunriseChord();
    const rect = animeCard.getBoundingClientRect();
    const cx = e?.clientX || rect.left + rect.width / 2;
    const cy = e?.clientY || rect.top + rect.height / 2;
    spawnBurst(cx, cy, ['🤗', '🫂', '💖', '💕', '✨'], 22, 1.15);
    spawnEmojiRain(['🤗', '💖', '☀️', '💕'], 24);
  }

  animeCard.addEventListener('click', triggerHugMoment);
  animeCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerHugMoment();
    }
  });

  // Visual Effects Bar
  document.querySelectorAll('.fx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fx = btn.dataset.fx;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      if (fx === 'hearts') {
        audio.playSparkle();
        spawnBurst(cx, cy, ['💖', '💗', '💓', '💞'], 18, 1.1);
        spawnEmojiRain(['💖', '💕', '🩷', '🫶'], 30);
      } else if (fx === 'kisses') {
        audio.playSparkle();
        blushOverlay.classList.add('active');
        setTimeout(() => blushOverlay.classList.remove('active'), 1300);
        spawnBurst(cx, cy, ['💋', '😘', '💖'], 20, 1.15);
        spawnEmojiRain(['💋', '😘', '💞'], 26);
      } else if (fx === 'butterflies') {
        audio.playSparkle();
        spawnBurst(cx, cy, ['🦋', '🌸', '✨'], 20, 1.15);
        spawnEmojiRain(['🦋', '🌸', '🌺', '✨'], 30);
      } else if (fx === 'hug') {
        triggerHugMoment();
      } else if (fx === 'magic') {
        triggerMagicSpell();
      }
    });
  });

  // Sticker Dock
  document.querySelectorAll('.sticker-pop-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emoji;
      const rect = btn.getBoundingClientRect();
      audio.playSparkle();
      spawnBurst(rect.left + rect.width / 2, rect.top, [emoji, '✨', '💖'], 14, 1.15);
      spawnEmojiRain([emoji, '✨'], 16);
    });
  });

  // Personalize Name Modal
  personalizeBtn.addEventListener('click', () => {
    copyStatus.textContent = '';
    personalizeModal.hidden = false;
  });

  closePersonalizeBtn.addEventListener('click', () => {
    personalizeModal.hidden = true;
  });

  personalizeModal.addEventListener('click', (e) => {
    if (e.target === personalizeModal) personalizeModal.hidden = true;
  });

  personalizeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    state.to = inputTo.value.trim() || 'Cutie';
    applyPersonalization();
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('to', state.to);
    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      copyStatus.textContent = 'Updated & share link copied! 💖';
    } catch {
      copyStatus.textContent = 'Updated! ✨';
    }
  });

  applyPersonalization();
})();
