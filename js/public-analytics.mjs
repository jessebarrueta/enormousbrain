// Public-site measurement only. No analytics until explicit permission.
export function publicPage(path) {
  return path==='/' || /^\/publications\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/(?:[0-9]+(?:\.[0-9]+)*\/)?)?$/.test(path);
}
export function privacyFilter(event,origin,consented) {
  if(!consented||event?.type!=='pageview')return null;
  try {
    const u=new URL(event.url,origin);
    if(u.origin!==origin||!publicPage(u.pathname)||u.search)return null;
    u.hash='';
    return {...event,url:u.toString()};
  }catch{return null;}
}
export function safeReferrer(referrer,origin){
  if(!referrer)return true;
  try{
    const ref=new URL(referrer);
    return !ref.search&&!ref.hash&&(ref.origin===origin?publicPage(ref.pathname):ref.pathname==='/');
  }catch{return false;}
}
export function mayMeasure({choice,gpc,dnt,host,path,search,referrer,origin}){
  return choice==='allow'&&!gpc&&!dnt&&['enormousbrain.com','www.enormousbrain.com'].includes(host)&&publicPage(path)&&!search&&safeReferrer(referrer,origin);
}
function boot(){
  const host=location.hostname, path=location.pathname;
  if(!['enormousbrain.com','www.enormousbrain.com'].includes(host)||(!publicPage(path)&&path!=='/privacy/'))return;
  const tag=document.querySelector('script[data-eb-analytics]');
  if(!tag)return;
  const key='eb-public-analytics-choice-v1';
  let transientChoice=null, loaded=false, notice=null;
  const signals=()=>({gpc:navigator.globalPrivacyControl===true,dnt:navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.msDoNotTrack==='1'});
  const choice=()=>{if(transientChoice!==null)return transientChoice;try{return localStorage.getItem(key);}catch{return null;}};
  const permitted=()=>mayMeasure({choice:choice(),...signals(),host,path:location.pathname,search:location.search,referrer:document.referrer,origin:location.origin});
  function load(){
    if(loaded||!permitted())return;
    loaded=true;
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
    window.va('beforeSend',event=>privacyFilter(event,location.origin,permitted()));
    const script=document.createElement('script');
    script.src=tag.dataset.scriptSrc||'/_vercel/insights/script.js';
    if(tag.dataset.viewEndpoint)script.dataset.viewEndpoint=tag.dataset.viewEndpoint;
    if(tag.dataset.eventEndpoint)script.dataset.eventEndpoint=tag.dataset.eventEndpoint;
    script.defer=true;
    document.head.append(script);
  }
  const text=(tag,content,cls)=>{const node=document.createElement(tag);node.textContent=content;if(cls)node.className=cls;return node;};
  function select(value){
    transientChoice=value;
    try{localStorage.setItem(key,value);}catch{}
    if(value==='allow')load();
    if(notice){notice.remove();notice=null;}
    updateStatus();
  }
  const footer=document.querySelector('[data-eb-privacy-controls]');
  const control=text('button','Privacy choices','eb-privacy-link');control.type='button';
  const state=text('span','','eb-privacy-state');state.setAttribute('role','status');
  function updateStatus(){
    const {gpc,dnt}=signals();
    state.textContent=gpc||dnt?'Analytics off — browser privacy preference honored.':choice()==='allow'?'Optional analytics allowed.':choice()==='deny'?'Optional analytics off.':'Optional analytics off until you choose.';
  }
  function showNotice(){
    if(notice){notice.querySelector('button').focus();return;}
    const {gpc,dnt}=signals();
    notice=document.createElement('section');notice.className='eb-privacy-notice';notice.setAttribute('aria-labelledby','eb-privacy-title');
    const title=text('h2','Your privacy');title.id='eb-privacy-title';
    const details=text('p','We use optional, cookieless Vercel Web Analytics to understand visits to our public website and publications. We remember your choice in this browser. Reading and using the site does not require analytics.');
    const link=text('a','Privacy & storage notice');link.href='/privacy/';
    const actions=document.createElement('div');actions.className='eb-privacy-actions';
    const allow=text('button','Allow analytics'),deny=text('button','Keep analytics off');allow.type=deny.type='button';
    allow.disabled=gpc||dnt;allow.addEventListener('click',()=>select('allow'));deny.addEventListener('click',()=>select('deny'));
    actions.append(deny,allow);
    notice.append(title,details,link,actions);
    if(gpc||dnt)notice.append(text('p','Your browser privacy signal is active. Analytics will remain off.'));
    document.body.append(notice);
  }
  control.addEventListener('click',showNotice);
  if(footer){footer.append(control,state);updateStatus();}
  if(choice()!=='allow'&&choice()!=='deny'&&!signals().gpc&&!signals().dnt&&publicPage(path))showNotice();
  load();
  window.addEventListener('storage',event=>{if(event.key===key){transientChoice=null;updateStatus();if(choice()==='allow')load();}});
}
if(typeof document!=='undefined')boot();
