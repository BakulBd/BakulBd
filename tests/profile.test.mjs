import assert from 'node:assert/strict';
import test from 'node:test';
import { activityLines, escapeMarkdown, languageShares, parseFeed, replaceSection, statsSvg } from '../scripts/profile.mjs';

const event = (type, repo, created_at, payload = {}) => ({ type, repo: { name: repo }, created_at, payload });

test('activity is newest first, one line per repository, and never counts commits', () => {
  const lines = activityLines([
    event('PushEvent', 'BakulBd/ludo', '2026-12-22T10:00:00Z'),
    event('PullRequestEvent', 'a/b', '2026-12-25T10:00:00Z', { action: 'merged', number: 7 }),
    event('PushEvent', 'BakulBd/ludo', '2026-12-23T10:00:00Z'),
    event('PushEvent', 'BakulBd/BakulBd', '2026-12-25T11:00:00Z'),
    event('ForkEvent', 'c/d', '2026-12-25T12:00:00Z'),
  ]);
  assert.deepEqual(lines, [
    '- PR merged: [#7](https://github.com/a/b/pull/7) in [a/b](https://github.com/a/b) · 25 Dec 2026',
    '- Pushed to [ludo](https://github.com/BakulBd/ludo) · 23 Dec 2026',
  ]);
});

test('language shares add up to 100 and unlisted languages become Other', () => {
  const shares = languageShares({ TypeScript: 60, Rust: 30, Zig: 10, CSS: 999 });
  assert.deepEqual(shares.map((s) => [s.name, Math.round(s.share)]), [['TypeScript', 60], ['Other', 40]]);
  assert.throws(() => languageShares({ CSS: 1 }));
});

test('feed keeps only valid posts from the site', () => {
  const item = (t, l, d) => `<item><title>${t}</title><link>${l}</link><pubDate>${d}</pubDate></item>`;
  const posts = parseFeed(
    item('Old &amp; good', 'https://www.bakul.tech/blog/old', 'Fri, 18 Sep 2026 00:00:00 GMT') +
    item('New', 'https://www.bakul.tech/blog/new', 'Mon, 16 Nov 2026 00:00:00 GMT') +
    item('Elsewhere', 'https://evil.example/x', 'Mon, 16 Nov 2026 00:00:00 GMT'));
  assert.deepEqual(posts.map((p) => p.title), ['New', 'Old & good']);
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
