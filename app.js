// 가톨릭 나눔영상 스튜디오 v14 — 1·2번 명확 분리 + 3초 카톡 선물 링크 + 무손실 MP4 상영용
const VIDEO_BASE_URL = window.VIDEO_BASE_URL || 'videos';

function trackEvent(name, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}

const state = {
  campaignId: 'shim_shorts',
  ratio: '9:16',
  videoSrc: `${VIDEO_BASE_URL}/shim_shorts_body.mp4`,
  mode: 'personal', // DEFAULT: 1번 개인 보내기 (내 세례명)
  bgColor: '#000000',
  logoImg: null,
  isPreviewing: false
};

const stageWrap = document.querySelector('.stage-wrap');
const canvas = document.getElementById('previewCanvas');
const ctx = canvas.getContext('2d');
const previewVideo = document.getElementById('previewVideo');
const previewBadge = document.getElementById('previewBadge');

const dioceseInput = document.getElementById('dioceseInput');
const parishInput = document.getElementById('parishInput');
const parishGreetingInput = document.getElementById('parishGreetingInput');
const greetingInput = document.getElementById('greetingInput');
const senderInput = document.getElementById('senderInput');
const logoFile = document.getElementById('logoFile');
const clearLogoBtn = document.getElementById('clearLogoBtn');

const shareLinkBtn = document.getElementById('shareLinkBtn');
const shareResultBox = document.getElementById('shareResultBox');
const shareResultMsg = document.getElementById('shareResultMsg');
const openGiftLinkBtn = document.getElementById('openGiftLinkBtn');
const nativeShareBtn = document.getElementById('nativeShareBtn');

const playEndingBtn = document.getElementById('playEndingBtn');
const downloadCardBtn = document.getElementById('downloadCardBtn');
const exportVideoBtn = document.getElementById('exportVideoBtn');
const progressBox = document.getElementById('progressBox');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

function drawMultiLine(targetCtx, text, cx, startY, lineH) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  lines.forEach((line, idx) => {
    targetCtx.fillText(line, cx, startY + idx * lineH);
  });
  return lines.length;
}

