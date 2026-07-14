/* ─────────────────────────────────────────────
   ALEX MORGAN — Portfolio JS
   ───────────────────────────────────────────── */

'use strict';

/* ── Cursor glow ── */
const cursorGlow = document.getElementById('cursorGlow');
if (cursorGlow) {
  document.addEventListener('mousemove', e => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top  = e.clientY + 'px';
  });
}

/* ── Navbar scroll ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ── Mobile hamburger ── */
const hamburger = document.getElementById('hamburger');
if (hamburger) {
  hamburger.addEventListener('click', e => {
    e.stopPropagation();
    document.body.classList.toggle('nav-open');
  });
  // close on nav link click
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => document.body.classList.remove('nav-open'));
  });
}

// close when clicking outside the navbar
document.addEventListener('click', e => {
  if (document.body.classList.contains('nav-open')) {
    const navbar = document.getElementById('navbar');
    if (navbar && !navbar.contains(e.target)) {
      document.body.classList.remove('nav-open');
    }
  }
});

/* ── Scroll reveal ── */
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObs.observe(el));

/* ── Skill bars animate on scroll ── */
const skillFills = document.querySelectorAll('.skill-fill');
if (skillFills.length) {
  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.w + '%';
        skillObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  skillFills.forEach(el => skillObs.observe(el));
}

/* ─────────────────────────────────────────────
   VIDEO GRID — build cards & auto-play
   ───────────────────────────────────────────── */

const videoData = [
  { src: 'video/2.mp4', tag: 'SHORT FILM',  title: 'Echoes of Light',   desc: 'Award-winning narrative short, 8 min.' },
  { src: 'video/3.mp4', tag: 'MUSIC VIDEO', title: 'Neon Drift',        desc: 'High-energy edit for indie artist release.' },
  { src: 'video/4.mp4', tag: 'SOCIAL',      title: 'Viral Series Ep.4', desc: 'Reel series — 2M+ combined views.' },
  { src: 'video/5.mp4', tag: 'MOTION',      title: 'Type in Motion',    desc: 'Kinetic typography brand ident.' },
  { src: 'video/6.mp4', tag: 'COLOR GRADE', title: 'Golden Hour',       desc: 'Cinematic grade for travel documentary.' },
  { src: 'video/7.mp4', tag: 'COMMERCIAL',  title: 'Product Launch',    desc: 'Sleek product reveal film for e-commerce.' },
  { src: 'video/8.mp4', tag: 'SHORT FILM',  title: 'Urban Solitude',    desc: 'Street-photography-meets-cinema edit.' },
];

const grid = document.getElementById('videoGrid');

if (grid) {
  videoData.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'video-card reveal';
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transitionDelay = (i * 0.08) + 's';
    card.innerHTML = `
      <div class="video-thumb">
        <video src="${item.src}" autoplay muted loop playsinline preload="metadata"></video>
        <button class="card-mute-btn" aria-label="Toggle mute">
          <svg class="icon-muted" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
          <svg class="icon-unmuted" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        </button>
        <div class="card-play-overlay">
          <div class="play-btn-circle">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          </div>
        </div>
      </div>
      <div class="card-info">
        <div class="card-tag">${item.tag}</div>
        <div class="card-title">${item.title}</div>
        <div class="card-desc">${item.desc}</div>
      </div>`;

    const vid   = card.querySelector('video');
    const muteBtn = card.querySelector('.card-mute-btn');
    const iconM   = muteBtn.querySelector('.icon-muted');
    const iconU   = muteBtn.querySelector('.icon-unmuted');

    /* Once metadata loads, set the thumb aspect ratio to video's natural ratio */
    const thumb = card.querySelector('.video-thumb');
    vid.addEventListener('loadedmetadata', () => {
      const w = vid.videoWidth;
      const h = vid.videoHeight;
      if (w && h) {
        // set padding-top trick for a stable frame before playback fills it
        vid.style.aspectRatio = `${w} / ${h}`;
      }
    }, { once: true });

    /* mute toggle */
    muteBtn.addEventListener('click', e => {
      e.stopPropagation();
      vid.muted = !vid.muted;
      iconM.style.display = vid.muted ? '' : 'none';
      iconU.style.display = vid.muted ? 'none' : '';
    });

    /* click card → open lightbox with this card's already-loaded video */
    card.querySelector('.card-play-overlay').addEventListener('click', () => openLightbox(vid));

    /* IntersectionObserver: play when visible, pause when not */
    const playObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { vid.play().catch(() => {}); }
        else { vid.pause(); }
      });
    }, { threshold: 0.25 });
    playObs.observe(card);

    grid.appendChild(card);

    /* reveal observer — register after appending */
    revealObs.observe(card);

    /* if already in viewport on load, show immediately */
    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
      card.classList.add('visible');
    }
  });
}

/* ─────────────────────────────────────────────
   SHOWREEL mute + progress bar
   ───────────────────────────────────────────── */

const reelVideo      = document.getElementById('reelVideo');
const reelMuteBtn    = document.getElementById('reelMuteBtn');
const reelProgressBar = document.getElementById('reelProgressBar');

