let DATA = {};
let audio = new Audio();
let currentCard = null;
let currentIndex = null;
let isPlaying = false;
let hoverTimeout = null;
let ytMuted = true;
let ytVolume = 100;
let ytReady = false;

async function init() {
  try {
    const res = await fetch('content.json');
    DATA = await res.json();
  } catch(e) {
    console.error('content.json Fehler:', e);
    return;
  }
  buildNav();
  buildShowreel();
  buildAbout();
  buildProjects();
  buildPlayerBar();
  navigate(location.hash || '#showreel');
  window.addEventListener('hashchange', () => navigate(location.hash));
}

function buildNav() {
  const logo = document.getElementById('nav-logo');
  if (logo) logo.textContent = (DATA.artist.name || '').split(' ').slice(0,2).join(' ');
}

function navigate(hash) {
  const map = { '#showreel': 'page-showreel', '#about': 'page-about', '#projects': 'page-projects' };
  const id = map[hash] || 'page-showreel';
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === hash);
  });
  history.replaceState(null, '', hash);
}

/* ── YOUTUBE IFRAME API ─────────────────── */
window.onYouTubeIframeAPIReady = function() {
  ytReady = true;
};

function sendYT(cmd, args) {
  const iframe = document.getElementById('hero-iframe');
  if (!iframe) return;
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func: cmd, args: args || [] }),
    '*'
  );
}

function buildShowreel() {
  const sr = DATA.showreel || {};
  el('hero-eyebrow', DATA.artist.tagline || '');
  el('hero-headline', sr.headline || '');

  const iframe = document.getElementById('hero-iframe');
  if (iframe && sr.videoUrl) {
    let url = sr.videoUrl.replace('youtu.be/', 'www.youtube.com/embed/');
    if (!url.includes('/embed/')) url = url.replace('watch?v=', 'embed/');
    const id = ytId(url);
    iframe.src = url.split('?')[0] + '?autoplay=1&mute=1&loop=1&controls=0&playlist=' + id + '&enablejsapi=1&origin=' + location.origin;
  }

  buildSoundControls();
  buildGrid();
}

function ytId(url) {
  const m = url.match(/embed\/([^?&]+)/);
  return m ? m[1] : '';
}

function buildSoundControls() {
  const muteBtn   = document.getElementById('mute-btn');
  const muteCenter = document.getElementById('mute-btn-center');
  const soundCenter = document.getElementById('sound-center');
  const slider    = document.getElementById('volume-slider');
  const fill      = document.getElementById('volume-fill');
  if (!muteBtn || !slider) return;

  let hideTimeout = null;

  function showCenter() {
    clearTimeout(hideTimeout);
    soundCenter.classList.add('visible');
    hideTimeout = setTimeout(() => soundCenter.classList.remove('visible'), 1500);
  }

  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mousemove', showCenter);
    hero.addEventListener('mouseenter', showCenter);
    soundCenter.addEventListener('mouseenter', () => clearTimeout(hideTimeout));
    soundCenter.addEventListener('mouseleave', () => {
      hideTimeout = setTimeout(() => soundCenter.classList.remove('visible'), 1500);
    });
  }

  function syncIcons() {
    const mutedIds  = ['icon-muted', 'icon-muted-c'];
    const soundIds  = ['icon-sound', 'icon-sound-c'];
    mutedIds.forEach(id => { const e = document.getElementById(id); if(e) e.style.display = ytMuted ? '' : 'none'; });
    soundIds.forEach(id => { const e = document.getElementById(id); if(e) e.style.display = ytMuted ? 'none' : ''; });
    if (ytMuted) muteBtn.classList.remove('unmuted');
    else muteBtn.classList.add('unmuted');
  }

  function toggleMute() {
    ytMuted = !ytMuted;
    if (ytMuted) { sendYT('mute'); }
    else { sendYT('unMute'); sendYT('setVolume', [ytVolume]); }
    syncIcons();
  }

  muteBtn.addEventListener('click', toggleMute);
  if (muteCenter) muteCenter.addEventListener('click', () => { toggleMute(); showCenter(); });

  slider.addEventListener('input', () => {
    ytVolume = parseInt(slider.value);
    fill.style.width = ytVolume + '%';
    if (ytVolume === 0) { ytMuted = true; sendYT('mute'); }
    else { ytMuted = false; sendYT('unMute'); sendYT('setVolume', [ytVolume]); }
    syncIcons();
  });
}

