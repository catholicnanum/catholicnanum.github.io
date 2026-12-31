// Switch this to your Cloudflare R2 public URL when deploying (e.g. 'https://pub-xxx.r2.dev')
const VIDEO_BASE_URL = window.VIDEO_BASE_URL || 'videos';

const state = {
  campaignId: 'shim',
  videoSrc: `${VIDEO_BASE_URL}/shim_body.mp4`,
  mode: 'parish', // 'parish' | 'personal'
  bgColor: '#000000',
  logoImg: null,
  isPreviewing: false
};

const canvas = document.getElementById('previewCanvas');
const ctx = canvas.getContext('2d');
const previewVideo = document.getElementById('previewVideo');
const previewBadge = document.getElementById('previewBadge');

const dioceseInput = document.getElementById('dioceseInput');
const parishInput = document.getElementById('parishInput');
const parishGreetingInput = document.getElementById('parishGreetingInput');
const greetingInput = document.getElementById('greetingInput');
const senderInput = document.getElementById('senderInput');
const newYearPresetBtn = document.getElementById('newYearPresetBtn');
const defaultPresetBtn = document.getElementById('defaultPresetBtn');
const logoFile = document.getElementById('logoFile');
const clearLogoBtn = document.getElementById('clearLogoBtn');

const playEndingBtn = document.getElementById('playEndingBtn');
const downloadCardBtn = document.getElementById('downloadCardBtn');
const exportVideoBtn = document.getElementById('exportVideoBtn');
const progressBox = document.getElementById('progressBox');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

