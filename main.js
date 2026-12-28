/**
 * main.js — Conecta o motor 16-bit (game.js) com a UI Stardew Valley (retratos, diálogos, modais, álbum e touch).
 */

import { CONFIG, MEMORIAS } from './dados.js';
import { Nosso2026Game } from './game.js';
import { sound } from './audio.js';

const PORTRAITS = {
  brilhinho: 'assets/portrait_brilhinho.png',
  ventinho: 'assets/portrait_ventinho.png',
  capivara: 'assets/portrait_capivara.png',
  macaquinho: 'assets/portrait_macaquinho.png',
};

const canvas = document.getElementById('game-canvas');
const loginScreen = document.getElementById('login-screen');
const loginCard = document.getElementById('login-card');
const loginForm = document.getElementById('login-form');
const loginUser = document.getElementById('login-user');
const loginPass = document.getElementById('login-pass');
const loginTogglePass = document.getElementById('login-toggle-pass');
const loginError = document.getElementById('login-error');
const titleScreen = document.getElementById('title-screen');
const hud = document.getElementById('hud');

const hudAvatar = document.getElementById('hud-avatar');
const hudRegion = document.getElementById('hud-region');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudProgressText = document.getElementById('hud-progress-text');
const btnSwitch = document.getElementById('btn-switch');
const btnPets = document.getElementById('btn-pets');
const btnAlbum = document.getElementById('btn-album');
const btnMute = document.getElementById('btn-mute');
const actionPrompt = document.getElementById('action-prompt');

const dialogueBox = document.getElementById('dialogue-box');
const dialogueText = document.getElementById('dialogue-text');
const dialoguePortrait = document.getElementById('dialogue-portrait');
const dialogueSpeaker = document.getElementById('dialogue-speaker');

const memoryModal = document.getElementById('memory-modal');
const albumModal = document.getElementById('album-modal');
const letterModal = document.getElementById('letter-modal');

// Preenche textos configuráveis da tela inicial
document.getElementById('title-heading').textContent = CONFIG.titulo;
document.getElementById('title-subtitle').textContent = CONFIG.subtitulo;

// Lógica da tela de login
if (loginTogglePass && loginPass) {
  loginTogglePass.addEventListener('click', () => {
    const showing = loginPass.type === 'text';
    loginPass.type = showing ? 'password' : 'text';
    loginTogglePass.textContent = showing ? '👁️' : '🙈';
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const expectedUser = (CONFIG.login?.usuario || '').trim().toLowerCase();
    const expectedPass = (CONFIG.login?.senha || '').trim();
    const typedUser = (loginUser?.value || '').trim().toLowerCase();
    const typedPass = (loginPass?.value || '').trim();

    if (typedUser === expectedUser && typedPass === expectedPass) {
      loginError?.classList.add('hidden');
      sound.playMemoryOpen();
      loginScreen?.classList.add('hidden');
      titleScreen?.classList.remove('hidden');
    } else {
      sound.playSwitch();
      loginError?.classList.remove('hidden');
      if (loginCard) {
        loginCard.classList.remove('login-shake');
        void loginCard.offsetWidth;
        loginCard.classList.add('login-shake');
      }
      loginPass?.select();
    }
  });
}

let currentGame = null;
let dialogueTimer = null;

function showDialogue({ speakerKey, speakerName, text }) {
  dialogueText.textContent = text;
  dialogueSpeaker.textContent = speakerName;
  dialoguePortrait.src = PORTRAITS[speakerKey] || PORTRAITS.brilhinho;
  dialogueBox.classList.remove('hidden');

  clearTimeout(dialogueTimer);
  dialogueTimer = setTimeout(() => {
    dialogueBox.classList.add('hidden');
  }, 4600);
}

dialogueBox.addEventListener('click', () => {
  clearTimeout(dialogueTimer);
  dialogueBox.classList.add('hidden');
});

const lightboxModal = document.getElementById('lightbox-modal');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxClose = document.getElementById('lightbox-close');

let lightboxState = null;

function renderLightbox() {
  if (!lightboxState) return;
  const { fotos, idx, title } = lightboxState;
  lightboxImg.src = fotos[idx];
  lightboxImg.alt = title;
  lightboxCaption.textContent = fotos.length > 1 ? `${title} · ${idx + 1} / ${fotos.length}` : title;
  lightboxPrev.classList.toggle('hidden', fotos.length <= 1);
  lightboxNext.classList.toggle('hidden', fotos.length <= 1);
}

