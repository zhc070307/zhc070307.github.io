const bar = document.getElementById('progress');
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
}, { passive: true });

const english = document.documentElement.lang === 'en';
const conditions = english
  ? ['Default (C0)', 'Ban clichés (C1)', 'Example (C2)', 'Spoken (C3)']
  : ['默认回答 (C0)', '禁用套话 (C1)', '真人示范 (C2)', '示范+口语 (C3)'];
const syntaxData = {
  stanza: {
    ds: [
      { val: 94.6, lo: 91.1, hi: 97.3 },
      { val: 41.0, lo: 33.4, hi: 48.6 },
      { val: 49.5, lo: 41.7, hi: 57.1 },
      { val: 21.1, lo: 15.2, hi: 27.7 }
    ],
    gem: [
      { val: 97.6, lo: 95.6, hi: 99.2 },
      { val: 65.8, lo: 58.8, hi: 72.4 },
      { val: 67.9, lo: 61.2, hi: 74.1 },
      { val: 57.8, lo: 50.4, hi: 64.8 }
    ]
  },
  spacy: {
    ds: [
      { val: 96.9, lo: 94.9, hi: 98.7 },
      { val: 35.8, lo: 28.3, hi: 43.5 },
      { val: 41.3, lo: 33.3, hi: 49.1 },
      { val: 14.0, lo: 9.5,  hi: 18.9 }
    ],
    gem: [
      { val: 94.8, lo: 91.4, hi: 97.7 },
      { val: 58.4, lo: 51.0, hi: 65.6 },
      { val: 62.5, lo: 54.6, hi: 70.1 },
      { val: 47.2, lo: 39.8, hi: 54.9 }
    ]
  }
};

function renderSyntax(parserKey) {
  const svg = document.getElementById('syntax-svg');
  const d = syntaxData[parserKey];
  const x0 = 150, w = 640;
  const sx = v => x0 + (v / 100) * w;
  const rows = [64, 118, 172, 226];

  let html = `
    <rect x="${sx(0)}" y="32" width="${sx(50) - sx(0)}" height="218" fill="#f3f0e8" fill-opacity="0.55" rx="4" />
    <text x="${sx(25)}" y="48" text-anchor="middle" class="svg-muted">${english ? '← Overshoot below the human baseline' : '← 反向过冲区（低于人类基线）'}</text>
    <text x="${sx(75)}" y="48" text-anchor="middle" class="svg-muted">${english ? 'Toward default AI syntax →' : '偏向默认 AI 句法区 →'}</text>
    ${[0, 25, 50, 75, 100].map(t => `
      <line x1="${sx(t)}" y1="32" x2="${sx(t)}" y2="250"
            stroke="${t === 50 ? '#c85a32' : '#e6e2d8'}"
            stroke-width="${t === 50 ? 1.5 : 1}"
            stroke-dasharray="${t === 50 ? '4 3' : ''}" />
      <text x="${sx(t)}" y="268" text-anchor="middle" class="svg-muted"
            style="${t === 50 ? 'fill:#c85a32;font-weight:600' : ''}">${t === 50 ? (english ? '50% human baseline' : '50% 人类基线') : t + '%'}</text>
    `).join('')}
    <circle cx="160" cy="16" r="5" fill="#1e3a5f" />
    <text x="170" y="20" class="svg-label">DeepSeek V4.1 Flash</text>
    <circle cx="315" cy="16" r="5" fill="#c85a32" />
    <text x="325" y="20" class="svg-label">Gemini 3.5 Flash</text>
  `;

  d.ds.forEach((item, idx) => {
    const y = rows[idx];
    const g = d.gem[idx];
    html += `
      <text x="138" y="${y + 4}" text-anchor="end" class="svg-label" style="font-weight:600">${conditions[idx]}</text>
      <line x1="${sx(item.lo)}" y1="${y - 9}" x2="${sx(item.hi)}" y2="${y - 9}" stroke="#1e3a5f" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="${sx(item.val)}" cy="${y - 9}" r="5.5" fill="#1e3a5f" />
      <text x="${sx(item.hi) + 8}" y="${y - 5}" class="svg-num" style="fill:#1e3a5f">${item.val.toFixed(1)}%</text>
      <line x1="${sx(g.lo)}" y1="${y + 9}" x2="${sx(g.hi)}" y2="${y + 9}" stroke="#c85a32" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="${sx(g.val)}" cy="${y + 9}" r="5.5" fill="#c85a32" />
      <text x="${sx(g.hi) + 8}" y="${y + 13}" class="svg-num" style="fill:#c85a32">${g.val.toFixed(1)}%</text>
    `;
  });
  svg.innerHTML = html;
}

renderSyntax('stanza');
document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach(button => {
      button.classList.toggle('active', button === btn);
      button.setAttribute('aria-pressed', String(button === btn));
    });
    renderSyntax(btn.dataset.parser);
  });
});
