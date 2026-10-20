const DEFAULTS = {
  brand: '#d96c45',
  accent: '#2f6b5e',
  harmony: 'analogous',
  typeface: 'archivo',
  base: 16,
  ratio: 1.333,
  steps: 6,
  space: 8,
  radius: 10,
  shadow: 'soft',
  theme: 'light'
};

const STORAGE_KEY = 'foundry-config-v1';
const THEMES = {
  light: { bg: '#f4f0e7', surface: '#fbf8f1', ink: '#24211b', muted: '#726e63', line: 'rgba(36, 33, 27, 0.15)' },
  dark: { bg: '#181b1b', surface: '#222625', ink: '#f0ede3', muted: '#a5a296', line: 'rgba(240, 237, 227, 0.16)' }
};
const TYPEFACES = {
  archivo: '"Archivo", system-ui, sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  mono: '"IBM Plex Mono", monospace'
};
const RAMP = [0.955, 0.9, 0.8, 0.68, 0.56, 0.46, 0.37, 0.28, 0.19];
const RAMP_NAMES = [50, 100, 200, 300, 400, 500, 600, 700, 800];

const state = {
  config: loadConfig(),
  colors: [],
  accentColors: []
};

const $ = (id) => document.getElementById(id);
const preview = $('preview');

function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.brand) return { ...DEFAULTS, ...saved };
  } catch (error) {}
  return { ...DEFAULTS };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const value = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0; let g = 0; let b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (value) => Math.round((value + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function makePalette(hex, rule) {
  const { r, g, b } = hexToRgb(hex);
  const { h, s } = rgbToHsl(r, g, b);
  return RAMP.map((lightness, index) => {
    const progress = index / (RAMP.length - 1);
    let hue = h;
    let sat = Math.max(0.18, s * (0.9 - progress * 0.15));
    if (rule === 'analogous') hue = h + (progress - 0.5) * 46;
    if (rule === 'complementary') hue = progress > 0.55 ? h + 180 : h;
    if (rule === 'triadic') hue = h + Math.floor(progress * 3) * 120;
    if (rule === 'monochrome') sat = Math.max(0.05, s * 0.88);
    return hslToHex(hue, sat, lightness);
  });
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const values = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function shadowValue() {
  const theme = THEMES[state.config.theme];
  if (state.config.shadow === 'none') return 'none';
  if (state.config.shadow === 'hairline') return '0 0 0 1px rgba(0,0,0,0.13)';
  if (state.config.shadow === 'hard') return `6px 6px 0 ${state.colors[6]}`;
  return state.config.theme === 'dark' ? '0 18px 50px rgba(0,0,0,0.3)' : '0 18px 50px rgba(36,33,27,0.09)';
}

function applyTokens() {
  const c = state.config;
  state.colors = makePalette(c.brand, c.harmony);
  state.accentColors = makePalette(c.accent, c.harmony);
  const theme = THEMES[c.theme];
  const scale = Array.from({ length: 8 }, (_, index) => +(c.base * Math.pow(c.ratio, index)).toFixed(1));
  const spaces = Array.from({ length: 8 }, (_, index) => Math.round(c.space * (index + 1) * 0.72));
  preview.style.setProperty('--brand', c.brand);
  preview.style.setProperty('--brand-strong', state.colors[6]);
  preview.style.setProperty('--accent', c.accent);
  preview.style.setProperty('--font', TYPEFACES[c.typeface]);
  preview.style.setProperty('--r', `${c.radius}px`);
  preview.style.setProperty('--shadow', shadowValue());
  preview.style.setProperty('--bg', theme.bg);
  preview.style.setProperty('--surface', theme.surface);
  preview.style.setProperty('--ink', theme.ink);
  preview.style.setProperty('--muted', theme.muted);
  preview.style.setProperty('--line', theme.line);
  scale.forEach((size, index) => preview.style.setProperty(`--fs-${index}`, `${size}px`));
  spaces.forEach((size, index) => preview.style.setProperty(`--s${index + 1}`, `${size}px`));
  preview.dataset.theme = c.theme;
  preview.querySelectorAll('.preview-logo, .preview-nav-cta, .preview-button').forEach((element) => {
    element.style.fontFamily = TYPEFACES[c.typeface];
  });
  $('brand-hex').textContent = c.brand.toUpperCase();
  $('accent-hex').textContent = c.accent.toUpperCase();
  $('base-output').textContent = `${c.base}px`;
  $('steps-output').textContent = String(c.steps);
  $('space-output').textContent = `${c.space}px`;
  $('radius-output').textContent = `${c.radius}px`;
  $('type-caption').textContent = `A measured ramp from ${scale[0].toFixed(0)}px to ${scale[c.steps - 1].toFixed(0)}px.`;
  $('stage-meta').textContent = `${c.typeface === 'georgia' ? 'Editorial' : c.typeface === 'mono' ? 'Technical' : 'Grotesk'} · ${c.base}px base`;
  renderSwatches();
  renderTokens(scale, spaces);
  renderContrast();
}

function renderSwatches() {
  const brandBox = $('brand-swatches');
  const accentBox = $('accent-swatches');
  brandBox.innerHTML = '';
  accentBox.innerHTML = '';
  [1, 3, 5, 7, 8].forEach((index) => {
    const brand = document.createElement('i');
    brand.style.background = state.colors[index];
    brand.title = `${state.colors[index]} — click to copy`;
    brand.addEventListener('click', () => copyText(state.colors[index], `${state.colors[index]} copied`));
    brandBox.appendChild(brand);
    const accent = document.createElement('i');
    accent.style.background = state.accentColors[index];
    accent.title = `${state.accentColors[index]} — click to copy`;
    accent.addEventListener('click', () => copyText(state.accentColors[index], `${state.accentColors[index]} copied`));
    accentBox.appendChild(accent);
  });
}

function renderTokens(scale, spaces) {
  const colors = $('color-tokens');
  colors.innerHTML = '';
  RAMP_NAMES.forEach((name, index) => {
    const row = document.createElement('div');
    row.className = 'token';
    row.innerHTML = `<i style="background:${state.colors[index]}"></i><span>brand-${name}</span><b>${state.colors[index]}</b>`;
    row.addEventListener('click', () => copyText(state.colors[index], `brand-${name} copied`));
    colors.appendChild(row);
  });
  RAMP_NAMES.forEach((name, index) => {
    const row = document.createElement('div');
    row.className = 'token';
    row.innerHTML = `<i style="background:${state.accentColors[index]}"></i><span>accent-${name}</span><b>${state.accentColors[index]}</b>`;
    row.addEventListener('click', () => copyText(state.accentColors[index], `accent-${name} copied`));
    colors.appendChild(row);
  });
  const typeBox = $('type-tokens');
  typeBox.innerHTML = '';
  scale.slice(0, state.config.steps).forEach((size, index) => {
    const row = document.createElement('div');
    row.className = 'token';
    row.innerHTML = `<span>text-${index}</span><b>${size}px · ${(size / state.config.base).toFixed(2)}rem</b>`;
    typeBox.appendChild(row);
  });
  const spaceBox = $('space-tokens');
  spaceBox.innerHTML = '';
  spaces.forEach((size, index) => {
    const row = document.createElement('div');
    row.className = 'space-item';
    row.innerHTML = `<span>${index + 1}</span><i style="width:${Math.min(120, size * 1.6)}px"></i><b>${size}px</b>`;
    spaceBox.appendChild(row);
  });
}

function markBadge(element, pass) {
  element.classList.toggle('pass', pass);
}

function renderContrast() {
  const theme = THEMES[state.config.theme];
  const surface = theme.surface;
  const ink = theme.ink;
  const ratio = contrast(ink, surface);
  $('contrast-ratio').textContent = `${ratio.toFixed(2)} : 1`;
  const sample = $('contrast-sample');
  sample.style.background = surface;
  sample.style.color = ink;
  sample.style.borderColor = theme.bg;
  markBadge($('aa-badge'), ratio >= 4.5);
  markBadge($('aaa-badge'), ratio >= 7);
  const white = contrast('#ffffff', state.config.brand);
  const dark = contrast('#1b1b18', state.config.brand);
  const onBrand = white >= dark ? '#ffffff' : '#1b1b18';
  const brandRatio = Math.max(white, dark);
  $('brand-ratio').textContent = `${brandRatio.toFixed(2)} : 1`;
  const brandSample = $('brand-sample');
  brandSample.style.background = state.config.brand;
  brandSample.style.color = onBrand;
  markBadge($('brand-aa'), brandRatio >= 4.5);
  markBadge($('brand-aaa'), brandRatio >= 7);
}

function syncControls() {
  const c = state.config;
  $('brand').value = c.brand;
  $('accent').value = c.accent;
  $('harmony').value = c.harmony;
  $('typeface').value = c.typeface;
  $('base-size').value = c.base;
  $('ratio').value = String(c.ratio);
  $('steps').value = c.steps;
  $('space-base').value = c.space;
  $('radius').value = c.radius;
  $('shadow').value = c.shadow;
  document.querySelectorAll('#theme-toggle button').forEach((button) => {
    button.classList.toggle('active', button.dataset.theme === c.theme);
  });
}

function savePreset() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.config));
  $('preset-name').textContent = 'Saved';
  showToast('Preset saved in this browser');
}