function openLightbox(fotos, startIdx, title) {
  if (!fotos || fotos.length === 0) return;
  lightboxState = { fotos, idx: startIdx || 0, title };
  renderLightbox();
  lightboxModal.classList.remove('hidden');
}

function closeLightbox() {
  lightboxState = null;
  lightboxModal.classList.add('hidden');
}

function stepLightbox(delta) {
  if (!lightboxState || lightboxState.fotos.length <= 1) return;
  lightboxState.idx = (lightboxState.idx + delta + lightboxState.fotos.length) % lightboxState.fotos.length;
  renderLightbox();
}

lightboxClose?.addEventListener('click', closeLightbox);
lightboxPrev?.addEventListener('click', (e) => {
  e.stopPropagation();
  stepLightbox(-1);
});
lightboxNext?.addEventListener('click', (e) => {
  e.stopPropagation();
  stepLightbox(1);
});
lightboxModal?.addEventListener('click', (e) => {
  if (e.target === lightboxModal) closeLightbox();
});

// Suporte a swipe (arrastar o dedo) no lightbox em celular
let lbTouchX = null;
lightboxModal?.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) lbTouchX = e.touches[0].clientX;
}, { passive: true });
lightboxModal?.addEventListener('touchend', (e) => {
  if (lbTouchX === null || !lightboxState) return;
  const dx = e.changedTouches[0].clientX - lbTouchX;
  lbTouchX = null;
  if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
}, { passive: true });

let activeGallery = null;

function openMemoryModal(mem) {
  dialogueBox.classList.add('hidden');
  const regMap = {
    verao: 'VERÃO',
    outono: 'OUTONO',
    inverno: 'INVERNO',
    primavera: 'PRIMAVERA',
  };
  document.getElementById('mem-badge').textContent = `${mem.mes} · ${regMap[mem.regiao] || '2026'}`;
  document.getElementById('mem-title').textContent = `${mem.emoji || '✨'} ${mem.titulo}`;
  document.getElementById('mem-meta').textContent = `${mem.data} · ${mem.local}`;
  document.getElementById('mem-story').textContent = mem.texto;
  document.getElementById('mem-caption').textContent = mem.nota || mem.local;

  const media = document.getElementById('mem-media');
  media.innerHTML = '';
  activeGallery = null;

  const fotos = Array.isArray(mem.fotos) && mem.fotos.length > 0
    ? mem.fotos
    : mem.foto
      ? [mem.foto]
      : [];

  if (fotos.length === 1) {
    const wrap = document.createElement('div');
    wrap.className = 'photo-zoom-wrap';
    wrap.title = 'Clique para ampliar em tela cheia';
    const img = document.createElement('img');
    img.src = fotos[0];
    img.alt = mem.titulo;
    img.className = 'photo-zoomable';
    const badge = document.createElement('span');
    badge.className = 'photo-zoom-badge';
    badge.textContent = '🔍 Ampliar';
    wrap.appendChild(img);
    wrap.appendChild(badge);
    wrap.addEventListener('click', () => openLightbox(fotos, 0, mem.titulo));
    media.appendChild(wrap);
  } else if (fotos.length > 1) {
    let idx = 0;
    const stage = document.createElement('div');
    stage.className = 'gallery-stage';

    const mainImg = document.createElement('img');
    mainImg.src = fotos[0];
    mainImg.alt = `${mem.titulo} (1/${fotos.length})`;
    mainImg.className = 'photo-zoomable';
    mainImg.title = 'Clique para ampliar em tela cheia';
    mainImg.addEventListener('click', () => openLightbox(fotos, idx, mem.titulo));

    const zoomBadge = document.createElement('span');
    zoomBadge.className = 'photo-zoom-badge';
    zoomBadge.textContent = '🔍 Ampliar';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'gallery-nav gallery-prev';
    prevBtn.setAttribute('aria-label', 'Foto anterior');
    prevBtn.textContent = '◀';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'gallery-nav gallery-next';
    nextBtn.setAttribute('aria-label', 'Próxima foto');
    nextBtn.textContent = '▶';

    const counter = document.createElement('div');
    counter.className = 'gallery-counter';
    counter.textContent = `1 / ${fotos.length}`;

    stage.appendChild(mainImg);
    stage.appendChild(zoomBadge);
    stage.appendChild(prevBtn);
    stage.appendChild(nextBtn);
    stage.appendChild(counter);
    media.appendChild(stage);

    const thumbs = document.createElement('div');
    thumbs.className = 'gallery-thumbs';
    const thumbBtns = fotos.map((src, i) => {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.className = `gallery-thumb${i === 0 ? ' active' : ''}`;
      tb.setAttribute('aria-label', `Ver foto ${i + 1}`);
      const ti = document.createElement('img');
      ti.src = src;
      ti.alt = `${mem.titulo} ${i + 1}`;
      ti.loading = 'lazy';
      ti.decoding = 'async';
      tb.appendChild(ti);
      tb.addEventListener('click', () => goTo(i));
      thumbs.appendChild(tb);
      return tb;
    });
    media.appendChild(thumbs);

    const goTo = (nextIdx) => {
      idx = (nextIdx + fotos.length) % fotos.length;
      mainImg.src = fotos[idx];
      mainImg.alt = `${mem.titulo} (${idx + 1}/${fotos.length})`;
      counter.textContent = `${idx + 1} / ${fotos.length}`;
      thumbBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    };

    // Suporte a swipe (arrastar o dedo) direto na foto dentro do modal
    let galTouchX = null;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) galTouchX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (galTouchX === null) return;
      const dx = e.changedTouches[0].clientX - galTouchX;
      galTouchX = null;
      if (Math.abs(dx) > 40) goTo(dx < 0 ? idx + 1 : idx - 1);
    }, { passive: true });

    prevBtn.addEventListener('click', () => goTo(idx - 1));
    nextBtn.addEventListener('click', () => goTo(idx + 1));
    activeGallery = { prev: () => goTo(idx - 1), next: () => goTo(idx + 1) };
  } else {
    const ph = document.createElement('div');
    ph.className = 'memory-photo-placeholder';
    ph.innerHTML = `
      <div class="big-emoji">${mem.emoji || '📷'}</div>
      <div class="ph-title">ESPAÇO PARA FOTO DE ${mem.mes}</div>
      <div class="ph-sub">Coloque sua foto em <strong>fotos/${mem.id}.jpg</strong> e atualize o campo <code>fotos</code> em <strong>dados.js</strong></div>
    `;
    media.appendChild(ph);
  }

  memoryModal.classList.remove('hidden');
}

