const state = {
  tokens: [],
  index: 0,
  timer: null,
};

const sourceText = document.getElementById("sourceText");
const wpmInput = document.getElementById("wpmInput");
const chunkInput = document.getElementById("chunkInput");
const pdfInput = document.getElementById("pdfInput");
const statusEl = document.getElementById("status");
const focusWordEl = document.getElementById("focusWord");
const progressEl = document.getElementById("progress");

function setStatus(msg) {
  statusEl.textContent = msg;
}

function getIntervalMs() {
  const wpm = Math.max(80, Number(wpmInput.value) || 300);
  return Math.max(40, Math.floor(60000 / wpm));
}

function formatWord(word) {
  if (!word) return "";
  const pivot = Math.floor(word.length * 0.35);
  return `${word.slice(0, pivot)}<span class="pivot">${word[pivot] || ""}</span>${word.slice(pivot + 1)}`;
}

function renderToken() {
  const token = state.tokens[state.index] || "";
  focusWordEl.innerHTML = formatWord(token);
  progressEl.textContent = `${Math.min(state.index + 1, state.tokens.length)} / ${state.tokens.length}`;
}

function stopTimer() {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
}

async function prepareTokens() {
  stopTimer();
  state.index = 0;

  const text = sourceText.value.trim();
  if (!text) {
    setStatus("텍스트가 비어 있습니다.");
    return;
  }

  const chunkSize = Math.max(1, Number(chunkInput.value) || 1);
  const res = await fetch("/tokenize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, chunk_size: chunkSize }),
  });
  const data = await res.json();

  if (!res.ok) {
    setStatus(data.error || "토큰화 실패");
    return;
  }

  state.tokens = data.tokens;
  renderToken();
  setStatus(`준비 완료: ${data.count}개 chunk`);
}

function startReading() {
  if (!state.tokens.length) {
    setStatus("먼저 [준비]를 눌러주세요.");
    return;
  }
  stopTimer();
  state.timer = setInterval(() => {
    state.index += 1;
    if (state.index >= state.tokens.length) {
      stopTimer();
      state.index = state.tokens.length - 1;
      setStatus("완료!");
    }
    renderToken();
  }, getIntervalMs());
  setStatus("재생 중...");
}

function pauseReading() {
  stopTimer();
  setStatus("일시정지");
}

function resetReading() {
  stopTimer();
  state.index = 0;
  renderToken();
  setStatus("리셋 완료");
}

async function loadPdf() {
  const file = pdfInput.files[0];
  if (!file) {
    setStatus("PDF 파일을 선택해 주세요.");
    return;
  }

  const formData = new FormData();
  formData.append("pdf", file);

  setStatus("PDF 분석 중...");
  const res = await fetch("/extract-pdf", { method: "POST", body: formData });
  const data = await res.json();

  if (!res.ok) {
    setStatus(data.error || "PDF 분석 실패");
    return;
  }

  sourceText.value = data.text;
  setStatus("PDF 텍스트 불러오기 완료");
}

document.getElementById("prepareBtn").addEventListener("click", prepareTokens);
document.getElementById("startBtn").addEventListener("click", startReading);
document.getElementById("pauseBtn").addEventListener("click", pauseReading);
document.getElementById("resetBtn").addEventListener("click", resetReading);
document.getElementById("loadPdfBtn").addEventListener("click", loadPdf);

renderToken();
