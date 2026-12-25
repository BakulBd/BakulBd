// Refreshes the live parts of the profile: the stats card and latest posts.
// Usage: GITHUB_TOKEN=... node scripts/profile.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const USER = 'BakulBd';
const FEED = 'https://www.bakul.tech/feed.xml';
const SKIP_LANGUAGES = new Set(['HTML', 'CSS', 'Jupyter Notebook', 'TeX', 'Makefile', 'Dockerfile']);
// Each language keeps its colour whatever its rank. Anything else is grouped as "Other".
const LANGUAGES = {
  TypeScript: ['#257de0', '#338ced'],
  Python: ['#f47230', '#e76624'],
  'C++': ['#00b894', '#00a888'],
  JavaScript: ['#f2a600', '#d28e05'],
  Java: ['#ee7fac', '#e24d8b'],
  Other: ['#8b93a7', '#6e7891'],
};

export const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const escapeMarkdown = (s) => escapeXml(String(s).replace(/\s+/g, ' ').trim()).replace(/[\\`*_[\]|~@]/g, (c) => `&#${c.charCodeAt(0)};`);

export function replaceSection(markdown, name, body) {
  const start = `<!--START_SECTION:${name}-->`;
  const end = `<!--END_SECTION:${name}-->`;
  const from = markdown.indexOf(start);
  const to = markdown.indexOf(end);
  if (from === -1 || to < from) throw new Error(`Section markers for "${name}" are missing`);
  return `${markdown.slice(0, from + start.length)}\n${body}\n${markdown.slice(to)}`;
}

export function languageShares(totals) {
  const sums = Object.fromEntries(Object.keys(LANGUAGES).map((k) => [k, 0]));
  for (const [name, bytes] of Object.entries(totals)) {
    if (!SKIP_LANGUAGES.has(name)) sums[Object.hasOwn(LANGUAGES, name) ? name : 'Other'] += bytes;
  }
  const all = Object.values(sums).reduce((a, b) => a + b, 0);
  if (!all) throw new Error('No language data');
  return Object.entries(sums).filter(([, n]) => n > 0).map(([name, n]) => ({ name, share: (100 * n) / all }))
    .sort((a, b) => (a.name === 'Other') - (b.name === 'Other') || b.share - a.share);
}

function decodeXml(text) {
  const cdata = text.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  if (cdata) return cdata[1];
  const named = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
  return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(lt|gt|quot|apos|amp));/gi, (_, hex, dec, name) =>
    name ? named[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)));
}