function stopLetterVideo() {
  const vid = document.getElementById('letter-video');
  if (vid) {
    vid.pause();
  }
  sound.pausedForVideo = false;
}

function closeModals() {
  closeLightbox();
  stopLetterVideo();
  activeGallery = null;
  memoryModal.classList.add('hidden');
  albumModal.classList.add('hidden');
  letterModal.classList.add('hidden');
  currentGame?.setPaused(false);
}

function renderAlbum() {
  const progress = currentGame.getProgress();
  const visitedSet = new Set(progress.visitedIds);
  const grid = document.getElementById('album-grid');
  grid.innerHTML = '';

  document.getElementById('album-subtitle').textContent =
    `${progress.count} de ${progress.total} memórias descobertas · clique para visitar`;

  const nextIdx = currentGame.getNextRequiredIndex();

  MEMORIAS.forEach((mem, idx) => {
    const isVisited = visitedSet.has(mem.id);
    const isNext = !isVisited && idx === nextIdx;
    const isLocked = !isVisited && idx > nextIdx;
    const photoCount = Array.isArray(mem.fotos) ? mem.fotos.length : mem.foto ? 1 : 0;
    const photoLabel = photoCount > 1 ? `📷 ${photoCount} fotos` : '📷 1 foto';
    const prevMem = idx > 0 ? MEMORIAS[idx - 1] : null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `album-item${isVisited ? ' visited' : ''}${isNext ? ' next-target' : ''}${isLocked ? ' locked' : ''}`;
    btn.disabled = isLocked;
    btn.innerHTML = `
      <div class="album-item-top">
        <span>${mem.emoji || '✨'} ${mem.mes}</span>
        <span>${isVisited ? '✓' : isNext ? '★' : '🔒'}</span>
      </div>
      <div class="album-item-title">${isVisited ? mem.titulo : isNext ? `Próximo objetivo (${mem.mes})` : `Bloqueada (${mem.mes})`}</div>
      <div class="album-item-place">${mem.local} · ${photoLabel}</div>
      <div class="album-item-action">${
        isVisited
          ? 'Reabrir / Ir até lá →'
          : isNext
            ? 'Ir até o próximo objetivo →'
            : `Colete ${prevMem ? prevMem.mes : 'a anterior'} primeiro 🔒`
      }</div>
    `;
    if (!isLocked) {
      btn.addEventListener('click', () => {
        albumModal.classList.add('hidden');
        currentGame.setPaused(false);
        currentGame.teleportToMemory(mem);
      });
    }
    grid.appendChild(btn);
  });
}

