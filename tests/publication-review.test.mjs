import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {makeAnchor,matchesAnchor,draftFeedback,acceptedRevisionNotes} from '../js/publication-review-core.mjs';
import {renderMarkdown,generatePublications} from '../scripts/build-publications.mjs';
const catalog=JSON.parse(readFileSync(new URL('../publications/catalog.json',import.meta.url),'utf8'));
const read=path=>readFileSync(new URL('../publications/'+path,import.meta.url),'utf8');
const entry=catalog.find(x=>x.slug==='human-development-centered-ai-design-principles');
const source=read(entry.slug+'/'+entry.versions[0].source);

test('Unicode anchors use code points, and exact wording/context are verified',()=>{
  const b={block_id:'one',passage:'Before 🧪 é & after.'};
  const anchor=makeAnchor(b,7,12);
  assert.equal(anchor.quote,'🧪 é &');
  assert.equal(anchor.prefix,'Before ');
  assert.equal(anchor.suffix,' after.');
  assert.equal(matchesAnchor(b,anchor),true);
  assert.equal(matchesAnchor({...b,passage:'Before 🧪 è & after.'},anchor),false);
  assert.equal(matchesAnchor({...b,block_id:'two'},anchor),false);
  assert.equal(matchesAnchor(b,{...anchor,prefix:'fake'}),false);
  assert.throws(()=>makeAnchor(b,-1,4));
  assert.throws(()=>makeAnchor(b,2,200));
});
test('renderer gives every review block a unique ID and preserves plain text',()=>{
  const sample='# Title\n\n## Example\n\nA **bold** & *italic* 🧪 [link](https://example.com/?a=b&c=d).\n\n> A quote.\n\n- An item.\n\n| A | B |\n| --- | --- |\n| C | D |\n';
  const r=renderMarkdown(sample,{review:true});
  assert.equal(r.blocks.length,8);
  assert.equal(r.blocks[1].passage,'A bold & italic 🧪 link.');
  assert.equal(new Set(r.blocks.map(b=>b.block_id)).size,r.blocks.length);
  assert.match(r.html,/data-review-block="example--heading"/);
  assert.match(r.html,/data-review-block="example--b1"/);
  assert.match(r.html,/<table>/);
  assert.equal(renderMarkdown(sample).blocks.length,0);
  assert.doesNotMatch(renderMarkdown(sample).html,/data-review-block/);
});
test('real document preserves source and has anchors only on discussion-enabled publications',()=>{
  const files=new Map();
  generatePublications({catalog,read,write:(p,c)=>files.set(p,c),copySource:(p,c)=>files.set(p,c)});
  const dir=entry.slug+'/'+entry.latest+'/';
  const html=files.get(dir+'index.html');
  const anchors=JSON.parse(files.get(dir+'review-blocks.json'));
  assert.equal(anchors.version,'2.1');
  assert.equal(anchors.slug,entry.slug);
  assert.ok(anchors.blocks.length>150);
  assert.equal(new Set(anchors.blocks.map(x=>x.block_id)).size,anchors.blocks.length);
  assert.equal(files.get(entry.slug+'/2.1.md'),source);
  assert.match(html,/id="publication-text"/);
  assert.match(html,/id="review-root"/);
  assert.match(html,/publication-review\.js/);
  assert.match(html,/Open for discussion/);
  assert.match(html,/Revision History/);
  assert.equal(files.get(entry.slug+'/index.html'),html);
  for(const b of anchors.blocks)assert.ok(html.includes('data-review-block="'+b.block_id+'"'));
  const ordinary=new Map();
  generatePublications({catalog:[{...entry,mode:'publication'}],read,write:(p,c)=>ordinary.set(p,c),copySource:(p,c)=>ordinary.set(p,c)});
  assert.doesNotMatch(ordinary.get(dir+'index.html'),/id="review-root"|publication-review\.js|data-review-block/);
  assert.equal(ordinary.has(dir+'review-blocks.json'),false);
});
test('fallback feedback includes immutable revision, passage, replacement and rationale',()=>{
  const text=draftFeedback({slug:'example',version:'2.1',kind:'proposal',section:'section-1',anchor:{quote:'Original text'},replacement:'Replacement',body:'A reason'});
  assert.match(text,/publications\/example\/2\.1\/#section-1/);
  for(const s of ['Original text','Replacement','A reason','Version: 2.1'])assert.ok(text.includes(s));
});
test('accepted amendment export excludes drafts, declines, and non-proposals',()=>{
  const good={id:'accepted-one',block_id:'b',kind:'proposal',moderation:'published',decision:'accepted',quote:'old',replacement:'new',decision_note:'reason'};
  const result=acceptedRevisionNotes([good,{...good,id:'pending',moderation:'pending'},{...good,id:'declined',decision:'declined'},{...good,id:'annotation',kind:'annotation'}],'example','2.1');
  assert.match(result,/accepted-one/);
  assert.match(result,/Replacement:\nnew/);
  assert.doesNotMatch(result,/pending|declined|annotation/);
});
test('browser module parses, and migration declares explicit RLS and constrained writes',()=>{
  const browser=readFileSync(new URL('../js/publication-review.js',import.meta.url),'utf8');
  execFileSync(process.execPath,['--input-type=module','--check'],{input:browser});
  const sql=readFileSync(new URL('../database/publication-review.sql',import.meta.url),'utf8');
  for(const t of ['versions','blocks','editors','profiles','threads','replies'])assert.match(sql,new RegExp('alter table public.eb_review_'+t+' enable row level security'));
  assert.doesNotMatch(sql,/security definer/i);
  assert.match(sql,/new\.moderation='published'/);
  assert.match(sql,/substring\(passage_text from new\.start_offset\+1/);
});

// The interactive study alters only the last word and note; the original score stays immutable.
import {makeScore} from '../publications/artificial-prosody/listen/study.mjs';
test('prosody lab isolates final word duration and ending pitch',()=>{
  const base=makeScore(1,0), changed=makeScore(.6,2);
  assert.deepEqual(base.notes.slice(0,-1),changed.notes.slice(0,-1));
  assert.deepEqual(base.lyrics.slice(0,-1),changed.lyrics.slice(0,-1));
  assert.deepEqual(base.voice,changed.voice);
  const last=base.lyrics.at(-1),other=changed.lyrics.at(-1);
  assert.ok(Math.abs((last.end-last.start)/(other.end-other.start)-.6)<1e-9);
  assert.equal(changed.notes.at(-1).end,other.end);
  assert.equal(changed.notes.at(-1).curves.pitch.at(-1).y,200);
  assert.equal(makeScore().notes.at(-1).curves.pitch.at(-1).y,0);
  assert.throws(()=>makeScore(0,0));
  assert.equal(makeScore(1,0,'reference').voice.engine,'reference');
});
test('prosody lab browser module parses',()=>{
 const browser=read('artificial-prosody/listen/lab.mjs');
 execFileSync(process.execPath,['--input-type=module','--check'],{input:browser});
});

// The published archive must contain exactly the four canonical, readable Markdown files.
test('portable UX skill ZIP matches the individual downloads',()=>{
 const root=new URL('../resources/ux-funnel-crazy-8s/',import.meta.url),zip=readFileSync(new URL('ux-funnel-crazy-8s-v1.0.zip',root));
 const expected=['SKILL.md','README.md','references/ux-process.md','references/decision-record.md'];const names=[];let offset=0;
 while(zip.readUInt32LE(offset)===0x04034b50){
  assert.equal(zip.readUInt16LE(offset+8),0);const size=zip.readUInt32LE(offset+18),n=zip.readUInt16LE(offset+26),extra=zip.readUInt16LE(offset+28),name=zip.subarray(offset+30,offset+30+n).toString('utf8');
  assert.ok(name.startsWith('ux-funnel-crazy-8s/'));const path=name.slice('ux-funnel-crazy-8s/'.length);assert.ok(expected.includes(path));assert.ok(!names.includes(path));names.push(path);
  const start=offset+30+n+extra;assert.deepEqual(zip.subarray(start,start+size),readFileSync(new URL(path,root)));offset=start+size;
 }
 assert.deepEqual(names.sort(),expected.sort());assert.equal(zip.readUInt32LE(offset),0x02014b50);assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);assert.equal(zip.readUInt16LE(zip.length-12),4);
 assert.match(readFileSync(new URL('SKILL.md',root),'utf8'),/^---\nname: ux-funnel-crazy-8s\n/);
});
test('UX essay is an ordinary publication linked to its resource',()=>{
 const files=new Map();generatePublications({catalog,read,write:(p,c)=>files.set(p,c),copySource:(p,c)=>files.set(p,c)});
 const html=files.get('why-i-taught-my-ai-some-ux/1.0/index.html');assert.ok(html);assert.match(html,/\/resources\/ux-funnel-crazy-8s\//);assert.doesNotMatch(html,/id="review-root"/);
 assert.match(files.get('index.html'),/Why I Taught My AI Some UX/);
});