function drawEndingCard(targetCtx, W, H, alpha = 1.0) {
  targetCtx.save();
  targetCtx.fillStyle = state.bgColor;
  targetCtx.fillRect(0, 0, W, H);

  if (state.bgColor !== '#000000') {
    targetCtx.strokeStyle = `rgba(255, 255, 255, ${0.28 * alpha})`;
    targetCtx.lineWidth = Math.max(1, W / 1280);
    const mx = W * 0.032, my = H * 0.048;
    targetCtx.strokeRect(mx, my, W - mx * 2, H - my * 2);
  }

  targetCtx.globalAlpha = alpha;
  targetCtx.textAlign = 'center';
  targetCtx.textBaseline = 'middle';

  const isPortrait = H > W;
  const scale = isPortrait ? (W / 1080) * 1.05 : (W / 1280);
  const maxTextW = W * 0.88;

  if (state.mode === 'parish') {
    const diocese = dioceseInput.value.trim();
    const parish = parishInput.value.trim() || '○○성당';
    const pGreet = parishGreetingInput ? parishGreetingInput.value.trim() : '';
    const greetLines = pGreet ? pGreet.split('\n').filter(l => l.trim()).length : 0;

    if (state.logoImg) {
      const maxH = (isPortrait ? 130 : 92) * scale;
      const maxW = (isPortrait ? 420 : 320) * scale;
      const r = Math.min(maxW / state.logoImg.width, maxH / state.logoImg.height);
      const dw = state.logoImg.width * r;
      const dh = state.logoImg.height * r;

      if (pGreet) {
        targetCtx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        targetCtx.font = `700 ${Math.round((isPortrait ? 42 : 33) * scale)}px "Nanum Myeongjo", serif`;
        drawMultiLine(targetCtx, pGreet, W / 2, H * (isPortrait ? 0.34 : (greetLines > 1 ? 0.22 : 0.26)), (isPortrait ? 64 : 48) * scale);
        targetCtx.drawImage(state.logoImg, (W - dw) / 2, H * (isPortrait ? 0.50 : 0.49) - dh / 2, dw, dh);
        if (diocese) {
          targetCtx.fillStyle = '#fceac2';
          targetCtx.font = `700 ${Math.round((isPortrait ? 34 : 25) * scale)}px "Nanum Myeongjo", serif`;
          targetCtx.fillText(diocese, W / 2, H * (isPortrait ? 0.59 : 0.65), maxTextW);
        }
        targetCtx.fillStyle = '#ffffff';
        targetCtx.font = `800 ${Math.round((isPortrait ? 68 : 50) * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(parish, W / 2, H * (isPortrait ? (diocese ? 0.65 : 0.61) : (diocese ? 0.735 : 0.68)), maxTextW);
      } else {
        targetCtx.drawImage(state.logoImg, (W - dw) / 2, H * (isPortrait ? 0.41 : 0.36) - dh / 2, dw, dh);
        if (diocese) {
          targetCtx.fillStyle = '#fceac2';
          targetCtx.font = `700 ${Math.round((isPortrait ? 34 : 25) * scale)}px "Nanum Myeongjo", serif`;
          targetCtx.fillText(diocese, W / 2, H * (isPortrait ? 0.52 : 0.58), maxTextW);
        }
        targetCtx.fillStyle = '#ffffff';
        targetCtx.font = `800 ${Math.round((isPortrait ? 72 : 50) * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(parish, W / 2, H * (isPortrait ? (diocese ? 0.58 : 0.54) : (diocese ? 0.655 : 0.60)), maxTextW);
      }
    } else {
      if (pGreet) {
        targetCtx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        targetCtx.font = `700 ${Math.round((isPortrait ? 44 : 37) * scale)}px "Nanum Myeongjo", serif`;
        drawMultiLine(targetCtx, pGreet, W / 2, H * (isPortrait ? 0.38 : (greetLines > 1 ? 0.30 : 0.35)), (isPortrait ? 68 : 54) * scale);
        if (diocese) {
          targetCtx.fillStyle = '#fceac2';
          targetCtx.font = `700 ${Math.round((isPortrait ? 36 : 28) * scale)}px "Nanum Myeongjo", serif`;
          targetCtx.fillText(diocese, W / 2, H * (isPortrait ? 0.545 : 0.585), maxTextW);
        }
        targetCtx.fillStyle = '#ffffff';
        targetCtx.font = `800 ${Math.round((isPortrait ? 78 : 62) * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(parish, W / 2, H * (isPortrait ? (diocese ? 0.605 : 0.57) : (diocese ? 0.675 : 0.625)), maxTextW);
      } else {
        if (diocese) {
          targetCtx.fillStyle = '#fceac2';
          targetCtx.font = `700 ${Math.round((isPortrait ? 36 : 28) * scale)}px "Nanum Myeongjo", serif`;
          targetCtx.fillText(diocese, W / 2, H * 0.47, maxTextW);
        }
        targetCtx.fillStyle = '#ffffff';
        targetCtx.font = `800 ${Math.round((isPortrait ? 80 : 62) * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(parish, W / 2, H * (diocese ? 0.545 : 0.50), maxTextW);
      }
    }
  } else {
    const greeting = greetingInput.value.trim() || '오늘도 주님의 평화가\n함께하시길 기도합니다';
    const sender = senderInput.value.trim() || '라파엘 드림';
    const gLines = greeting.split('\n').filter(l => l.trim()).length;

    targetCtx.fillStyle = '#ffffff';
    targetCtx.font = `700 ${Math.round((isPortrait ? 46 : 40) * scale)}px "Nanum Myeongjo", serif`;
    drawMultiLine(targetCtx, greeting, W / 2, H * (isPortrait ? 0.40 : (gLines > 1 ? 0.38 : 0.42)), (isPortrait ? 70 : 58) * scale);

    targetCtx.fillStyle = '#fceac2';
    targetCtx.font = `800 ${Math.round((isPortrait ? 66 : 52) * scale)}px "Nanum Myeongjo", serif`;
    targetCtx.fillText(sender, W / 2, H * (isPortrait ? 0.575 : (gLines > 1 ? 0.625 : 0.585)), maxTextW);
  }

  targetCtx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  targetCtx.font = `400 ${Math.round((isPortrait ? 24 : 16) * scale)}px "Nanum Myeongjo", serif`;
  targetCtx.fillText('가톨릭 나눔영상', W / 2, H * 0.90);

  targetCtx.restore();
}

function renderPreview() {
  if (state.isPreviewing) return;
  drawEndingCard(ctx, canvas.width, canvas.height, 1.0);
}

// Build 0.1s Personalized Gift Link (/play/?...)
function buildGiftUrl() {
  const base = new URL('play/', window.location.href);
  const p = new URLSearchParams();
  p.set('ep', state.campaignId);
  p.set('mode', state.mode);
  if (state.mode === 'parish') {
    p.set('name', parishInput.value.trim() || '우리성당');
    const d = dioceseInput.value.trim();
    if (d && d !== '천주교 ○○교구') p.set('diocese', d);
    const m = parishGreetingInput.value.trim();
    if (m) p.set('msg', m);
  } else {
    p.set('name', senderInput.value.trim() || '라파엘 드림');
    const m = greetingInput.value.trim();
    if (m) p.set('msg', m);
  }
  if (state.bgColor !== '#000000') p.set('bg', state.bgColor);
  base.search = p.toString();
  return base.href;
}

async function copyTextSafe(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  document.body.removeChild(ta);
  return ok;
}

let lastGiftUrl = '';
shareLinkBtn.addEventListener('click', async () => {
  lastGiftUrl = buildGiftUrl();
  const senderLabel = state.mode === 'parish'
    ? (parishInput.value.trim() || '우리성당')
    : (senderInput.value.trim() || '라파엘 드림');

  const shareText = state.mode === 'parish'
    ? `${senderLabel}에서 따뜻한 복음 영상을 나눕니다 🙏`
    : `${senderLabel} · 따뜻한 복음 영상을 보냅니다 🙏`;

  let sharedNatively = false;
  if (navigator.share) {
    try {
      await navigator.share({
        title: `가톨릭 나눔영상 — ${senderLabel}`,
        text: shareText,
        url: lastGiftUrl
      });
      sharedNatively = true;
    } catch {}
  }

  const copied = sharedNatively ? true : await copyTextSafe(lastGiftUrl);
  trackEvent('share_gift_link', {
    ep: state.campaignId,
    mode: state.mode,
    method: sharedNatively ? 'native_share' : 'copy_link'
  });
  shareResultBox.style.display = 'block';
  openGiftLinkBtn.href = lastGiftUrl;
  shareResultMsg.textContent = sharedNatively
    ? `✅ [${senderLabel}] 전송 완료! 아래에서 받는 분 화면도 확인해 보세요.`
    : (copied
      ? `✅ [${senderLabel}] 전용 링크가 복사되었습니다! 카톡방에 바로 붙여넣기 하세요.`
      : `✅ [${senderLabel}] 전용 링크가 준비되었습니다!`);

  if (navigator.share) {
    nativeShareBtn.style.display = 'inline-flex';
  }
});

if (nativeShareBtn) {
  nativeShareBtn.addEventListener('click', async () => {
    const url = lastGiftUrl || buildGiftUrl();
    const senderLabel = state.mode === 'parish'
      ? (parishInput.value.trim() || '우리성당')
      : (senderInput.value.trim() || '라파엘 드림');
    try {
      await navigator.share({
        title: `가톨릭 나눔영상 — ${senderLabel}`,
        text: state.mode === 'parish'
          ? `${senderLabel}에서 따뜻한 복음 영상을 나눕니다 🙏`
          : `${senderLabel} · 따뜻한 복음 영상을 보냅니다 🙏`,
        url
      });
    } catch {}
  });
}

// Switch mode helper (also supports ?mode=parish deep link)
function setMode(mode) {
  state.mode = mode === 'parish' ? 'parish' : 'personal';
  document.querySelectorAll('.mode-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.mode === state.mode);
  });
  document.getElementById('parishFields').style.display = state.mode === 'parish' ? 'flex' : 'none';
  document.getElementById('personalFields').style.display = state.mode === 'personal' ? 'flex' : 'none';
  shareLinkBtn.textContent = state.mode === 'parish'
    ? '💌 본당 단톡방에 바로 보내기'
    : '💌 카톡 · 문자로 바로 보내기';
  shareResultBox.style.display = 'none';
  renderPreview();
}

document.querySelectorAll('.mode-tab').forEach(tab => {
  tab.addEventListener('click', () => setMode(tab.dataset.mode));
});

// Episode buttons
document.querySelectorAll('.campaign-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    document.querySelectorAll('.campaign-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.campaignId = btn.dataset.id;
    state.ratio = btn.dataset.ratio || '16:9';
    state.videoSrc = `${VIDEO_BASE_URL}/${btn.dataset.id}_body.mp4`;
    if (state.ratio === '9:16') {
      canvas.width = 540; canvas.height = 960;
      if (stageWrap) stageWrap.classList.add('portrait');
    } else {
      canvas.width = 1280; canvas.height = 720;
      if (stageWrap) stageWrap.classList.remove('portrait');
    }
    shareResultBox.style.display = 'none';
    stopPreviewPlayback();
    renderPreview();
  });
});