function resetPreset() {
  state.config = { ...DEFAULTS };
  localStorage.removeItem(STORAGE_KEY);
  $('preset-name').textContent = 'Studio';
  syncControls();
  applyTokens();
  showToast('Reset to the studio preset');
}

function cssExport() {
  const scale = Array.from({ length: 8 }, (_, index) => +(state.config.base * Math.pow(state.config.ratio, index)).toFixed(1));
  const spaces = Array.from({ length: 8 }, (_, index) => Math.round(state.config.space * (index + 1) * 0.72));
  const lines = [':root {'];
  RAMP_NAMES.forEach((name, index) => lines.push(`  --color-brand-${name}: ${state.colors[index]};`));
  RAMP_NAMES.forEach((name, index) => lines.push(`  --color-accent-${name}: ${state.accentColors[index]};`));
  lines.push(`  --font-family: ${TYPEFACES[state.config.typeface]};`);
  scale.forEach((size, index) => lines.push(`  --text-${index}: ${size}px;`));
  spaces.forEach((size, index) => lines.push(`  --space-${index + 1}: ${size}px;`));
  lines.push(`  --radius: ${state.config.radius}px;`);
  lines.push(`  --shadow: ${shadowValue()};`);
  lines.push('}');
  return lines.join('\n');
}