/* ── TRACK GRID WITH CATEGORIES ─────────── */
function buildGrid() {
  const container = document.getElementById('tracks-container');
  if (!container) return;
  container.innerHTML = '';

  const tracks = DATA.tracks || [];

  const general = tracks.filter(t => !t.category || t.category === 'general');
  const film    = tracks.filter(t => t.category === 'film');

  if (general.length) {
    container.appendChild(buildCategory('General Music', general));
  }
  if (film.length) {
    container.appendChild(buildCategory('Music for Film', film));
  }
  if (!general.length && !film.length) {
    const cat = buildCategory('Tracks', tracks);
    container.appendChild(cat);
  }
}

function buildCategory(label, tracks) {
  const wrap = document.createElement('div');
  wrap.className = 'track-category';
  wrap.innerHTML = `
    <div class="track-category-header">
      <span class="track-category-label">${label}</span>
      <div class="track-category-line"></div>
    </div>`;

  const grid = document.createElement('div');
  grid.className = 'tracks-grid';

  tracks.forEach((t, localI) => {
    const globalI = (DATA.tracks || []).indexOf(t);
    const card = document.createElement('div');
    card.className = 'track-card';
    const isFilm = !!t.videoFile;

    if (isFilm) {
      /* ── VIDEO CARD ── */
      card.innerHTML = `
        <video class="track-card-video" src="${t.videoFile}"
          muted playsinline preload="metadata"
          style="width:100%;height:100%;object-fit:cover;display:block;
                 position:absolute;inset:0;transition:filter 0.4s;">
        </video>
        <div class="track-card-overlay">
          <div>
            <div class="track-genre">${t.genre || ''}</div>
            <div class="track-title">${t.title}</div>
            <div class="track-client">${t.client || ''}</div>
          </div>
          <div class="track-bottom">
            <div class="waveform-bars" style="display:none"></div>
            <div class="track-play-icon">
              <svg width="10" height="12" viewBox="0 0 10 12" fill="white"><polygon points="0,0 10,6 0,12"/></svg>
            </div>
          </div>
        </div>`;

      const vid = card.querySelector('video');

      /* Set poster = first frame */
      vid.addEventListener('loadeddata', () => {
        vid.currentTime = t.previewStart || 0;
      }, { once: true });

      card.addEventListener('mouseenter', () => {
        vid.currentTime = t.previewStart || 0;
        vid.play().catch(() => {});
        vid.style.filter = 'brightness(0.45)';
        card.classList.add('playing');
      });
      card.addEventListener('mouseleave', () => {
        vid.pause();
        vid.currentTime = t.previewStart || 0;
        vid.style.filter = 'brightness(0.75)';
        card.classList.remove('playing');
      });

    } else {
      /* ── AUDIO CARD ── */
      const cover = t.coverImage
        ? `<img class="track-card-cover" src="${t.coverImage}" alt="${t.title}" loading="lazy">`
        : `<div class="track-card-placeholder"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" style="opacity:0.1"><circle cx="24" cy="24" r="20" stroke="white" stroke-width="1"/><circle cx="24" cy="24" r="8" stroke="white" stroke-width="1"/><circle cx="24" cy="24" r="3" fill="white"/></svg></div>`;

      card.innerHTML = `
        ${cover}
        <div class="track-card-overlay">
          <div>
            <div class="track-genre">${t.genre || ''}</div>
            <div class="track-title">${t.title}</div>
            <div class="track-client">${t.client || ''}</div>
          </div>
          <div class="track-bottom">
            <div class="waveform-bars"><span></span><span></span><span></span><span></span><span></span></div>
            <div class="track-play-icon">
              <svg width="10" height="12" viewBox="0 0 10 12" fill="white"><polygon points="0,0 10,6 0,12"/></svg>
            </div>
          </div>
        </div>`;

      card.addEventListener('mouseenter', () => {
        hoverTimeout = setTimeout(() => playTrack(globalI, card), 180);
      });
      card.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimeout);
        if (currentCard === card) stopAudio();
      });
      card.addEventListener('click', () => {
        if (currentCard === card && isPlaying) stopAudio();
        else playTrack(globalI, card);
      });
    }

    grid.appendChild(card);
  });

  wrap.appendChild(grid);
  return wrap;
}

