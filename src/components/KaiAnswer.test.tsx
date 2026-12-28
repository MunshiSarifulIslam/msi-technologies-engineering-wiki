import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import KaiAnswer from './KaiAnswer';

function render(text: string) {
  return renderToStaticMarkup(<KaiAnswer text={text} citation={id =>
    id === 'S1' ? <a href="/docs/test">{id}</a> : undefined
  }/>);
}

test('links recognized citations in prose, lists and tables while preserving code', () => {
  const html = render('**Policy [S1]** [S9]\n\n- Limit [S1]\n\n| Tier |\n|---|\n| Example [S1] |\n\n```js\n[S1]\n```');
  assert.equal(html.match(/href=/g)?.length, 3);
  assert.match(html, /\[S9\]/);
  assert.match(html, /<table>/);
  assert.match(html, /<pre><code[^>]*>\[S1\]/);
});

test('model output cannot supply navigation destinations, images or raw HTML', () => {
  const html = render('[Open](https://example.test) ![pixel](https://example.test/x) <script>unsafe()</script>');
  assert.doesNotMatch(html, /href=|<img|<script|example\.test/);
});

test('grouped citations link each known section and preserve unknown IDs', () => {
  const html = render('Details [S1, S9]. Use `[S1, S9]` literally.');
  assert.equal(html.match(/href=/g)?.length, 1);
  assert.match(html, /\[S9\]/);
  assert.match(html, /<code>\[S1, S9\]<\/code>/);
});
