import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { escapeMarkdown, languageShares, parseFeed, replaceSection, statsSvg, statTiles } from '../scripts/profile.mjs';

test('language shares add up to 100 and unlisted languages become Other', () => {
  const shares = languageShares({ TypeScript: 60, Rust: 30, Zig: 10, CSS: 999 });
  assert.deepEqual(shares.map((s) => [s.name, Math.round(s.share)]), [['TypeScript', 60], ['Other', 40]]);
  assert.throws(() => languageShares({ CSS: 1 }));
  assert.deepEqual(languageShares({ Rust: 50, TypeScript: 10, Java: 90 }).map((s) => s.name), ['Java', 'TypeScript', 'Other']);
  assert.deepEqual(languageShares({ toString: 5 }), [{ name: 'Other', share: 100 }]);
});

const item = (t, l, d = 'Mon, 16 Nov 2026 00:00:00 GMT') => `<item><title>${t}</title><link>${l}</link><pubDate>${d}</pubDate></item>`;

test('feed keeps only valid posts from the site, newest first', () => {
  const posts = parseFeed(
    item('Old &amp; good', 'https://www.bakul.tech/blog/old', 'Fri, 18 Sep 2026 00:00:00 GMT') +
    item('New', 'https://www.bakul.tech/blog/node-22.1') +
    item('Elsewhere', 'https://evil.example/x') + '</rss>');
  assert.deepEqual(posts.map((p) => p.title), ['New', 'Old & good']);
});

test('feed titles are decoded exactly once, and a truncated feed is refused', () => {
  const titles = (t) => parseFeed(`${item(t, 'https://www.bakul.tech/blog/a')}</rss>`).map((p) => p.title);
  assert.deepEqual(titles('AI&#8217;s &#x26; limits'), ['AI\u2019s & limits']);
  assert.deepEqual(titles('&amp;lt;'), ['&lt;']);
  assert.deepEqual(titles('<![CDATA[Why &lt;div&gt; breaks]]>'), ['Why &lt;div&gt; breaks']);
  assert.throws(() => parseFeed(item('Cut off', 'https://www.bakul.tech/blog/a')));
});

test('partial API answers are refused', () => {
  const answer = (weeks, merged = { incomplete_results: false, total_count: 39 }) => ({
    graph: { data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 1832, weeks } } } } }, merged, repoCount: 36,
  });
  const weeks = [{ contributionDays: [{ contributionCount: 3 }, { contributionCount: 0 }] }];
  assert.deepEqual(statTiles(answer(weeks)).map(([v]) => v), ['1,832', '1', '36', '39']);
  assert.throws(() => statTiles(answer([])));
  assert.throws(() => statTiles(answer(weeks, { incomplete_results: true, total_count: 39 })));
  assert.throws(() => statTiles({ ...answer(weeks), graph: { errors: [{}] } }));
});

test('README has its live sections and every local image', () => {
  const readme = readFileSync('README.md', 'utf8');
  for (const name of ['stats', 'posts']) assert.doesNotThrow(() => replaceSection(readme, name, ''));
  const images = [...readme.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)].map((m) => m[1]);
  assert.ok(images.length > 10);
  assert.deepEqual(images.filter((file) => !existsSync(file)), []);
});

test('text from outside cannot inject markup', () => {
  assert.equal(escapeMarkdown('<b>[x](y)</b> @me'), '&lt;b&gt;&#91;x&#93;(y)&lt;/b&gt; &#64;me');
});

test('sections are replaced in place and missing markers fail', () => {
  const md = 'a\n<!--START_SECTION:x-->\nold\n<!--END_SECTION:x-->\nb';
  const once = replaceSection(md, 'x', 'new');
  assert.equal(once, 'a\n<!--START_SECTION:x-->\nnew\n<!--END_SECTION:x-->\nb');
  assert.equal(replaceSection(once, 'x', 'new'), once);
  assert.throws(() => replaceSection(md, 'y', ''));
});

test('stats card draws every tile and language', () => {
  for (const narrow of [false, true]) {
    const svg = statsSvg({ tiles: [['1', 'one'], ['2', 'two']], languages: [{ name: 'Python', share: 100 }] }, 'dark', narrow);
    assert.match(svg, />one</);
    assert.match(svg, />two</);
    assert.match(svg, /Python/);
  }
});

// Runs the real script in a throwaway copy, with every network answer faked.
function run({ statsStatus = 200, breakMarker = false }) {
  const dir = mkdtempSync(join(tmpdir(), 'profile-'));
  try {
    for (const path of ['scripts', 'assets', 'README.md']) cpSync(path, join(dir, path), { recursive: true });
    const before = readFileSync('README.md', 'utf8').replace(breakMarker ? '<!--END_SECTION:stats-->' : /$^/, '');
    writeFileSync(join(dir, 'README.md'), before);
    writeFileSync(join(dir, 'mock.mjs'), `globalThis.fetch = async (url) => {
      const json = (body) => new Response(JSON.stringify(body), { status: ${statsStatus} });
      if (url.endsWith('feed.xml')) return new Response(${JSON.stringify(`${item('Fresh post', 'https://www.bakul.tech/blog/fresh')}</rss>`)});
      if (url.includes('/graphql')) return json({ data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 4321, weeks: [{ contributionDays: [{ contributionCount: 1 }] }] } } } } });
      if (url.includes('/search/')) return json({ incomplete_results: false, total_count: 7 });
      if (url.includes('/languages')) return json({ Python: 1 });
      return json([{ name: 'demo', fork: false, private: false }]);
    };`);
    const { status } = spawnSync(process.execPath, ['--import', './mock.mjs', 'scripts/profile.mjs'], { cwd: dir });
    const after = readFileSync(join(dir, 'README.md'), 'utf8');
    return { status, posts: after.includes('Fresh post'), stats: after.includes('4,321 contributions'), unchanged: after === before };
  } finally {
    rmSync(dir, { recursive: true });
  }
}

test('a full refresh updates everything', () => {
  assert.deepEqual(run({}), { status: 0, posts: true, stats: true, unchanged: false });
});

test('a source that is down keeps its old content and exits with 3', () => {
  assert.deepEqual(run({ statsStatus: 503 }), { status: 3, posts: true, stats: false, unchanged: false });
});

test('any other error writes nothing and exits with 1', () => {
  assert.deepEqual(run({ breakMarker: true }), { status: 1, posts: false, stats: false, unchanged: true });
});
