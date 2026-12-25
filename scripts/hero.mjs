// Draws assets/hero-*.svg and the link buttons. Run by hand after editing: node scripts/hero.mjs
import { writeFileSync } from 'node:fs';

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

const themes = {
  dark: {
    a: '#0b1022', b: '#171238', ink: '#f5f7ff', sub: '#b4bddb', accent: '#5ad7ee', glow1: '#7c5cff', glow2: '#16b5d8',
    glow: 0.42, edge: '#2a3157', win: '#0a0e1d', bar: '#141a30', mute: '#7f8ab0', add: '#12352f', addInk: '#7ee2b8',
    code: '#d5dcf5', key: '#b7a6ff', ok: '#3ddc97', dot: '#36406d',
  },
  light: {
    a: '#f4f6ff', b: '#e9f7fb', ink: '#141a33', sub: '#4a5478', accent: '#0b7285', glow1: '#a894ff', glow2: '#7fdcee',
    glow: 0.4, edge: '#cfd6ee', win: '#ffffff', bar: '#eef1fb', mute: '#66708f', add: '#e0f6ec', addInk: '#0b7a4b',
    code: '#27304f', key: '#5b3fd6', ok: '#0b8a54', dot: '#c2cbe6',
  },
};

const hero = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 340" role="img" aria-labelledby="t d">
<title id="t">Bakul Ahmed, Software Engineer and AI Researcher</title>
<desc id="d">An editor window shows AI-written code being explained before it is merged.</desc>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
<radialGradient id="g1"><stop offset="0" stop-color="${c.glow1}" stop-opacity="${c.glow}"/><stop offset="1" stop-color="${c.glow1}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2"><stop offset="0" stop-color="${c.glow2}" stop-opacity="${c.glow}"/><stop offset="1" stop-color="${c.glow2}" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${c.dot}"/></pattern>
<clipPath id="card"><rect width="1000" height="340" rx="18"/></clipPath>
</defs>
<style>
text{font-family:${SANS}}
.m,.m tspan{font-family:${MONO};font-size:16px}
@media (prefers-reduced-motion:no-preference){
.drift{animation:drift 16s ease-in-out infinite alternate}
.in{animation:in .6s ease-out both}
.caret{animation:blink 1.1s steps(1) infinite}
}
@keyframes drift{to{transform:translate(-46px,18px)}}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes blink{50%{opacity:0}}
</style>
<g clip-path="url(#card)">
<rect width="1000" height="340" fill="url(#bg)"/>
<rect width="1000" height="340" fill="url(#dots)" opacity=".5"/>
<g class="drift"><circle cx="800" cy="70" r="270" fill="url(#g1)"/><circle cx="560" cy="350" r="230" fill="url(#g2)"/></g>
</g>
<rect x=".5" y=".5" width="999" height="339" rx="17.5" fill="none" stroke="${c.edge}"/>
<text x="52" y="142" font-size="68" font-weight="800" letter-spacing="-1.8" fill="${c.ink}">Bakul Ahmed</text>
<text x="55" y="188" font-size="26" font-weight="600" fill="${c.accent}">Software Engineer &amp; AI Researcher</text>
<text x="55" y="232" font-size="20" fill="${c.sub}">Real-time web apps, developer tools, and</text>
<text x="55" y="260" font-size="20" fill="${c.sub}">research on AI-generated code.</text>
<g transform="translate(556 50)">
<rect width="396" height="240" rx="12" fill="${c.win}" stroke="${c.edge}"/>
<path d="M.5 12A11.5 11.5 0 0 1 12 .5h372A11.5 11.5 0 0 1 395.5 12v26H.5z" fill="${c.bar}"/>
<circle cx="20" cy="19" r="5" fill="#ff6b6b"/><circle cx="37" cy="19" r="5" fill="#f7b955"/><circle cx="54" cy="19" r="5" fill="#3ddc97"/>
<text class="m" x="78" y="25" fill="${c.mute}">steer.ts</text>
<g class="in" style="animation-delay:.1s"><rect x="1" y="54" width="394" height="78" fill="${c.add}"/>
<text class="m" x="18" y="76" xml:space="preserve"><tspan fill="${c.addInk}">+ </tspan><tspan fill="${c.key}">const</tspan><tspan fill="${c.code}"> next = predict(input);</tspan></text>
<text class="m" x="18" y="99" xml:space="preserve"><tspan fill="${c.addInk}">+ </tspan><tspan fill="${c.key}">if</tspan><tspan fill="${c.code}"> (server.differs(next))</tspan></text>
<text class="m" x="18" y="122" xml:space="preserve"><tspan fill="${c.addInk}">+ </tspan><tspan fill="${c.code}">  reconcile(next);</tspan></text></g>
<g class="in" style="animation-delay:.5s"><text class="m" x="18" y="162" fill="${c.mute}">Why does this work?</text>
<text class="m" x="18" y="186" fill="${c.code}">The server has the last word.<tspan class="caret" fill="${c.accent}">▍</tspan></text></g>
<g class="in" style="animation-delay:.9s"><circle cx="27" cy="214" r="9" fill="${c.ok}"/><path d="m22.8 214.2 3 3 5.4-6" fill="none" stroke="${c.win}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<text x="44" y="220" font-size="16" font-weight="600" fill="${c.ok}">Explained. Ready to merge.</text></g>
</g>
</svg>
`;

const heroMobile = (c) => hero(c)
  .replace('viewBox="0 0 1000 340"', 'viewBox="0 0 480 440"')
  .replaceAll('width="1000" height="340"', 'width="480" height="440"')
  .replace('width="999" height="339"', 'width="479" height="439"')
  .replace('cx="800" cy="70"', 'cx="400" cy="60"').replace('cx="560" cy="350"', 'cx="90" cy="430"')
  .replace('x="52" y="142" font-size="68"', 'x="34" y="78" font-size="58"')
  .replace('x="55" y="188" font-size="26"', 'x="36" y="116" font-size="23"')
  .replace(/<text x="55" y="2(32|60)".*\n/g, '')
  .replace('translate(556 50)', 'translate(42 158)')
  .replaceAll('font-size:16px', 'font-size:18px')
  .replace('x="18" y="186"', 'x="18" y="187"');

const button = (label, width, fill) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="38" viewBox="0 0 ${width} 38" role="img" aria-label="${label}">
<rect width="${width}" height="38" rx="9" fill="${fill}"/>
<text x="${width / 2}" y="24.5" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="600" fill="#fff">${label}</text>
</svg>
`;

for (const [name, c] of Object.entries(themes)) {
  writeFileSync(`assets/hero-${name}.svg`, hero(c));
  writeFileSync(`assets/hero-mobile-${name}.svg`, heroMobile(c));
}
writeFileSync('assets/btn-portfolio.svg', button('Portfolio', 112, '#5b3fd6'));
writeFileSync('assets/btn-cv.svg', button('Download CV', 134, '#3d4766'));
writeFileSync('assets/btn-linkedin.svg', button('LinkedIn', 106, '#3d4766'));
writeFileSync('assets/btn-email.svg', button('Email', 88, '#3d4766'));