if (reelVideo) {
  reelVideo.play().catch(() => {});

  /* progress bar */
  reelVideo.addEventListener('timeupdate', () => {
    if (reelVideo.duration) {
      const pct = (reelVideo.currentTime / reelVideo.duration) * 100;
      if (reelProgressBar) reelProgressBar.style.width = pct + '%';
    }
  });

  /* mute toggle */
  if (reelMuteBtn) {
    const mIcon = reelMuteBtn.querySelector('.icon-muted');
    const uIcon = reelMuteBtn.querySelector('.icon-unmuted');
    reelMuteBtn.addEventListener('click', () => {
      reelVideo.muted = !reelVideo.muted;
      mIcon.style.display = reelVideo.muted ? '' : 'none';
      uIcon.style.display = reelVideo.muted ? 'none' : '';
    });
  }
}

/* ─────────────────────────────────────────────
   LIGHTBOX — reuse already-loaded card video
   ───────────────────────────────────────────── */

const lightbox = document.getElementById('lightbox');
const lbClose  = document.getElementById('lbClose');
const lbMute   = document.getElementById('lbMute');
const lbInner  = lightbox ? lightbox.querySelector('.lb-inner') : null;

// Remove the static lbVideo from HTML — we'll inject the card's own video
const staticLbVideo = document.getElementById('lbVideo');
if (staticLbVideo) staticLbVideo.remove();

let activeCardVideo = null; // the card video currently shown in lightbox
let lbClone = null;         // cloned video element inside lightbox

function openLightbox(cardVid) {
  if (!lightbox || !lbInner) return;

  // Remove previous clone if any
  if (lbClone) { lbClone.remove(); lbClone = null; }

  activeCardVideo = cardVid;

  // Clone the card video — already buffered, no reload
  lbClone = cardVid.cloneNode(true);
  lbClone.id = 'lbVideoClone';
  lbClone.controls = true;
  lbClone.muted = true;
  lbClone.loop = false;
  lbClone.style.cssText = 'width:100%;height:auto;border-radius:16px;box-shadow:0 40px 100px rgba(0,0,0,0.8);';

  // Sync playback position
  lbClone.currentTime = cardVid.currentTime;

  // Insert before the mute button
  lbInner.insertBefore(lbClone, lbMute);

  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Pause card video, play lightbox clone from same position
  cardVid.pause();
  lbClone.play().catch(() => {});

  // Sync mute icon
  if (lbMute) {
    lbMute.querySelector('.icon-muted').style.display = '';
    lbMute.querySelector('.icon-unmuted').style.display = 'none';
  }
}

function closeLightbox() {
  if (!lightbox) return;

  if (lbClone) {
    lbClone.pause();
    // Resume card video from where lightbox left off
    if (activeCardVideo) {
      activeCardVideo.currentTime = lbClone.currentTime;
      activeCardVideo.play().catch(() => {});
    }
    lbClone.remove();
    lbClone = null;
  }

  activeCardVideo = null;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

if (lbClose)  lbClose.addEventListener('click', closeLightbox);
if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

if (lbMute) {
  lbMute.addEventListener('click', () => {
    if (!lbClone) return;
    lbClone.muted = !lbClone.muted;
    lbMute.querySelector('.icon-muted').style.display  = lbClone.muted ? '' : 'none';
    lbMute.querySelector('.icon-unmuted').style.display = lbClone.muted ? 'none' : '';
  });
}

/* ─────────────────────────────────────────────
   CONTACT FORM — validation + fake submit
   ───────────────────────────────────────────── */

const contactForm  = document.getElementById('contactForm');
const formSuccess  = document.getElementById('formSuccess');
const submitBtn    = document.getElementById('submitBtn');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    /* helpers */
    const setErr = (fieldId, errId, show) => {
      const f = document.getElementById(fieldId);
      const err = document.getElementById(errId);
      if (!f || !err) return;
      f.classList.toggle('error', show);
      err.classList.toggle('visible', show);
    };
    const val = id => (document.getElementById(id)?.value || '').trim();

    /* first name */
    const fnameOk = val('fname').length > 0;
    setErr('fname', 'fnameErr', !fnameOk);
    if (!fnameOk) valid = false;

    /* email */
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'));
    setErr('email', 'emailErr', !emailOk);
    if (!emailOk) valid = false;

    /* service */
    const serviceOk = val('service') !== '';
    setErr('service', 'serviceErr', !serviceOk);
    if (!serviceOk) valid = false;

    /* message */
    const msgOk = val('message').length > 10;
    setErr('message', 'msgErr', !msgOk);
    if (!msgOk) valid = false;

    if (!valid) return;

    /* simulate send */
    if (submitBtn) {
      submitBtn.querySelector('.btn-text').style.display  = 'none';
      submitBtn.querySelector('.btn-icon').style.display  = 'none';
      submitBtn.querySelector('.btn-loading').style.display = '';
      submitBtn.disabled = true;
    }

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.querySelector('.btn-text').style.display  = '';
        submitBtn.querySelector('.btn-icon').style.display  = '';
        submitBtn.querySelector('.btn-loading').style.display = 'none';
        submitBtn.disabled = false;
      }
      if (formSuccess) formSuccess.classList.add('visible');
      contactForm.reset();
      setTimeout(() => { if (formSuccess) formSuccess.classList.remove('visible'); }, 6000);
    }, 1800);
  });

  /* clear errors on input */
  contactForm.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', () => {
      el.classList.remove('error');
      const errEl = document.getElementById(el.id + 'Err');
      if (errEl) errEl.classList.remove('visible');
    });
  });
}
