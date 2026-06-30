document.addEventListener('DOMContentLoaded', () => {
  const hash = location.hash.slice(1) || 'welcome';
  showTool(hash);
  initWordCounter();
  initMarkdownPreview();
});

window.addEventListener('hashchange', () => {
  const hash = location.hash.slice(1) || 'welcome';
  showTool(hash);
});

document.querySelectorAll('.nav-link').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    const tool = el.dataset.tool;
    location.hash = tool;
    showTool(tool);
  });
});

document.querySelectorAll('.quick-link').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    const tool = el.dataset.tool;
    location.hash = tool;
    showTool(tool);
  });
});

function showTool(id) {
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const panel = document.getElementById(`tool-${id}`);
  if (panel) {
    panel.classList.add('active');
    document.querySelector(`.nav-link[data-tool="${id}"]`)?.classList.add('active');
  } else {
    document.querySelector('.welcome').style.display = 'block';
  }
}

function copyResult(id) {
  const el = document.getElementById(id);
  el.select();
  navigator.clipboard.writeText(el.value).then(() => {
    const btn = event.target;
    const orig = btn.textContent;
    btn.textContent = '✅ 已复制';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}

function initWordCounter() {
  const input = document.getElementById('wc-input');
  if (!input) return;
  input.addEventListener('input', updateWordCount);
  function updateWordCount() {
    const text = input.value;
    document.getElementById('wc-chars').textContent = text.length;
    document.getElementById('wc-words').textContent = text.trim() ? text.trim().split(/\s+/).length : 0;
    document.getElementById('wc-lines').textContent = text ? text.split('\n').length : 0;
    document.getElementById('wc-paragraphs').textContent = text ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0;
    document.getElementById('wc-cjk').textContent = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
    document.getElementById('wc-digits').textContent = (text.match(/\d/g) || []).length;
    document.getElementById('wc-spaces').textContent = (text.match(/\s/g) || []).length;
    document.getElementById('wc-nospaces').textContent = text.replace(/\s/g, '').length;
  }
  updateWordCount();
}

function convertCase(type) {
  const input = document.getElementById('cc-input');
  const output = document.getElementById('cc-output');
  const text = input.value;
  switch (type) {
    case 'upper': output.value = text.toUpperCase(); break;
    case 'lower': output.value = text.toLowerCase(); break;
    case 'title': output.value = text.replace(/\b\w/g, c => c.toUpperCase()); break;
    case 'sentence': output.value = text.replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase()); break;
    case 'camel': output.value = text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()); break;
    case 'snake': output.value = text.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, ''); break;
    case 'kebab': output.value = text.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, ''); break;
  }
}