function openFinalLetter(letter) {
  dialogueBox.classList.add('hidden');
  document.getElementById('letter-title').textContent = letter.titulo;
  document.getElementById('letter-date').textContent = letter.data;

  const photoWrap = document.getElementById('letter-photo-wrap');
  photoWrap.innerHTML = '';
  if (letter.video) {
    const video = document.createElement('video');
    video.id = 'letter-video';
    video.className = 'letter-video';
    video.src = letter.video;
    if (letter.foto) video.poster = letter.foto;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.addEventListener('play', () => {
      sound.pausedForVideo = true;
    });
    video.addEventListener('pause', () => {
      sound.pausedForVideo = false;
    });
    video.addEventListener('ended', () => {
      sound.pausedForVideo = false;
    });
    photoWrap.appendChild(video);

    const caption = document.createElement('div');
    caption.className = 'letter-video-caption';
    caption.textContent = '🎬 Aperte o play para assistir à mensagem especial do Ventinho (com legendas 💛)';
    photoWrap.appendChild(caption);
    photoWrap.style.display = 'block';
  } else if (letter.foto) {
    const img = document.createElement('img');
    img.src = letter.foto;
    img.alt = letter.titulo;
    photoWrap.appendChild(img);
    photoWrap.style.display = 'block';
  } else {
    photoWrap.style.display = 'none';
  }

  const body = document.getElementById('letter-body');
  body.innerHTML = '';
  for (const p of letter.paragrafos) {
    const el = document.createElement('p');
    el.textContent = p;
    body.appendChild(el);
  }
  document.getElementById('letter-signature').textContent = letter.assinatura;
  letterModal.classList.remove('hidden');
}

function updateHud(progress) {
  const pct = Math.round((progress.count / progress.total) * 100);
  hudProgressFill.style.width = `${pct}%`;
  hudProgressText.textContent = `${progress.count}/${progress.total}`;
  hudRegion.textContent = progress.region;
  hudAvatar.src = PORTRAITS[progress.leadKey] || PORTRAITS.brilhinho;
  btnSwitch.textContent =
    progress.leadKey === 'brilhinho'
      ? `★ ${CONFIG.casal.ela.nome}`
      : `★ ${CONFIG.casal.ele.nome}`;
}

let titleCastTimer = null;

function renderTitleCast(sprites) {
  const strip = document.getElementById('cast-strip');
  const items = [
    { frames: sprites.capivara.right, label: CONFIG.casal.ela.pet },
    { frames: sprites.brilhinho.down, label: CONFIG.casal.ela.nome },
    { frames: sprites.ventinho.down, label: CONFIG.casal.ele.nome },
    { frames: sprites.macaquinho.left, label: CONFIG.casal.ele.pet },
  ];

  strip.innerHTML = '';
  const canvases = [];
  for (const it of items) {
    const box = document.createElement('div');
    box.className = 'cast-item';
    const c = document.createElement('canvas');
    c.width = it.frames[0].width;
    c.height = it.frames[0].height;
    const cctx = c.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.drawImage(it.frames[0], 0, 0);
    const label = document.createElement('span');
    label.textContent = it.label;
    box.appendChild(c);
    box.appendChild(label);
    strip.appendChild(box);
    canvases.push({ ctx: cctx, c, frames: it.frames });
  }

  if (titleCastTimer) clearInterval(titleCastTimer);
  let step = 0;
  const titleEl = document.getElementById('title-screen');
  titleCastTimer = setInterval(() => {
    if (titleEl && titleEl.classList.contains('hidden')) return;
    step++;
    for (const entry of canvases) {
      const fr = entry.frames[step % entry.frames.length];
      entry.ctx.clearRect(0, 0, entry.c.width, entry.c.height);
      entry.ctx.drawImage(fr, 0, 0);
    }
  }, 220);
}

