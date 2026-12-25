// Refreshes the live parts of the profile: the stats card, latest posts and recent activity.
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
    if (!SKIP_LANGUAGES.has(name)) sums[name in LANGUAGES ? name : 'Other'] += bytes;
  }
  const all = Object.values(sums).reduce((a, b) => a + b, 0);
  if (!all) throw new Error('No language data');
  return Object.entries(sums).filter(([, n]) => n > 0).map(([name, n]) => ({ name, share: (100 * n) / all }));
}

export function parseFeed(xml, limit = 3) {
  const decode = (s) => s.replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const get = (tag) => decode((item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) ?? ['', ''])[1].trim());
    return { title: get('title'), link: get('link'), date: new Date(get('pubDate')) };
  }).filter((p) => p.title && /^https:\/\/www\.bakul\.tech\/[\w/-]+$/.test(p.link) && !Number.isNaN(+p.date))
    .sort((a, b) => b.date - a.date).slice(0, limit);
}

const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });

// Dates are absolute, so the README changes only when there is something new to show.
export function activityLines(events, limit = 5) {
  const seen = new Set();
  const lines = [];
  const sorted = [...events].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  for (const e of sorted) {
    if (lines.length === limit) break;
    const repo = e.repo?.name;
    if (!repo || repo === `${USER}/${USER}`) continue;
    const p = e.payload ?? {};
    const link = `[${repo.startsWith(`${USER}/`) ? repo.slice(USER.length + 1) : repo}](https://github.com/${repo})`;
    let text;
    if (e.type === 'PushEvent') text = `Pushed to ${link}`;
    else if (e.type === 'PullRequestEvent' && ['opened', 'merged'].includes(p.action)) {
      text = `${p.action === 'merged' ? 'PR merged:' : 'Opened'} [#${p.number}](https://github.com/${repo}/pull/${p.number}) in ${link}`;
    } else if (e.type === 'ReleaseEvent' && p.release?.tag_name) text = `Released ${escapeMarkdown(p.release.tag_name)} of ${link}`;
    else if (e.type === 'CreateEvent' && p.ref_type === 'repository') text = `Created ${link}`;
    else if (e.type === 'PublicEvent') text = `Open-sourced ${link}`;
    if (!text || seen.has(repo)) continue;
    seen.add(repo);
    lines.push(`- ${text} · ${day(e.created_at)}`);
  }
  return lines;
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
<text x="${pad}" y="${top}" font-size="15" font-weight="600" fill="${c.ink}">Programming languages in my public code, by size</text>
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
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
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
  const [graph, merged, ...perRepo] = await Promise.all([
    api('graphql', { method: 'POST', body: JSON.stringify({ query }) }),
    api(`search/issues?q=${q}&per_page=1`),
    ...repos.map((r) => api(`repos/${USER}/${r.name}/languages`)),
  ]);
  const calendar = graph.data?.user?.contributionsCollection?.contributionCalendar;
  if (graph.errors?.length || !calendar) throw new Error('Incomplete contribution data');
  if (merged.incomplete_results) throw new Error('Incomplete pull request search');
  const active = calendar.weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount > 0).length;
  const totals = {};
  for (const languages of perRepo) for (const [k, n] of Object.entries(languages)) totals[k] = (totals[k] ?? 0) + n;
  const n = (v) => v.toLocaleString('en-US');
  return {
    tiles: [
      [n(calendar.totalContributions), 'contributions, past year'],
      [n(active), 'active days, past year'],
      [n(repos.length), 'original public repos'],
      [n(merged.total_count), 'PRs merged elsewhere'],
    ],
    languages: languageShares(totals),
  };
}

async function main() {
  let readme = readFileSync('README.md', 'utf8');
  let failures = 0;
  // Each part keeps its previous content if its source is down.
  const part = async (name, run) => {
    try {
      await run();
    } catch (error) {
      failures++;
      console.error(`::warning::${name} not refreshed: ${error.message}`);
    }
  };
  await Promise.all([
    part('stats', async () => {
      const stats = await collectStats();
      const alt = [...stats.tiles.map((t) => t.join(' ')), ...stats.languages.map((l) => `${l.name} ${l.share.toFixed(1)}%`)].join('; ');
      const cards = ['dark', 'light'].flatMap((mode) => [
        [`assets/stats-${mode}.svg`, statsSvg(stats, mode)],
        [`assets/stats-mobile-${mode}.svg`, statsSvg(stats, mode, true)],
      ]);
      const next = replaceSection(readme, 'stats', themedPicture('stats', alt));
      for (const [file, svg] of cards) writeFileSync(file, svg);
      readme = next;
    }),
    part('posts', async () => {
      const res = await fetch(FEED, { signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`feed returned ${res.status}`);
      const posts = parseFeed(await res.text());
      if (!posts.length) throw new Error('feed has no posts');
      readme = replaceSection(readme, 'posts', posts.map((p) => `- [${escapeMarkdown(p.title)}](${p.link}) · ${day(p.date)}`).join('\n'));
    }),
    part('activity', async () => {
      const lines = activityLines(await api(`users/${USER}/events/public?per_page=100`));
      if (!lines.length) throw new Error('no recent public events');
      readme = replaceSection(readme, 'activity', lines.join('\n'));
    }),
  ]);
  writeFileSync('README.md', readme);
  // The workflow still commits the parts that worked, then shows as failed.
  if (failures) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