/* ── AUDIO PLAYER ───────────────────────── */
function playTrack(index, card) {
  const t = DATA.tracks[index];
  if (!t || !t.audioFile) return;
  if (currentCard && currentCard !== card) currentCard.classList.remove('playing');
  currentCard = card;
  currentIndex = index;

  if (audio.dataset.src !== t.audioFile) {
    audio.src = t.audioFile;
    audio.dataset.src = t.audioFile;
    audio.load();
    if (t.previewStart) {
      audio.addEventListener('loadedmetadata', () => {
        audio.currentTime = t.previewStart;
      }, { once: true });
    }
  }

  audio.play().then(() => {
    isPlaying = true;
    card.classList.add('playing');
    updateBar(t);
    showBar(true);
    setPlayIcon(true);
  }).catch(() => {});

  audio.ontimeupdate = () => {
    updateProgress();
    if (t.previewStart !== undefined && audio.currentTime > t.previewStart + 30) {
      audio.currentTime = t.previewStart;
    }
  };
  audio.onended = () => {
    card.classList.remove('playing');
    isPlaying = false;
    setPlayIcon(false);
  };
}

function stopAudio() {
  audio.pause();
  isPlaying = false;
  if (currentCard) currentCard.classList.remove('playing');
  setPlayIcon(false);
}

function togglePlay() {
  if (isPlaying) stopAudio();
  else if (currentCard) {
    audio.play().then(() => {
      isPlaying = true;
      currentCard.classList.add('playing');
      setPlayIcon(true);
    });
  }
}

/* ── PLAYER BAR ─────────────────────────── */
function buildPlayerBar() {
  const bar = document.getElementById('player-bar');
  if (!bar) return;
  bar.innerHTML = `
    <img id="player-cover" src="" alt="">
    <div id="player-info">
      <div id="player-title">—</div>
      <div id="player-genre"></div>
    </div>
    <div id="player-progress">
      <span class="time-label" id="t-cur">0:00</span>
      <div id="progress-track"><div id="progress-fill"></div></div>
      <span class="time-label" id="t-dur">—</span>
    </div>
    <div id="player-controls">
      <button class="ctrl-btn primary" id="pp-btn" aria-label="Play/Pause">
        <svg id="pp-icon" width="16" height="16" viewBox="0 0 16 16" fill="white"><polygon points="2,1 15,8 2,15"/></svg>
      </button>
      <button class="ctrl-btn" id="close-btn" aria-label="Schließen">
        <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.2" fill="none">
          <line x1="1" y1="1" x2="13" y2="13"/><line x1="13" y1="1" x2="1" y2="13"/>
        </svg>
      </button>
    </div>`;

  document.getElementById('pp-btn').addEventListener('click', togglePlay);
  document.getElementById('close-btn').addEventListener('click', () => { stopAudio(); showBar(false); });
  document.getElementById('progress-track').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
  });
}

function updateBar(t) {
  el('player-title', t.title);
  el('player-genre', (t.genre || '') + (t.client ? ' · ' + t.client : ''));
  const cover = document.getElementById('player-cover');
  if (cover) { cover.src = t.coverImage || ''; cover.style.display = t.coverImage ? 'block' : 'none'; }
}

function showBar(show) {
  document.getElementById('player-bar').classList.toggle('visible', show);
  document.body.style.paddingBottom = show ? '64px' : '0';
}

function updateProgress() {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  const fill = document.getElementById('progress-fill');
  if (fill) fill.style.width = pct + '%';
  el('t-cur', fmt(audio.currentTime));
  el('t-dur', fmt(audio.duration));
}

function setPlayIcon(playing) {
  const icon = document.getElementById('pp-icon');
  if (!icon) return;
  icon.innerHTML = playing
    ? '<rect x="2" y="1" width="4" height="14" fill="white"/><rect x="10" y="1" width="4" height="14" fill="white"/>'
    : '<polygon points="2,1 15,8 2,15" fill="white"/>';
}

function fmt(s) {
  if (isNaN(s)) return '0:00';
  return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
}

