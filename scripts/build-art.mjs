import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}profile/assets/`;

const INK = '#0B3C42';
const INK_700 = '#3B6165';
const AQUA = '#85CED1';
const AQUA_700 = '#48858A';
const MIST = '#E4F4F5';
const SAND = '#FAF6EF';
const SAND_50 = '#FFFDF9';
const CORAL = '#FF7A66';

function font(pkg, file) {
  const buf = readFileSync(`${root}node_modules/@fontsource/${pkg}/files/${file}`);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const jakarta800 = font('plus-jakarta-sans', 'plus-jakarta-sans-latin-800-normal.woff');
const jakarta700 = font('plus-jakarta-sans', 'plus-jakarta-sans-latin-700-normal.woff');
const inter500 = font('inter', 'inter-latin-500-normal.woff');

function text(face, str, x, y, size, fill, tracking = 0) {
  const opts = { letterSpacing: tracking };
  const d = face.getPath(str, x, y, size, opts).toPathData(2);
  return { svg: `<path d="${d}" fill="${fill}"/>`, width: face.getAdvanceWidth(str, size, opts) };
}

function svg(width, height, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>\n`;
}

const stroke = (d, color = INK, width = 8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

function banner() {
  const logo = readFileSync(`${root}scripts/logo-lockup.svg`, 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
  const line1 = text(jakarta800, 'We build software', 72, 214, 66, INK, -0.02);
  const with_ = text(jakarta800, 'with you', 72, 290, 66, INK, -0.02);
  const dot = text(jakarta800, '.', 72 + with_.width, 290, 66, INK, -0.02);
  const sub = text(inter500, 'A software studio from Manila.', 72, 346, 23, INK_700);

  const desktop = [
    `<rect x="790" y="62" width="418" height="276" rx="26" fill="${MIST}" stroke="${INK}" stroke-width="8"/>`,
    stroke('M826 108H900'),
    stroke('M1084 108H1108M1140 108H1172', INK, 8),
    `<rect x="826" y="140" width="346" height="110" rx="18" fill="${AQUA}"/>`,
    stroke('M826 286H1010'),
    `<rect x="1076" y="270" width="96" height="34" rx="17" fill="${CORAL}"/>`,
  ].join('');

  const phone = [
    `<rect x="716" y="150" width="150" height="222" rx="28" fill="${SAND_50}" stroke="${INK}" stroke-width="8"/>`,
    `<rect x="742" y="182" width="98" height="78" rx="14" fill="${AQUA}"/>`,
    stroke('M742 292H840'),
    stroke('M742 322H800'),
  ].join('');

  const body = [
    `<rect width="1280" height="420" rx="36" fill="${SAND}"/>`,
    `<g transform="translate(54 44) scale(0.23)">${logo}</g>`,
    line1.svg,
    with_.svg,
    dot.svg,
    stroke(`M76 310H${Math.round(72 + with_.width - 4)}`, CORAL, 8),
    sub.svg,
    desktop,
    phone,
  ].join('');

  return svg(1280, 420, 'makibuild. We build software with you. A software studio from Manila.', body);
}

function meaning() {
  const gap = 44;
  const sign = 40;
  const words = ['maki-', 'build', 'we build it with you'];
  const total =
    words.reduce((sum, word) => sum + text(jakarta800, word, 0, 0, 64, INK, -0.02).width, 0) + gap * 4 + sign * 2;
  let x = (1280 - total) / 2;
  const y = 102;
  const parts = [`<rect width="1280" height="200" rx="36" fill="${MIST}"/>`];

  const place = (face, str, caption) => {
    const t = text(face, str, x, y, 64, INK, -0.02);
    parts.push(t.svg);
    if (caption) {
      const c = text(inter500, caption, 0, 0, 22, INK_700);
      parts.push(text(inter500, caption, x + (t.width - c.width) / 2, y + 46, 22, INK_700).svg);
    }
    x += t.width + gap;
  };

  place(jakarta800, 'maki-', 'Filipino: to join in');
  parts.push(stroke(`M${x} ${y - 22}H${x + sign}M${x + sign / 2} ${y - 42}V${y - 2}`, AQUA_700, 9));
  x += sign + gap;
  place(jakarta800, 'build');
  parts.push(stroke(`M${x} ${y - 32}H${x + sign}M${x} ${y - 12}H${x + sign}`, CORAL, 9));
  x += sign + gap;
  place(jakarta800, 'we build it with you');

  return svg(1280, 200, 'maki, a Filipino prefix that means to join in, plus build, means we build it with you.', parts.join(''));
}

function button(label, primary = false) {
  const size = 32;
  const pad = 44;
  const height = 88;
  const t = text(jakarta700, label, 0, 0, size, INK);
  const width = Math.ceil(t.width + pad * 2);
  const body =
    `<rect width="${width}" height="${height}" rx="${height / 2}" fill="${primary ? CORAL : AQUA}"/>` +
    text(jakarta700, label, pad, 55, size, INK).svg;
  return { markup: svg(width, height, label, body), width: width / 2 };
}

writeFileSync(`${out}banner.svg`, banner());
writeFileSync(`${out}meaning.svg`, meaning());

const buttons = {
  'btn-site': ['makibuild.com', true],
  'btn-facebook': ['Facebook'],
  'btn-email': ['hello@makibuild.com'],
  'btn-call': ['Book a video call'],
  'btn-demo': ['Open the live demo', true],
  'btn-code': ['Read the code'],
};

for (const [name, [label, primary]] of Object.entries(buttons)) {
  const { markup, width } = button(label, primary);
  writeFileSync(`${out}${name}.svg`, markup);
  console.log(`${name}.svg width="${width}" height="44"`);
}