function generateLorem() {
  const type = document.getElementById('li-type').value;
  const count = parseInt(document.getElementById('li-count').value);
  const words = ['lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do','eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','ut','enim','ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi','ut','aliquip','ex','ea','commodo','consequat','duis','aute','irure','dolor','in','reprehenderit','in','voluptate','velit','esse','cillum','dolore','eu','fugiat','nulla','pariatur','excepteur','sint','occaecat','cupidatat','non','proident','sunt','in','culpa','qui','officia','deserunt','mollis','anim','id','est','laborum'];
  const result = [];
  for (let i = 0; i < count; i++) {
    if (type === 'paragraphs') {
      const sentences = Math.floor(Math.random() * 4) + 4;
      const p = [];
      for (let s = 0; s < sentences; s++) {
        const wc = Math.floor(Math.random() * 10) + 5;
        const sentence = Array.from({length: wc}, () => words[Math.floor(Math.random() * words.length)]).join(' ');
        p.push(sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.');
      }
      result.push(p.join(' '));
    } else if (type === 'sentences') {
      const wc = Math.floor(Math.random() * 10) + 5;
      const sentence = Array.from({length: wc}, () => words[Math.floor(Math.random() * words.length)]).join(' ');
      result.push(sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.');
    } else {
      result.push(words[Math.floor(Math.random() * words.length)]);
    }
  }
  document.getElementById('li-output').value = type === 'paragraphs' ? result.join('\n\n') : result.join(' ');
}

function compareDiff() {
  const a = document.getElementById('diff-a').value;
  const b = document.getElementById('diff-b').value;
  const output = document.getElementById('diff-output');
  if (!a && !b) { output.innerHTML = ''; return; }

  const linesA = a.split('\n');
  const linesB = b.split('\n');
  const maxLen = Math.max(linesA.length, linesB.length);
  let html = '';
  for (let i = 0; i < maxLen; i++) {
    const lineA = linesA[i] || '';
    const lineB = linesB[i] || '';
    if (lineA === lineB) {
      html += `<div>${escapeHtml(lineA)}</div>`;
    } else {
      if (lineA) html += `<div class="diff-remove">- ${escapeHtml(lineA)}</div>`;
      if (lineB) html += `<div class="diff-add">+ ${escapeHtml(lineB)}</div>`;
    }
  }
  output.innerHTML = html || '<div style="color:var(--text-muted)">无差异</div>';
}

function formatJSON() {
  processJSON(v => JSON.stringify(JSON.parse(v), null, 2));
}
function compressJSON() {
  processJSON(v => JSON.stringify(JSON.parse(v)));
}
function validateJSON() {
  processJSON(v => { JSON.parse(v); return '✅ JSON 格式正确'; });
}
function processJSON(fn) {
  const input = document.getElementById('json-input').value;
  const output = document.getElementById('json-output');
  const error = document.getElementById('json-error');
  try {
    output.value = fn(input);
    error.classList.remove('show');
    error.textContent = '';
  } catch (e) {
    error.textContent = '❌ ' + e.message;
    error.classList.add('show');
  }
}

function base64Encode() {
  const input = document.getElementById('b64-input').value;
  document.getElementById('b64-output').value = btoa(unescape(encodeURIComponent(input)));
}
function base64Decode() {
  const input = document.getElementById('b64-input').value;
  try {
    document.getElementById('b64-output').value = decodeURIComponent(escape(atob(input)));
  } catch (e) {
    document.getElementById('b64-output').value = '❌ 解码失败：输入不是有效的 Base64';
  }
}

function urlEncode() {
  document.getElementById('url-output').value = encodeURIComponent(document.getElementById('url-input').value);
}
function urlDecode() {
  try {
    document.getElementById('url-output').value = decodeURIComponent(document.getElementById('url-input').value);
  } catch (e) {
    document.getElementById('url-output').value = '❌ 解码失败';
  }
}

function minifyHTML() {
  const input = document.getElementById('html-input').value;
  const minified = input.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  document.getElementById('html-output').value = minified;
  const saved = input.length - minified.length;
  const pct = input.length ? ((saved / input.length) * 100).toFixed(1) : 0;
  document.getElementById('html-stats').textContent = `压缩前：${input.length} 字符 → 压缩后：${minified.length} 字符（节省 ${pct}%）`;
}
function beautifyHTML() {
  const input = document.getElementById('html-input').value;
  let indent = 0;
  const beautified = input.replace(/<\/?[^>]+(>|$)/g, m => {
    if (/^<\//.test(m)) indent = Math.max(0, indent - 1);
    const result = '\n' + '  '.repeat(indent) + m;
    if (/^<[^/]/.test(m) && !/\/>$/.test(m)) indent++;
    return result;
  }).trim();
  document.getElementById('html-output').value = beautified;
}

function generateUUIDs() {
  const count = parseInt(document.getElementById('uuid-count').value);
  const uuids = [];
  for (let i = 0; i < count; i++) {
    uuids.push('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    }));
  }
  document.getElementById('uuid-output').value = uuids.join('\n');
}

function tsToDate() {
  const ts = parseInt(document.getElementById('ts-unix').value);
  if (isNaN(ts)) { document.getElementById('ts-result').textContent = '请输入有效的时间戳'; return; }
  const d = new Date(ts * 1000);
  document.getElementById('ts-result').textContent = `📅 ${d.toLocaleString('zh-CN', {timeZone: 'Asia/Shanghai'})} (北京时间)`;
}
function dateToTs() {
  const val = document.getElementById('ts-datetime').value;
  if (!val) { document.getElementById('ts-result').textContent = '请选择日期时间'; return; }
  const ts = Math.floor(new Date(val).getTime() / 1000);
  document.getElementById('ts-result').textContent = `🕒 Unix 时间戳：${ts}`;
}

function generatePasswords() {
  const length = parseInt(document.getElementById('pg-length').value);
  const count = parseInt(document.getElementById('pg-count').value);
  const useUpper = document.getElementById('pg-upper').checked;
  const useLower = document.getElementById('pg-lower').checked;
  const useDigits = document.getElementById('pg-digits').checked;
  const useSymbols = document.getElementById('pg-symbols').checked;

  let chars = '';
  if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (useDigits) chars += '0123456789';
  if (useSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (!chars) { document.getElementById('pg-output').value = '请至少选择一种字符类型'; return; }

  const passwords = [];
  for (let p = 0; p < count; p++) {
    let pw = '';
    for (let i = 0; i < length; i++) {
      pw += chars[Math.floor(Math.random() * chars.length)];
    }
    passwords.push(pw);
  }
  document.getElementById('pg-output').value = passwords.join('\n');
}

function convertColor() {
  const input = document.getElementById('cc-color-input').value.trim();
  const preview = document.getElementById('cc-preview');
  const result = document.getElementById('cc-result');

  preview.style.background = input;

  const ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = input;
  const computed = ctx.fillStyle;

  if (computed === 'transparent' || !computed || computed === '#000000' && input !== '#000000' && input !== 'black') {
    result.innerHTML = '❌ 无法识别的颜色值';
    return;
  }

  const div = document.createElement('div');
  div.style.color = computed;
  const rgb = div.style.color;

  const temp = document.createElement('div');
  temp.style.background = computed;
  document.body.appendChild(temp);
  const cs = getComputedStyle(temp);
  const bg = cs.backgroundColor;
  document.body.removeChild(temp);

  const rgba = bg.match(/[\d.]+/g);
  if (!rgba) { result.innerHTML = '❌ 解析失败'; return; }

  const r = parseInt(rgba[0]), g = parseInt(rgba[1]), b = parseInt(rgba[2]);

  const hex = '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('');
  const hslR = r/255, hslG = g/255, hslB = b/255;
  const max = Math.max(hslR, hslG, hslB), min = Math.min(hslR, hslG, hslB);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case hslR: h = ((hslG - hslB) / d + (hslG < hslB ? 6 : 0)) * 60; break;
      case hslG: h = ((hslB - hslR) / d + 2) * 60; break;
      case hslB: h = ((hslR - hslG) / d + 4) * 60; break;
    }
  }

  result.innerHTML = `
    <div>HEX: <strong>${hex.toUpperCase()}</strong></div>
    <div>RGB: <strong>rgb(${r}, ${g}, ${b})</strong></div>
    <div>HSL: <strong>hsl(${Math.round(h)}, ${(s*100).toFixed(1)}%, ${(l*100).toFixed(1)}%)</strong></div>
  `;
}

function initMarkdownPreview() {
  const input = document.getElementById('md-input');
  if (!input) return;
  input.addEventListener('input', renderMarkdown);
  renderMarkdown();
}

function renderMarkdown() {
  const input = document.getElementById('md-input').value;
  const preview = document.getElementById('md-preview');
  let html = input;

  html = escapeHtml(html);

  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/### (.+)/g, '<h3>$1</h3>');
  html = html.replace(/## (.+)/g, '<h2>$1</h2>');
  html = html.replace(/# (.+)/g, '<h1>$1</h1>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/^- (.+)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
  html = html.replace(/^\d+\. (.+)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, function(m) {
    return m.includes('<ul>') ? m : '<ol>' + m + '</ol>';
  });
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
  html = html.replace(/\n\n/g, '</p><p>');
  html = '<p>' + html + '</p>';
  html = html.replace(/<\/p>\s*<p><\/p>/g, '<br>');

  preview.innerHTML = html;
}

function generateHash() {
  const input = document.getElementById('hash-input').value;
  const container = document.getElementById('hash-results');
  if (!input) { container.innerHTML = '<div style="color:var(--text-muted)">请输入要生成 hash 的文本</div>'; return; }

  async function doHash() {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);

    const algo = [
      {name: 'SHA-1', len: 40},
      {name: 'SHA-256', len: 64},
      {name: 'SHA-384', len: 96},
      {name: 'SHA-512', len: 128}
    ];

    let html = '';
    for (const a of algo) {
      const buf = await crypto.subtle.digest(a.name, data);
      const hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      html += `<div class="hash-row"><span class="hash-algo">${a.name}</span><span class="hash-value">${hash}</span></div>`;
    }
    container.innerHTML = html;
  }
  doHash();
}

function generateQR() {
  const input = document.getElementById('qr-input').value.trim();
  const container = document.getElementById('qr-output');
  container.innerHTML = '';
  if (!input) { container.innerHTML = '<div style="color:var(--text-muted)">请输入内容</div>'; return; }

  if (typeof QRCode !== 'undefined') {
    new QRCode(container, {
      text: input,
      width: 180,
      height: 180,
      colorDark: '#1e293b',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  } else {
    container.innerHTML = '<div style="color:var(--text-muted)">QR码库加载中，请刷新页面...</div>';
  }
}

function testRegex() {
  const pattern = document.getElementById('regex-pattern').value;
  const flags = document.getElementById('regex-flags').value;
  const text = document.getElementById('regex-text').value;
  const container = document.getElementById('regex-results');

  if (!pattern) { container.innerHTML = ''; return; }

  try {
    const re = new RegExp(pattern, flags);
    const matches = text.match(re);
    if (!matches) {
      container.innerHTML = '<div style="color:var(--text-muted)">无匹配结果</div>';
      return;
    }
    let html = `<div>共找到 ${matches.length} 个匹配</div>`;
    matches.forEach((m, i) => {
      html += `<div class="regex-match"><span class="match-idx">#${i + 1}</span>${escapeHtml(m)}</div>`;
    });
    container.innerHTML = html;
  } catch (e) {
    container.innerHTML = `<div style="color:#dc2626">❌ ${escapeHtml(e.message)}</div>`;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