currentGame = new Nosso2026Game(canvas, {
  onSpritesReady: (sprites) => renderTitleCast(sprites),
  onProgressChange: (p) => updateHud(p),
  onRegionChange: (reg) => {
    hudRegion.textContent = reg;
  },
  onDialogue: (dlg) => showDialogue(dlg),
  onNearbyChange: (target) => {
    if (!target) {
      actionPrompt.classList.add('hidden');
      return;
    }
    actionPrompt.textContent = `✨ [E] ${target.label}`;
    actionPrompt.classList.remove('hidden');
  },
  onOpenMemory: (mem) => openMemoryModal(mem),
  onOpenFinalLetter: (letter) => openFinalLetter(letter),
  onToggleAlbum: () => {
    if (!albumModal.classList.contains('hidden')) {
      closeModals();
    } else {
      currentGame.setPaused(true);
      renderAlbum();
      albumModal.classList.remove('hidden');
    }
  },
});

renderTitleCast(currentGame.sprites);
updateHud(currentGame.getProgress());

const musicToast = document.getElementById('music-toast');
let musicToastTimer = null;

function showMusicToast() {
  if (!musicToast || sound.muted) return;
  musicToast.classList.remove('hidden');
  clearTimeout(musicToastTimer);
  musicToastTimer = setTimeout(() => {
    musicToast.classList.add('hidden');
  }, 5200);
}

const introModal = document.getElementById('intro-modal');
const preloadedUrls = new Set();

function preloadUpcomingPhotos() {
  if (!currentGame) return;
  const nextIdx = currentGame.getNextRequiredIndex();
  const nextMem = MEMORIAS[nextIdx];
  if (!nextMem || !Array.isArray(nextMem.fotos)) return;
  for (const url of nextMem.fotos.slice(0, 2)) {
    if (preloadedUrls.has(url)) continue;
    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

function finishIntroAndPlay() {
  if (!introModal || introModal.classList.contains('hidden')) return;
  introModal.classList.add('hidden');
  currentGame.startGame();
  showMusicToast();
  preloadUpcomingPhotos();
}

document.getElementById('intro-start')?.addEventListener('click', finishIntroAndPlay);
document.getElementById('intro-close')?.addEventListener('click', finishIntroAndPlay);

document.getElementById('btn-start').addEventListener('click', () => {
  titleScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  sound.startMusic();
  sound.playMemoryOpen();
  currentGame.setPaused(true);
  if (introModal) {
    introModal.classList.remove('hidden');
  } else {
    currentGame.startGame();
    showMusicToast();
  }
  preloadUpcomingPhotos();
});

btnSwitch.addEventListener('click', () => currentGame.switchLead());
btnPets.addEventListener('click', () => currentGame.petAnimals());

const openAlbumHandler = () => {
  dialogueBox.classList.add('hidden');
  currentGame.setPaused(true);
  renderAlbum();
  albumModal.classList.remove('hidden');
};
btnAlbum.addEventListener('click', openAlbumHandler);
document.getElementById('hud-status').addEventListener('click', openAlbumHandler);

btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
  if (!muted) showMusicToast();
  else musicToast?.classList.add('hidden');
});

actionPrompt.addEventListener('click', () => currentGame.triggerInteraction());

document.getElementById('mem-close').addEventListener('click', closeModals);
document.getElementById('mem-back').addEventListener('click', closeModals);
document.getElementById('mem-open-album').addEventListener('click', () => {
  memoryModal.classList.add('hidden');
  renderAlbum();
  albumModal.classList.remove('hidden');
});

document.getElementById('album-close').addEventListener('click', closeModals);
document.getElementById('btn-reset').addEventListener('click', () => {
  currentGame.resetProgress();
  renderAlbum();
});

document.getElementById('letter-close').addEventListener('click', closeModals);
document.getElementById('letter-back').addEventListener('click', closeModals);
document.getElementById('letter-album')?.addEventListener('click', () => {
  stopLetterVideo();
  letterModal.classList.add('hidden');
  renderAlbum();
  albumModal.classList.remove('hidden');
});