document.querySelectorAll('.swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    sw.classList.add('active');
    state.bgColor = sw.dataset.bg;
    renderPreview();
  });
});

// Smart Korean Parish -> Diocese Auto-Detection (16 Dioceses)
const DIOCESE_RULES = [
  { name: '천주교 서울대교구', keys: ['명동','서대문','혜화','종로','중구','용산','성동','광진','동대문','중랑','성북','강북','도봉','노원','은평','마포','신촌','양천','목동','강서','구로','금천','영등포','여의도','동작','관악','서초','반포','방배','강남','압구정','청담','삼성','대치','개포','송파','잠실','강동','천호','길동','약현','가회','계성','한남','이태원','고덕','수서','논현','역삼','신사','상계','중계','하계','공릉','불광','연신내','응암','홍대','합정','망원','공덕','화곡','발산','마곡','신도림','신림','봉천','사당','흑석','노량진','보라매','서울'] },
  { name: '천주교 수원교구', keys: ['수원','판교','서판교','동판교','분당','야탑','서현','정자','수내','이매','미금','구미동','성남','모란','위례','용인','수지','기흥','죽전','동백','안양','평촌','인덕원','범계','산본','군포','의왕','과천','안산','화성','동탄','봉담','향남','오산','평택','송탄','안성','이천','여주','양평','광명','시흥','하남','경기광주','오포','곤지암','영통','광교','팔달','권선','장안','북수원','동수원','서수원','조원','매탄','인계','천천','정자동'] },
  { name: '천주교 인천교구', keys: ['인천','답동','부평','계양','주안','구월','간석','만수','논현동','송도','연수','청라','검단','영종','강화','부천','중동','상동','소사','역곡','김포','장기','운양','고촌','안산대부'] },
  { name: '천주교 의정부교구', keys: ['의정부','고양','일산','화정','행신','백석','마두','주엽','대화','탄현','파주','운정','금촌','문산','구리','남양주','다산','별내','덕소','호평','평내','퇴계원','진접','양주','옥정','동두천','연천'] },
  { name: '천주교 대전교구', keys: ['대전','대흥','둔산','유성','노은','도안','세종','조치원','천안','아산','온양','공주','논산','계룡','보령','서산','당진','홍성','예산','부여','서천','태안','금산','청양','솔뫼','해미','합덕'] },
  { name: '천주교 청주교구', keys: ['청주','충주','음성','진천','괴산','보은','옥천','영동','증평','오창','오송','내덕','사창','복대','가경','용암','분평','율량'] },
  { name: '천주교 대구대교구', keys: ['대구','계산','범어','수성','달서','동구','서구','남구','북구','달성','경산','경주','포항','구미','김천','영천','칠곡','왜관','성주','고령','청도','군위'] },
  { name: '천주교 부산교구', keys: ['부산','중앙동','남천','해운대','센텀','광안','서면','전포','동래','온천','연산','사직','대연','용호','문현','사하','하단','괴정','사상','북구','화명','금정','장전','구서','기장','정관','영도','울산','언양','삼산','양산','물금','김해','장유','밀양'] },
  { name: '천주교 마산교구', keys: ['마산','창원','진해','진주','거제','통영','사천','삼천포','거창','함안','창녕','고성','합천','함양','산청','하동','남해','의령'] },
  { name: '천주교 안동교구', keys: ['안동','영주','상주','문경','점촌','의성','예천','봉화','울진','영덕','청송','영양'] },
  { name: '천주교 광주대교구', keys: ['광주','북동','임동','상무','첨단','수완','봉선','풍암','화정동','목포','여수','순천','광양','나주','담양','곡성','구례','고흥','보성','화순','장흥','강진','해남','영암','무안','함평','영광','장성','완도','진도','신안'] },
  { name: '천주교 전주교구', keys: ['전주','전동','중앙','효자','서신','송천','익산','이리','군산','정읍','남원','김제','완주','고창','부안','임실','순창','진안','무주','장수'] },
  { name: '천주교 춘천교구', keys: ['춘천','죽림','강릉','속초','양양','고성','홍천','철원','화천','양구','인제','가평','포천'] },
  { name: '천주교 원주교구', keys: ['원주','원동','단구','무실','제천','단양','태백','동해','삼척','영월','평창','정선','횡성'] },
  { name: '천주교 제주교구', keys: ['제주','중앙','서귀포','신제주','노형','연동','아라','삼양','화북','애월','한림','대정','모슬포','중문','남원','표선','성산','구좌'] }
];