/* ── ABOUT ──────────────────────────────── */
function buildAbout() {
  const a = DATA.about || {}, ar = DATA.artist || {};
  el('about-name', ar.name || '');
  el('about-tagline', ar.tagline || '');
  el('about-bio-short', a.bioShort || '');
  el('about-bio-long', a.bioLong || '');

  const credits = document.getElementById('about-credits');
  if (credits && a.credits) {
    credits.innerHTML = a.credits.map(c =>
      `<div class="credit-row"><span class="credit-label">${c.label}</span><span class="credit-value">${c.value}</span></div>`
    ).join('');
  }

  const links = document.getElementById('about-links');
  if (links) {
    const parts = [];
    if (ar.email) parts.push(`<a href="mailto:${ar.email}" class="about-link">${ar.email}</a>`);
    if (ar.instagram) parts.push(`<a href="${ar.instagram}" class="about-link" target="_blank" rel="noopener">Instagram</a>`);
    if (ar.imdb) parts.push(`<a href="${ar.imdb}" class="about-link" target="_blank" rel="noopener">IMDb</a>`);
    links.innerHTML = parts.join('');
  }

  const imgs = document.getElementById('about-images');
  if (imgs && a.images) {
    imgs.innerHTML = a.images.map(img =>
      `<div class="about-img-wrap"><img src="${img.file}" alt="${img.caption||''}" loading="lazy"></div>`
    ).join('');
  }
}

/* ── PROJECTS ───────────────────────────── */
function buildProjects() {
  const p = DATA.projects || {};
  document.getElementById('gate-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('gate-input');
    if (input.value === p.password) {
      document.getElementById('projects-gate').style.display = 'none';
      const content = document.getElementById('projects-content');
      content.classList.add('unlocked');
      const grid = document.getElementById('projects-grid');
      grid.innerHTML = (p.items || []).map(item => `
        <div class="project-item">
          <div class="project-clip">
            <iframe src="${item.clipUrl}" title="${item.title}" allowfullscreen loading="lazy"></iframe>
          </div>
          <div class="project-info">
            <div class="project-year">${item.year || ''} · ${item.client || ''}</div>
            <div class="project-title">${item.title}</div>
            <div class="project-desc">${item.description || ''}</div>
            ${item.fullUrl ? `<a href="${item.fullUrl}" class="full-link" target="_blank" rel="noopener">Vollversion ansehen →</a>` : ''}
          </div>
        </div>`).join('');
    } else {
      const input = document.getElementById('gate-input');
      input.classList.add('error');
      input.value = '';
      setTimeout(() => input.classList.remove('error'), 500);
    }
  });
}

function el(id, text) {
  const e = document.getElementById(id);
  if (e && text !== undefined) e.textContent = text;
}

document.addEventListener('DOMContentLoaded', init);

/* ── SCROLL REVEAL ── */
function initScrollReveal() {
  const teaser1  = document.getElementById('sc-teaser-1');
  const teaser2  = document.getElementById('sc-teaser-2');
  const player   = document.getElementById('sc-player-section');
  const bgLayer  = document.getElementById('sc-bg-layer');
  const wrap     = document.getElementById('sc-teaser-wrap');

  if (!teaser1 || !teaser2) return;

  const lines1 = teaser1.querySelectorAll('.sc-teaser-line');
  const lines2 = teaser2.querySelectorAll('.sc-teaser-line');

  /* — IntersectionObserver for fade-in/out — */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const lines = entry.target.querySelectorAll('.sc-teaser-line');
      if (entry.isIntersecting) {
        lines.forEach((l, i) => {
          setTimeout(() => {
            l.classList.remove('fade-out');
            l.classList.add('fade-in');
          }, i * 120);
        });
        if (entry.target === player) entry.target.classList.add('visible');
      } else {
        lines.forEach(l => {
          l.classList.remove('fade-in');
          l.classList.add('fade-out');
        });
      }
    });
  }, { threshold: 0.3 });

  [teaser1, teaser2, player].filter(Boolean).forEach(t => io.observe(t));

  /* — Scroll progress: black → white bg — */
  if (!bgLayer || !wrap) return;

  function onScroll() {
    const wrapRect  = wrap.getBoundingClientRect();
    const wrapH     = wrap.offsetHeight;
    const scrolled  = -wrapRect.top;
    const half      = wrapH / 2;

    let progress = 0;
    if (scrolled > 0) {
      progress = Math.min(1, Math.max(0, (scrolled - half * 0.3) / (half * 0.7)));
    }
    bgLayer.style.opacity = progress;

    /* Adapt teaser-2 text color as bg brightens */
    const dark = Math.round((1 - progress) * 255);
    const light = Math.round(progress * 85);
    const textColor = `rgb(${light},${light},${light})`;
    const accentColor = `rgba(${light},${light},${light},0.55)`;
    lines2.forEach((l, i) => {
      l.style.color = i === 0 ? textColor : accentColor;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

document.addEventListener('DOMContentLoaded', initScrollReveal);