function downloadLetterCard(letter) {
  const W = 900;
  const pad = 54;
  const textW = W - pad * 2;
  const tmp = document.createElement('canvas');
  const tctx = tmp.getContext('2d');
  tctx.font = '700 22px Nunito, sans-serif';

  const wrapLines = (text) => {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (tctx.measureText(test).width > textW) {
        if (cur) lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const paraLines = (letter.paragrafos || []).map(wrapLines);
  const totalLines = paraLines.reduce((acc, l) => acc + l.length, 0);
  const textHeight = totalLines * 34 + paraLines.length * 18;
  const photoH = letter.foto ? 340 : 0;
  const H = 190 + photoH + textHeight + 120;

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Moldura madeira & pergaminho Stardew Valley
  ctx.fillStyle = '#4a210b';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b86d32';
  ctx.fillRect(10, 10, W - 20, H - 20);
  ctx.fillStyle = '#4a210b';
  ctx.fillRect(20, 20, W - 40, H - 40);
  ctx.fillStyle = '#fce8be';
  ctx.fillRect(26, 26, W - 52, H - 52);

  // Cabeçalho
  ctx.fillStyle = '#7b3f19';
  ctx.fillRect(pad, 50, 290, 28);
  ctx.fillStyle = '#fff5d6';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('MIRANTE DE 2026 · O ANO DOS SONHOS', pad + 12, 69);

  ctx.fillStyle = '#4a210b';
  ctx.font = '800 32px Nunito, sans-serif';
  ctx.fillText(letter.titulo || 'Para a minha Brilhinho', pad, 120);
  ctx.fillStyle = '#7a4b2a';
  ctx.font = '700 18px Nunito, sans-serif';
  ctx.fillText(letter.data || 'Fim de 2026', pad, 150);

  const finishDraw = (img) => {
    let y = 175;
    if (img) {
      const boxW = textW;
      const boxH = 310;
      ctx.fillStyle = '#fffdf6';
      ctx.fillRect(pad, y, boxW, boxH);
      ctx.strokeStyle = '#4a210b';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, y, boxW, boxH);
      const ratio = Math.min((boxW - 20) / img.naturalWidth, (boxH - 20) / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      ctx.drawImage(img, pad + (boxW - dw) / 2, y + (boxH - dh) / 2, dw, dh);
      y += boxH + 34;
    }

    ctx.fillStyle = '#3b1e0d';
    ctx.font = '700 22px Nunito, sans-serif';
    for (const lines of paraLines) {
      for (const line of lines) {
        ctx.fillText(line, pad, y);
        y += 34;
      }
      y += 18;
    }

    ctx.fillStyle = '#9e2a2b';
    ctx.font = '800 24px Nunito, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(letter.assinatura || 'Com todo amor, Ventinho', W - pad, H - 56);

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'Carta_O_Ano_dos_Sonhos.png';
    a.click();
  };

  if (letter.foto) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finishDraw(img);
    img.onerror = () => finishDraw(null);
    img.src = letter.foto;
  } else {
    finishDraw(null);
  }
}

document.getElementById('letter-save')?.addEventListener('click', () => {
  downloadLetterCard(CONFIG.cartaFinal);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (introModal && !introModal.classList.contains('hidden')) {
      finishIntroAndPlay();
      return;
    }
    if (lightboxState && !lightboxModal.classList.contains('hidden')) {
      closeLightbox();
      return;
    }
    if (
      !memoryModal.classList.contains('hidden') ||
      !albumModal.classList.contains('hidden') ||
      !letterModal.classList.contains('hidden')
    ) {
      closeModals();
    }
  } else if (lightboxState && !lightboxModal.classList.contains('hidden')) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
    }
  } else if (activeGallery && !memoryModal.classList.contains('hidden')) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activeGallery.prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      activeGallery.next();
    }
  }
});

// Minimapa clicável no HUD (recolhido por padrão em telas mobile para deixar mais espaço!)
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapBody = document.getElementById('minimap-body');
const minimapToggle = document.getElementById('minimap-toggle');
const btnGoNext = document.getElementById('btn-go-next');

if (minimapCanvas) {
  currentGame.attachMinimap(minimapCanvas);
  minimapCanvas.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const rect = minimapCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    currentGame.navigateFromMinimap(nx, ny);
  });
}

if (minimapToggle && minimapBody) {
  if (window.innerWidth <= 720) {
    minimapBody.classList.add('collapsed');
    minimapToggle.textContent = '+';
  }
  minimapToggle.addEventListener('click', () => {
    const collapsed = minimapBody.classList.toggle('collapsed');
    minimapToggle.textContent = collapsed ? '+' : '−';
  });
}

if (btnGoNext) {
  btnGoNext.addEventListener('click', (e) => {
    e.stopPropagation();
    currentGame.walkToNextObjective();
  });
}

const dirVec = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const start = (e) => {
    e.preventDefault();
    const [vx, vy] = dirVec[dir];
    currentGame.setJoystickVector(vx, vy);
  };
  const stop = (e) => {
    e.preventDefault();
    currentGame.setJoystickVector(0, 0);
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
});

// Registra o Service Worker para permitir instalar como app (PWA) no Android
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