function detectDiocese(parishName) {
  const clean = parishName.replace(/\s+/g, '');
  if (!clean || clean === '○○성당' || clean === '우리성당') return null;
  for (const rule of DIOCESE_RULES) {
    for (const k of rule.keys) {
      if (clean.includes(k)) return rule.name;
    }
  }
  return null;
}

let userManuallyEditedDiocese = false;
dioceseInput.addEventListener('input', () => {
  userManuallyEditedDiocese = true;
  renderPreview();
});

parishInput.addEventListener('input', () => {
  const matched = detectDiocese(parishInput.value);
  if (matched) {
    dioceseInput.value = matched;
    userManuallyEditedDiocese = false;
  }
  renderPreview();
});

[parishGreetingInput, greetingInput, senderInput].forEach(el => {
  if (el) el.addEventListener('input', renderPreview);
});

// Preset chips (both personal and parish)
document.querySelectorAll('.preset-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const p = chip.dataset.preset;
    if (p === 'newyear') {
      if (state.mode === 'parish') parishGreetingInput.value = '2027년 새해\n주님의 은총과 평화가 가득하시길 기원합니다';
      else greetingInput.value = '2027년 새해에도\n주님의 평화가 늘 함께하시길 기도합니다';
    } else if (p === 'feast') {
      if (state.mode === 'parish') parishGreetingInput.value = '영명축일을 진심으로 축하드립니다\n주님의 은총 가득하시길';
      else greetingInput.value = '영명축일을 진심으로 축하합니다\n주님의 은총이 가득하길';
    } else {
      if (state.mode === 'parish') parishGreetingInput.value = '';
      else greetingInput.value = '오늘도 주님의 평화가\n함께하시길 기도합니다';
    }
    renderPreview();
  });
});

logoFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    state.logoImg = img;
    clearLogoBtn.style.display = 'inline-block';
    renderPreview();
  };
  img.src = URL.createObjectURL(file);
});

clearLogoBtn.addEventListener('click', () => {
  state.logoImg = null;
  logoFile.value = '';
  clearLogoBtn.style.display = 'none';
  renderPreview();
});

// Live 10-second ending preview
let rafId = null;
function stopPreviewPlayback() {
  state.isPreviewing = false;
  if (rafId) cancelAnimationFrame(rafId);
  previewVideo.pause();
  previewBadge.textContent = '마지막 5초 엔딩 화면';
  playEndingBtn.textContent = '▶ 엔딩 10초 미리보기';
  renderPreview();
}

playEndingBtn.addEventListener('click', async () => {
  if (state.isPreviewing) {
    stopPreviewPlayback();
    return;
  }
  playEndingBtn.textContent = '⏳ 미리보기 불러오는 중...';
  try {
    const absTarget = new URL(state.videoSrc, window.location.href).href;
    if (previewVideo.src !== absTarget) {
      previewVideo.src = state.videoSrc;
      previewVideo.load();
    }
    if (previewVideo.readyState < 1) {
      await new Promise((res, rej) => {
        const onMeta = () => { cleanup(); res(); };
        const onErr = (e) => { cleanup(); rej(e); };
        const cleanup = () => {
          previewVideo.removeEventListener('loadedmetadata', onMeta);
          previewVideo.removeEventListener('error', onErr);
        };
        previewVideo.addEventListener('loadedmetadata', onMeta);
        previewVideo.addEventListener('error', onErr);
      });
    }
    const dur = previewVideo.duration;
    const startT = Math.max(0, dur - 5.5);
    await new Promise((res) => {
      const onSeeked = () => { previewVideo.removeEventListener('seeked', onSeeked); res(); };
      previewVideo.addEventListener('seeked', onSeeked);
      previewVideo.currentTime = startT;
      setTimeout(res, 1500);
    });

    previewVideo.muted = false;
    try { await previewVideo.play(); } catch {
      previewVideo.muted = true;
      await previewVideo.play();
    }

    state.isPreviewing = true;
    playEndingBtn.textContent = '⏹ 미리보기 정지';
    previewBadge.textContent = '실제 영상 + 내 엔딩 재생 중';

    let endingPhaseStart = null;
    function tick() {
      if (!state.isPreviewing) return;
      if (!previewVideo.ended) {
        ctx.drawImage(previewVideo, 0, 0, canvas.width, canvas.height);
        rafId = requestAnimationFrame(tick);
      } else {
        if (!endingPhaseStart) endingPhaseStart = performance.now();
        const elapsed = (performance.now() - endingPhaseStart) / 1000;
        if (elapsed >= 6.8) {
          stopPreviewPlayback();
          return;
        }
        let a = 0;
        if (elapsed < 0.85) a = 0;
        else if (elapsed < 2.45) a = (elapsed - 0.85) / 1.6;
        else if (elapsed < 5.55) a = 1.0;
        else a = Math.max(0, 1.0 - (elapsed - 5.55) / 1.25);
        const smoothA = a * a * (3 - 2 * a);
        drawEndingCard(ctx, canvas.width, canvas.height, smoothA);
        rafId = requestAnimationFrame(tick);
      }
    }
    tick();
  } catch (err) {
    console.error(err);
    stopPreviewPlayback();
    alert('미리보기 로드 중 일시적인 오류가 발생했습니다. 다시 한 번 눌러주세요.');
  }
});

