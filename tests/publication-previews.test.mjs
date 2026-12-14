import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generatePublications } from '../scripts/build-publications.mjs';

const origin = 'https://enormousbrain.com';
const file = path => new URL('../' + path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8');
const catalog = JSON.parse(read('publications/catalog.json'));
function build(items) {
  const pages = new Map();
  generatePublications({
    catalog: items,
    read: path => read('publications/' + path),
    write: (path, value) => pages.set(path, value),
    copySource() {},
  });
  return pages;
}

function checkPreview(html, canonical, type) {
  const head = html.split('</head>')[0];
  const get = key => {
    const matches = [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)">/g)]
      .filter(m => m[1] === key);
    assert.equal(matches.length, 1, canonical + ' needs one ' + key);
    return matches[0][2];
  };
  assert.ok(head.includes('<link rel="canonical" href="' + canonical + '">'));
  assert.equal(get('og:url'), canonical);
  assert.equal(get('og:type'), type);
  assert.equal(get('og:site_name'), 'Enormous Brain');
  assert.equal(get('twitter:card'), 'summary_large_image');
  for (const key of ['title', 'description', 'image', 'image:alt']) {
    assert.equal(get('twitter:' + key), get('og:' + key));
  }
  const url = get('og:image');
  assert.equal(get('og:image:secure_url'), url);
  assert.equal(get('og:image:type'), 'image/png');
  assert.equal(get('og:image:width'), '1200');
  assert.equal(get('og:image:height'), '630');
  assert.match(url, /^https:\/\/enormousbrain\.com\/img\/social\/[a-z0-9-]+\.png$/);
  assert.ok(head.indexOf('twitter:image:alt') < 8192);
  const bytes = readFileSync(file(url.slice(origin.length + 1)));
  assert.ok(bytes.length < 5_000_000);
  assert.equal(bytes.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);
  return url;
}

test('publication cards work on the index, latest aliases and every version', () => {
  const out = build(catalog);
  const root = origin + '/publications/';
  const index = checkPreview(out.get('index.html'), root, 'website');
  for (const item of catalog) {
    const dir = item.slug + '/';
    for (const { version } of item.versions) {
      const name = dir + version + '/';
      const html = out.get(name + 'index.html');
      assert.equal(checkPreview(html, root + name, 'article'),
        item.preview?.image ? origin + item.preview.image : index);
      if (version === item.latest) assert.equal(out.get(dir + 'index.html'), html);
    }
  }
});

test('a new essay without custom art gets the index cover and keeps its own escaped text', () => {
  const item = { ...catalog[0], title: 'A "test" & <B>', description: 'One & two', preview: undefined };
  const pages = build([item]);
  const article = pages.get(item.slug + '/index.html');
  const url = origin + '/publications/';
  const expected = checkPreview(pages.get('index.html'), url, 'website');
  assert.equal(checkPreview(article, url + item.slug + '/' + item.latest + '/', 'article'), expected);
  assert.ok(article.includes('property="og:title" content="A &quot;test&quot; &amp; &lt;B&gt;'));
  assert.ok(article.includes('name="twitter:description" content="One &amp; two"'));
});

test('resources and the listening lab have unique cards matching the shared manifest', () => {
  const standalone = JSON.parse(read('config/social-previews.json')).filter(p =>
    p.repo === 'enormousbrain' && /^https:\/\/enormousbrain\.com\/(publications|resources)\//.test(p.url));
  assert.ok(standalone.length >= 4);
  const urls = new Set();
  for (const page of standalone) {
    for (const path of page.files) {
      const image = checkPreview(read(path), page.url, 'website');
      assert.equal(image, origin + page.image);
      urls.add(image);
    }
  }
  assert.equal(urls.size, standalone.length);
});
