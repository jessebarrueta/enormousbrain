import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {publicPage,privacyFilter,mayMeasure,safeReferrer} from '../js/public-analytics.mjs';
import {addPublicAnalytics} from '../scripts/build-public-analytics.mjs';
const origin='https://enormousbrain.com';
test('only public landing and publication pages are eligible',()=>{
 for(const path of ['/','/publications/','/publications/paper/','/publications/paper/2.1/'])assert.ok(publicPage(path));
 for(const path of ['/privacy/','/lil-bot/','/singing-friend','/organism/','/cha-ching/invite/a','/publications/review-config.json','/publications/paper/2.1/review-blocks.json'])assert.equal(publicPage(path),false);
});
test('permission, privacy signals, host, referrer and query are checked',()=>{
 const ok={choice:'allow',gpc:false,dnt:false,host:'enormousbrain.com',path:'/',search:'',referrer:'https://example.org/',origin};
 assert.equal(mayMeasure(ok),true);
 for(const override of [{choice:null},{choice:'deny'},{gpc:true},{dnt:true},{host:'preview.vercel.app'},{path:'/singing-friend'},{path:'/privacy/'},{search:'?thread=secret'},{referrer:'https://enormousbrain.com/cha-ching/invite/abc'},{referrer:'https://example.org/account/token'},{referrer:'https://example.org/?secret=1'}])assert.equal(mayMeasure({...ok,...override}),false);
 assert.equal(safeReferrer('',origin),true);
});
test('pageview filter drops private paths, identifiers and custom events',()=>{
 const event={type:'pageview',url:origin+'/publications/paper/2.1/#section-1'};
 assert.deepEqual(privacyFilter(event,origin,true),{...event,url:origin+'/publications/paper/2.1/'});
 for(const url of [origin+'/lil-bot/',origin+'/?email=secret',origin+'/publications/paper/?thread=secret','https://other.example/'])assert.equal(privacyFilter({...event,url},origin,true),null);
 assert.equal(privacyFilter({...event,type:'event'},origin,true),null);
 assert.equal(privacyFilter(event,origin,false),null);
});
test('build instruments only public documents, honors Vercel config and links privacy notice',()=>{
 const root=mkdtempSync(join(tmpdir(),'eb-analytics-'));
 const html='<html><head></head><body><footer>Footer</footer></body></html>';
 const allowed=['index.html','privacy/index.html','publications/index.html','publications/paper/2.1/index.html'];
 const excluded=['cha-ching/index.html','games/melon/index.html','lil-bot/index.html','janine/index.html','publications/paper/2.1/review-blocks.json'];
 try{
  for(const file of [...allowed,...excluded]){mkdirSync(dirname(join(root,file)),{recursive:true});writeFileSync(join(root,file),html);}
  addPublicAnalytics(root,JSON.stringify({analytics:{scriptSrc:'/a1b2/script.js',viewEndpoint:'/a1b2/view',eventEndpoint:'/a1b2/event'}}));
  for(const file of allowed){const s=readFileSync(join(root,file),'utf8');assert.match(s,/data-eb-analytics/);assert.match(s,/data-script-src="\/a1b2\/script.js"/);assert.match(s,/href="\/privacy\/"/);assert.match(s,/data-view-endpoint="\/a1b2\/view"/);}
  for(const file of excluded)assert.equal(readFileSync(join(root,file),'utf8'),html);
 }finally{rmSync(root,{recursive:true,force:true});}
});