// Save ending card PNG
downloadCardBtn.addEventListener('click', () => {
  const c = document.createElement('canvas');
  const outW = state.ratio === '9:16' ? 1080 : 1920;
  const outH = state.ratio === '9:16' ? 1920 : 1080;
  c.width = outW; c.height = outH;
  drawEndingCard(c.getContext('2d'), outW, outH, 1.0);
  const a = document.createElement('a');
  const label = state.mode === 'parish' ? (parishInput.value.trim() || '성당') : (senderInput.value.trim() || '나눔');
  a.download = `가톨릭나눔영상_${state.campaignId}_${label}_엔딩카드.png`;
  a.href = c.toDataURL('image/png');
  a.click();
  trackEvent('save_ending_card', { ep: state.campaignId, mode: state.mode });
});

// Lossless MP4 export (ffmpeg.wasm MPEG-TS concat)
let ffmpegInstance = null;
async function toBlobURL(url, mimeType) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('리소스 로드 실패: ' + url);
  const buf = await res.arrayBuffer();
  return URL.createObjectURL(new Blob([buf], { type: mimeType }));
}

async function getFFmpeg(onStatus) {
  if (ffmpegInstance) return ffmpegInstance;
  if (!window.FFmpegWASM || !window.FFmpegWASM.FFmpeg) {
    throw new Error('영상 엔진이 로드되지 않았습니다.');
  }
  onStatus(18, '영상 합성 엔진을 준비하는 중... (최초 1회 약 5초)');
  const { FFmpeg } = window.FFmpegWASM;
  const ff = new FFmpeg();
  const coreBase = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd';
  await ff.load({
    coreURL: await toBlobURL(`${coreBase}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${coreBase}/ffmpeg-core.wasm`, 'application/wasm')
  });
  ffmpegInstance = ff;
  return ff;
}