function jsonExport() {
  const tokens = {
    color: {
      brand: state.colors.reduce((acc, value, index) => ({ ...acc, [RAMP_NAMES[index]]: value }), {}),
      accent: state.accentColors.reduce((acc, value, index) => ({ ...acc, [RAMP_NAMES[index]]: value }), {})
    },
    typography: {
      family: TYPEFACES[state.config.typeface],
      base: state.config.base,
      ratio: state.config.ratio,
      steps: state.config.steps
    },
    space: state.config.space,
    radius: state.config.radius,
    shadow: state.config.shadow,
    theme: state.config.theme
  };
  return JSON.stringify(tokens, null, 2);
}

function copyText(text, message) {
  const done = () => showToast(message || 'Copied to clipboard');
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try { document.execCommand('copy'); done(); } catch (error) { showToast('Copy failed'); }
  textarea.remove();
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function init() {
  syncControls();
  applyTokens();
  $('brand').addEventListener('input', (event) => { state.config.brand = event.target.value; $('preset-name').textContent = 'Custom'; applyTokens(); });
  $('accent').addEventListener('input', (event) => { state.config.accent = event.target.value; $('preset-name').textContent = 'Custom'; applyTokens(); });
  $('harmony').addEventListener('change', (event) => { state.config.harmony = event.target.value; applyTokens(); });
  $('typeface').addEventListener('change', (event) => { state.config.typeface = event.target.value; applyTokens(); });
  $('base-size').addEventListener('input', (event) => { state.config.base = Number(event.target.value); applyTokens(); });
  $('ratio').addEventListener('change', (event) => { state.config.ratio = Number(event.target.value); applyTokens(); });
  $('steps').addEventListener('input', (event) => { state.config.steps = Number(event.target.value); applyTokens(); });
  $('space-base').addEventListener('input', (event) => { state.config.space = Number(event.target.value); applyTokens(); });
  $('radius').addEventListener('input', (event) => { state.config.radius = Number(event.target.value); applyTokens(); });
  $('shadow').addEventListener('change', (event) => { state.config.shadow = event.target.value; applyTokens(); });
  document.querySelectorAll('#theme-toggle button').forEach((button) => {
    button.addEventListener('click', () => {
      state.config.theme = button.dataset.theme;
      syncControls();
      applyTokens();
    });
  });
  $('save').addEventListener('click', savePreset);
  $('reset').addEventListener('click', resetPreset);
  $('copy-css').addEventListener('click', () => copyText(cssExport(), 'CSS variables copied'));
  $('copy-json').addEventListener('click', () => copyText(jsonExport(), 'JSON tokens copied'));
  $('download').addEventListener('click', () => downloadFile('foundry-tokens.css', cssExport(), 'text/css'));
}

init();