function drawEndingCard(targetCtx, W, H, alpha = 1.0) {
  targetCtx.save();
  targetCtx.fillStyle = state.bgColor;
  targetCtx.fillRect(0, 0, W, H);

  // Subtle hairline frame when colored background is chosen
  if (state.bgColor !== '#000000') {
    targetCtx.strokeStyle = `rgba(255, 255, 255, ${0.28 * alpha})`;
    targetCtx.lineWidth = Math.max(1, W / 1280);
    const mx = W * 0.032, my = H * 0.048;
    targetCtx.strokeRect(mx, my, W - mx * 2, H - my * 2);
  }

  targetCtx.globalAlpha = alpha;
  targetCtx.textAlign = 'center';
  targetCtx.textBaseline = 'middle';

  const scale = W / 1280;

  if (state.mode === 'parish') {
    const diocese = dioceseInput.value.trim();
    const parish = parishInput.value.trim() || '우리 성당';
    const pGreet = parishGreetingInput ? parishGreetingInput.value.trim() : '';

    if (state.logoImg) {
      const maxH = 104 * scale;
      const maxW = 350 * scale;
      const r = Math.min(maxW / state.logoImg.width, maxH / state.logoImg.height);
      const dw = state.logoImg.width * r;
      const dh = state.logoImg.height * r;
      targetCtx.drawImage(state.logoImg, (W - dw) / 2, H * (pGreet ? 0.31 : 0.36) - dh / 2, dw, dh);

      if (diocese) {
        targetCtx.fillStyle = '#fceac2';
        targetCtx.font = `700 ${Math.round(24 * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(diocese, W / 2, H * (pGreet ? 0.51 : 0.58));
      }
      targetCtx.fillStyle = '#ffffff';
      targetCtx.font = `800 ${Math.round(48 * scale)}px "Nanum Myeongjo", serif`;
      targetCtx.fillText(parish, W / 2, H * (pGreet ? (diocese ? 0.585 : 0.54) : (diocese ? 0.655 : 0.60)));

      if (pGreet) {
        targetCtx.fillStyle = 'rgba(255, 255, 255, 0.90)';
        targetCtx.font = `700 ${Math.round(24 * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(pGreet, W / 2, H * 0.695);
      }
    } else {
      if (diocese) {
        targetCtx.fillStyle = '#fceac2';
        targetCtx.font = `700 ${Math.round(26 * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(diocese, W / 2, H * (pGreet ? 0.42 : 0.47));
      }
      targetCtx.fillStyle = '#ffffff';
      targetCtx.font = `800 ${Math.round(58 * scale)}px "Nanum Myeongjo", serif`;
      targetCtx.fillText(parish, W / 2, H * (pGreet ? (diocese ? 0.50 : 0.46) : (diocese ? 0.545 : 0.50)));

      if (pGreet) {
        targetCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        targetCtx.font = `700 ${Math.round(26 * scale)}px "Nanum Myeongjo", serif`;
        targetCtx.fillText(pGreet, W / 2, H * 0.625);
      }
    }
  } else {
    const greeting = greetingInput.value.trim() || '오늘도 주님의 평화가 함께하시길 기도합니다';
    const sender = senderInput.value.trim() || '라파엘 드림';

    targetCtx.fillStyle = '#ffffff';
    targetCtx.font = `700 ${Math.round(38 * scale)}px "Nanum Myeongjo", serif`;
    targetCtx.fillText(greeting, W / 2, H * 0.45);

    targetCtx.fillStyle = '#fceac2';
    targetCtx.font = `800 ${Math.round(34 * scale)}px "Nanum Myeongjo", serif`;
    targetCtx.fillText(sender, W / 2, H * 0.57);
  }

  // Subtle Catholic provenance watermark at bottom
  targetCtx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  targetCtx.font = `400 ${Math.round(16 * scale)}px "Nanum Myeongjo", serif`;
  targetCtx.fillText('가톨릭 나눔영상', W / 2, H * 0.90);

  targetCtx.restore();
}

function renderPreview() {
  if (state.isPreviewing) return;
  drawEndingCard(ctx, canvas.width, canvas.height, 1.0);
}

// Event bindings
document.querySelectorAll('.campaign-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.campaign-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.campaignId = btn.dataset.id;
    state.videoSrc = `${VIDEO_BASE_URL}/${btn.dataset.id}_body.mp4`;
    stopPreviewPlayback();
    renderPreview();
  });
});

document.querySelectorAll('.mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.mode = tab.dataset.mode;
    document.getElementById('parishFields').style.display = state.mode === 'parish' ? 'flex' : 'none';
    document.getElementById('personalFields').style.display = state.mode === 'personal' ? 'flex' : 'none';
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

[dioceseInput, parishInput, parishGreetingInput, greetingInput, senderInput].forEach(el => {
  if (el) el.addEventListener('input', renderPreview);
});

if (newYearPresetBtn) {
  newYearPresetBtn.addEventListener('click', () => {
    if (state.mode === 'parish') {
      parishGreetingInput.value = '2027년 새해, 주님의 은총과 평화가 가득하시길 기원합니다';
    } else {
      greetingInput.value = '2027년 새해에도 주님의 평화가 늘 함께하시길 기도합니다';
    }
    renderPreview();
  });
}

if (defaultPresetBtn) {
  defaultPresetBtn.addEventListener('click', () => {
    if (state.mode === 'parish') {
      parishGreetingInput.value = '';
    } else {
      greetingInput.value = '오늘도 주님의 평화가 함께하시길 기도합니다';
    }
    renderPreview();
  });
}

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

// Live 10-second ending preview with real audio!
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
  previewVideo.src = state.videoSrc;
  previewVideo.muted = false;
  await new Promise((res, rej) => {
    previewVideo.onloadedmetadata = res;
    previewVideo.onerror = rej;
  });
  const dur = previewVideo.duration;
  const startT = Math.max(0, dur - 5.5);
  await new Promise((res) => {
    const onSeeked = () => { previewVideo.removeEventListener('seeked', onSeeked); res(); };
    previewVideo.addEventListener('seeked', onSeeked);
    previewVideo.currentTime = startT;
  });
  state.isPreviewing = true;
  playEndingBtn.textContent = '⏹ 미리보기 정지';
  previewBadge.textContent = '실제 영상 + 내 엔딩 재생 중';
  await previewVideo.play();

  let endingPhaseStart = null;
  function tick() {
    if (!state.isPreviewing) return;
    if (!previewVideo.ended) {
      ctx.drawImage(previewVideo, 0, 0, canvas.width, canvas.height);
      rafId = requestAnimationFrame(tick);
    } else {
      if (!endingPhaseStart) endingPhaseStart = performance.now();
      const elapsed = (performance.now() - endingPhaseStart) / 1000;
      if (elapsed >= 6.2) {
        stopPreviewPlayback();
        return;
      }
      let a = 0;
      if (elapsed < 0.35) a = 0;
      else if (elapsed < 1.95) a = (elapsed - 0.35) / 1.6;
      else if (elapsed < 4.95) a = 1.0;
      else a = Math.max(0, 1.0 - (elapsed - 4.95) / 1.25);
      // Smoothstep easing for silky fade
      const smoothA = a * a * (3 - 2 * a);
      drawEndingCard(ctx, canvas.width, canvas.height, smoothA);
      rafId = requestAnimationFrame(tick);
    }
  }
  tick();
});

// Download crisp 1920x1080 ending card PNG
downloadCardBtn.addEventListener('click', () => {
  const c = document.createElement('canvas');
  c.width = 1920; c.height = 1080;
  drawEndingCard(c.getContext('2d'), 1920, 1080, 1.0);
  const a = document.createElement('a');
  const label = state.mode === 'parish' ? (parishInput.value.trim() || '성당') : (senderInput.value.trim() || '나눔');
  a.download = `가톨릭나눔영상_${state.campaignId}_${label}_엔딩카드.png`;
  a.href = c.toDataURL('image/png');
  a.click();
});

// 100% Client-side MP4 export (runs directly inside iPhone/Android/PC browser via ffmpeg.wasm — ZERO server needed!)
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
    throw new Error('FFmpeg 브라우저 엔진이 로드되지 않았습니다.');
  }
  onStatus(18, '스마트폰 영상 엔진을 준비하는 중... (최초 1회 약 5초)');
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
  setStatus(8, '내 엔딩 카드를 그리는 중...');

  try {
    const c = document.createElement('canvas');
    c.width = 1920; c.height = 1080;
    drawEndingCard(c.getContext('2d'), 1920, 1080, 1.0);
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
    await ff.exec([
      '-i', 'body.mp4',
      '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-f', 'mpegts',
      'body.ts'
    ]);

    setStatus(66, '내 성당·이름 엔딩(6.2초)을 부드럽게 합성하는 중...');
    await ff.exec([
      '-loop', '1', '-framerate', '30', '-i', 'ending.png',
      '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
      '-t', '6.2',
      '-vf', 'fade=t=in:st=0.35:d=1.6,fade=t=out:st=4.95:d=1.25,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '20', '-profile:v', 'main',
      '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '128k',
      '-shortest', '-f', 'mpegts',
      'ending.ts'
    ]);

    setStatus(84, '본편과 엔딩을 무손실로 이어 붙이는 중...');
    await ff.exec([
      '-i', 'concat:body.ts|ending.ts',
      '-c', 'copy', '-bsf:a', 'aac_adtstoasc', '-movflags', '+faststart',
      'output.mp4'
    ]);

    setStatus(95, '다운로드 파일 준비 중...');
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

    setStatus(100, '✅ 완성 MP4 다운로드 완료! 카톡·성당 카페에 바로 공유해 보세요.');
  } catch (err) {
    console.error(err);
    setStatus(0, '⚠️ 오류: ' + err.message);
  } finally {
    exportVideoBtn.disabled = false;
  }
});

// Wait for Nanum Myeongjo font before initial draw
document.fonts.ready.then(renderPreview);
setTimeout(renderPreview, 600);