exportVideoBtn.addEventListener('click', async () => {
  stopPreviewPlayback();
  exportVideoBtn.disabled = true;
  progressBox.style.display = 'block';
  const setStatus = (pct, msg) => {
    progressFill.style.width = `${pct}%`;
    progressText.textContent = msg;
  };
  setStatus(8, '엔딩 카드를 준비하는 중...');

  try {
    const c = document.createElement('canvas');
    const outW = state.ratio === '9:16' ? 1080 : 1920;
    const outH = state.ratio === '9:16' ? 1920 : 1080;
    c.width = outW; c.height = outH;
    drawEndingCard(c.getContext('2d'), outW, outH, 1.0);
    const pngBlob = await new Promise(res => c.toBlob(res, 'image/png'));
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

    const label = state.mode === 'parish'
      ? (parishInput.value.trim() || '우리성당')
      : (senderInput.value.trim() || '나눔');

    const ff = await getFFmpeg(setStatus);

    setStatus(38, '원본 고화질(1080p) 영상을 불러오는 중...');
    const bodyBuf = await fetch(`${VIDEO_BASE_URL}/${state.campaignId}_body.mp4`).then(r => {
      if (!r.ok) throw new Error('본편 로드 실패');
      return r.arrayBuffer();
    });

    await ff.writeFile('body.mp4', new Uint8Array(bodyBuf));
    await ff.writeFile('ending.png', pngBytes);

    setStatus(52, '본편 스트림을 무손실 정렬하는 중...');
    await ff.exec(['-i', 'body.mp4', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-f', 'mpegts', 'body.ts']);

    setStatus(66, '성당·이름 엔딩(6.8초)을 합성하는 중...');
    await ff.exec([
      '-loop', '1', '-framerate', '30', '-i', 'ending.png',
      '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
      '-t', '6.8',
      '-vf', 'fade=t=in:st=0.85:d=1.6,fade=t=out:st=5.55:d=1.25,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '20', '-profile:v', 'main',
      '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '128k',
      '-shortest', '-f', 'mpegts',
      'ending.ts'
    ]);

    setStatus(84, '본편과 엔딩을 무손실로 이어 붙이는 중...');
    await ff.exec(['-i', 'concat:body.ts|ending.ts', '-c', 'copy', '-bsf:a', 'aac_adtstoasc', '-movflags', '+faststart', 'output.mp4']);

    setStatus(95, '완성 영상 파일을 저장하는 중...');
    const outData = await ff.readFile('output.mp4');
    const outBlob = new Blob([outData.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(outBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `가톨릭나눔영상_${state.campaignId}_${label}.mp4`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);

    for (const f of ['body.mp4', 'body.ts', 'ending.png', 'ending.ts', 'output.mp4']) {
      try { await ff.deleteFile(f); } catch {}
    }

    setStatus(100, '✅ 성당 상영용 1080p MP4 저장 완료!');
    trackEvent('save_mp4_video', { ep: state.campaignId, mode: state.mode });
  } catch (err) {
    console.error(err);
    setStatus(0, '⚠️ 오류: ' + err.message);
  } finally {
    exportVideoBtn.disabled = false;
  }
});

// Initialize mode from URL query (?mode=parish) or default to personal (1번)
const initParams = new URLSearchParams(window.location.search);
setMode(initParams.get('mode') === 'parish' ? 'parish' : 'personal');
document.fonts.ready.then(renderPreview);
setTimeout(renderPreview, 600);