export function parseFeed(xml, limit = 3) {
  if (!/<\/rss>\s*$/.test(xml)) throw new Error('feed is incomplete');
  return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const get = (tag) => decodeXml((item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`)) ?? ['', ''])[1].trim());
    return { title: get('title'), link: get('link'), date: new Date(get('pubDate')) };
  }).filter((p) => p.title && /^https:\/\/www\.bakul\.tech\/[\w./-]+$/.test(p.link) && !Number.isNaN(+p.date))
    .sort((a, b) => b.date - a.date).slice(0, limit);
}

const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });

// Turns the raw API answers into the four tiles, and refuses partial answers.
export function statTiles({ graph, merged, repoCount }) {
  const calendar = graph.data?.user?.contributionsCollection?.contributionCalendar;
  const days = calendar?.weeks?.flatMap((w) => w.contributionDays) ?? [];
  const count = (v) => Number.isSafeInteger(v) && v >= 0;
  if (graph.errors?.length || !count(calendar?.totalContributions) || !days.length || !days.every((d) => count(d?.contributionCount))) {
    throw new Error('Incomplete contribution data');
  }
  if (merged.incomplete_results !== false || !count(merged.total_count)) throw new Error('Incomplete pull request search');
  const n = (v) => v.toLocaleString('en-US');
  return [
    [n(calendar.totalContributions), 'contributions, past year'],
    [n(days.filter((d) => d.contributionCount > 0).length), 'active days, past year'],
    [n(repoCount), 'original public repos'],
    [n(merged.total_count), 'PRs merged elsewhere'],
  ];
}

export function statsSvg({ tiles, languages }, mode, narrow = false) {
  const dark = mode === 'dark';
  const c = dark
    ? { bg: '#0b1022', edge: '#2a3157', ink: '#f5f7ff', sub: '#b4bddb' }
    : { bg: '#ffffff', edge: '#cfd6ee', ink: '#141a33', sub: '#4a5478' };
  const W = narrow ? 420 : 840;
  const pad = narrow ? 24 : 32;
  const inner = W - pad * 2;
  const tileColumns = narrow ? 2 : 4;
  const legendColumns = narrow ? 2 : 3;
  const tile = tiles.map(([value, label], i) => {
    const x = pad + ((i % tileColumns) * inner) / tileColumns;
    const y = 62 + Math.floor(i / tileColumns) * 84;
    return `<text x="${x}" y="${y}" font-size="38" font-weight="700" fill="${c.ink}">${escapeXml(value)}</text>
<text x="${x}" y="${y + 25}" font-size="15" fill="${c.sub}">${escapeXml(label)}</text>`;
  }).join('\n');
  const top = 134 + (Math.ceil(tiles.length / tileColumns) - 1) * 84;
  const usable = inner - 2 * (languages.length - 1);
  let x = pad;
  const bars = languages.map(({ name, share }) => {
    const w = (usable * share) / 100;
    const rect = `<rect x="${x.toFixed(2)}" y="${top + 16}" width="${w.toFixed(2)}" height="14" fill="${LANGUAGES[name][dark ? 1 : 0]}"/>`;
    x += w + 2;
    return rect;
  }).join('\n');
  const legend = languages.map(({ name, share }, i) => {
    const lx = pad + (i % legendColumns) * (inner / legendColumns);
    const ly = top + 62 + Math.floor(i / legendColumns) * 27;
    return `<circle cx="${lx + 6}" cy="${ly - 5}" r="6" fill="${LANGUAGES[name][dark ? 1 : 0]}"/>
<text x="${lx + 20}" y="${ly}" font-size="15" fill="${c.ink}">${escapeXml(name)} <tspan fill="${c.sub}">${share.toFixed(1)}%</tspan></text>`;
  }).join('\n');
  const H = top + 86 + 27 * (Math.ceil(languages.length / legendColumns) - 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub statistics for Bakul Ahmed" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif">
<defs><clipPath id="bar"><rect x="${pad}" y="${top + 16}" width="${inner}" height="14" rx="4"/></clipPath></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${c.bg}" stroke="${c.edge}"/>
${tile}
<text x="${pad}" y="${top}" font-size="15" font-weight="600" fill="${c.ink}">Languages in my public, non-fork repos</text>
<g clip-path="url(#bar)">
${bars}
</g>
${legend}
</svg>
`;
}

export const themedPicture = (name, alt) => `<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/${name}-mobile-dark.svg">
  <source media="(max-width: 600px)" srcset="./assets/${name}-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg">
  <img src="./assets/${name}-light.svg" width="100%" alt="${escapeXml(alt)}">
</picture>`;

async function api(path, init = {}) {
  const res = await fetch(`https://api.github.com/${path}`, {
    ...init,
    signal: AbortSignal.timeout(20_000),
    headers: { accept: 'application/vnd.github+json', 'content-type': 'application/json', authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
  });
  if (!res.ok) throw new Error(`GitHub API ${path}: ${res.status}`);
  return res.json();
}

async function collectStats() {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await api(`users/${USER}/repos?type=owner&per_page=100&page=${page}`);
    repos.push(...batch.filter((r) => !r.fork && !r.private));
    if (batch.length < 100) break;
  }
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}`;
  const q = encodeURIComponent(`author:${USER} type:pr is:public is:merged -user:${USER}`);
  const [graph, merged] = await Promise.all([
    api('graphql', { method: 'POST', body: JSON.stringify({ query }) }),
    api(`search/issues?q=${q}&per_page=1`),
  ]);
  // Six at a time, to stay well inside GitHub's limit on simultaneous requests.
  const perRepo = [];
  for (let i = 0; i < repos.length; i += 6) {
    perRepo.push(...await Promise.all(repos.slice(i, i + 6).map((r) => api(`repos/${USER}/${r.name}/languages`))));
  }
  const totals = {};
  for (const languages of perRepo) for (const [k, n] of Object.entries(languages)) totals[k] = (totals[k] ?? 0) + n;
  return { tiles: statTiles({ graph, merged, repoCount: repos.length }), languages: languageShares(totals) };
}

async function collectPosts() {
  const res = await fetch(FEED, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`feed returned ${res.status}`);
  const posts = parseFeed(await res.text());
  if (!posts.length) throw new Error('feed has no posts');
  return posts;
}

async function main() {
  let readme = readFileSync('README.md', 'utf8');
  const files = [];
  let failures = 0;
  // Only a source that is down may be skipped. Its section keeps the old content; any other error stops the run.
  const source = async (name, load) => {
    try {
      return await load();
    } catch (error) {
      failures++;
      console.error(`::warning::${name} not refreshed: ${error.message}`);
    }
  };
  const [stats, posts] = await Promise.all([source('stats', collectStats), source('posts', collectPosts)]);
  if (stats) {
    const alt = [...stats.tiles.map((t) => t.join(' ')), ...stats.languages.map((l) => `${l.name} ${l.share.toFixed(1)}%`)].join('; ');
    readme = replaceSection(readme, 'stats', themedPicture('stats', alt));
    for (const mode of ['dark', 'light']) {
      files.push([`assets/stats-${mode}.svg`, statsSvg(stats, mode)], [`assets/stats-mobile-${mode}.svg`, statsSvg(stats, mode, true)]);
    }
  }
  if (posts) {
    readme = replaceSection(readme, 'posts', posts.map((p) => `- [${escapeMarkdown(p.title)}](${p.link}) · ${day(p.date)}`).join('\n'));
  }
  // Everything is ready before the first write. A failed write stops here, and the workflow commits nothing.
  for (const [file, content] of [...files, ['README.md', readme]]) writeFileSync(file, content);
  // 3 means a source was down: the workflow commits the parts that worked, then shows as failed.
  if (failures) process.exitCode = 3;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
