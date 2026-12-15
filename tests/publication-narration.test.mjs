import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePublications } from '../scripts/build-publications.mjs';
import { getNarration, sha256 } from '../scripts/publication-narration.mjs';

const md = '# Title\n\n## Introduction\n\nAn example passage.\n';
const slug = 'test-publication', version = '1.0';
const bytes = Buffer.from('fixture-audio');
const hash = sha256(bytes);
const prefix = slug+'/'+version+'-narration';
const file = prefix+'-'+hash.slice(0,16)+'.mp3';
const meta = {sourceSha256:sha256(md),audioSha256:hash,durationSeconds:182,voice:'Test voice'};
const assets = new Map([[prefix+'.json',Buffer.from(JSON.stringify(meta))],[file,bytes]]);
const readAsset = p => assets.get(p);
const catalog = [{slug,title:'Test publication',description:'A test',author:'Jesse',mode:'publication',latest:version,versions:[{version,source:version+'.md',date:'2026-12-14'}]}];
const build = (read=()=>md,assets=readAsset,items=catalog) => {
  const pages=new Map(), audio=new Map();
  generatePublications({catalog:items,read,write:(p,c)=>pages.set(p,c),copySource(){},readAsset:assets,copyAudio:(p,c)=>audio.set(p,c)});
  return {pages,audio};
};

test('valid source-specific audio is copied byte-for-byte; both aliases share it',()=>{
  const {pages,audio}=build();
  assert.deepEqual(audio.get(file),bytes);
  const html=pages.get(slug+'/'+version+'/index.html');
  assert.equal(pages.get(slug+'/index.html'),html);
  assert.match(html,/aria-label="Read aloud"/);
  assert.match(html,/AI narration · 3 min · v1.0/);
  assert.match(html,/controls preload="none"/);
  assert.ok(html.includes('src="/publications/'+file+'"'));
  assert.ok(html.includes('download="test-publication-v1.0.mp3"'));
  assert.doesNotMatch(html,/autoplay/);
  assert.ok(pages.get('index.html').includes('/publications/'+slug+'/#read-aloud'));
});

test('unrecorded revisions and edited Markdown never expose broken or stale audio',()=>{
  for(const result of [build(()=>md,()=>null),build(()=>md+'Changed.')]){
    assert.equal(result.audio.size,0);
    assert.doesNotMatch(result.pages.get(slug+'/index.html'),/Read aloud|<audio/);
    assert.doesNotMatch(result.pages.get('index.html'),/#read-aloud/);
  }
});

test('invalid or missing audio for a matching manifest fails the build',()=>{
  assert.throws(()=>getNarration({slug,version,markdown:md,readAsset:p=>p===file?Buffer.from('bad'):readAsset(p)}),/corrupt narration/);
  assert.throws(()=>build(()=>md,p=>p===file?null:readAsset(p)),/corrupt narration/);
});
