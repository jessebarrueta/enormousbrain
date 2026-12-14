import {makeAnchor,matchesAnchor,draftFeedback,acceptedRevisionNotes} from './publication-review-core.mjs';

const root=document.getElementById('review-root');
if(root) startReview(root).catch(()=>{root.querySelector('.review-selection').textContent='Review is temporarily unavailable. You can still email the author.';});
async function startReview(root) {
  const slug=root.dataset.slug,version=root.dataset.version,article=document.getElementById('publication-text');
  const base='/publications/'+slug+'/'+version+'/';
  const state={config:{enabled:false},blocks:new Map(),threads:[],profiles:new Map(),replies:[],session:null,user:null,editor:false,selected:null,active:null,scope:null,mode:'threads',error:'',notice:'',available:false,loading:false};
  const el=(tag,attrs={},...children)=>{
    const node=document.createElement(tag);
    for(const [key,value] of Object.entries(attrs)){
      if(value===null||value===undefined||value===false)continue;
      if(key==='class')node.className=value;
      else if(key==='text')node.textContent=value;
      else if(key==='onClick')node.addEventListener('click',value);
      else if(key==='onSubmit')node.addEventListener('submit',value);
      else if(key==='disabled')node.disabled=Boolean(value);
      else if(key==='value')node.value=value;
      else node.setAttribute(key,String(value));
    }
    for(const child of children.flat())if(child!==null&&child!==undefined)node.append(typeof child==='string'?document.createTextNode(child):child);
    return node;
  };
  const button=(label,handler,extra={})=>el('button',{type:'button',onClick:handler,...extra},label);
  const p=(text,cls='')=>el('p',{class:cls,text});
  const message=(m)=>{state.notice=m;state.error='';renderStatus();};
  const fail=(err)=>{state.error=err instanceof Error?err.message:'Something went wrong. Please try again.';state.notice='';renderStatus();};
  const panel=el('dialog',{class:'review-dialog','aria-labelledby':'review-panel-title'});
  const header=el('div',{class:'review-panel-header'},el('div',{},el('p',{class:'eyebrow',text:'Enormous Brain · Review v'+version}),el('h2',{id:'review-panel-title',text:'Discussion'})),button('Close',()=>panel.close(),{'aria-label':'Close discussion'}));
  const tabs=el('nav',{class:'review-tabs','aria-label':'Review views'});
  const status=el('div',{class:'review-status',role:'status','aria-live':'polite'});
  const body=el('div',{class:'review-panel-body'});
  panel.append(header,tabs,status,body);document.body.append(panel);
  let initialFocus=null;
  panel.addEventListener('close',()=>{initialFocus?.focus();syncSelection();});
  const toolbar=root.querySelector('.review-actions');
  const selectNote=root.querySelector('#review-selection');
  const selectionBar=el('div',{class:'review-selection-bar',hidden:'','aria-label':'Selected passage actions'});
  selectionBar.append(el('span',{text:'Selected passage'}),button('Annotate',()=>{if(state.selected)compose('annotation',state.selected);}),button('Suggest edit',()=>{if(state.selected)compose('proposal',state.selected);}));document.body.append(selectionBar);
  for(const b of selectionBar.querySelectorAll('button'))b.addEventListener('pointerdown',ev=>{if(state.selected)ev.preventDefault();});
  const annotateBtn=root.querySelector('[data-review-action="annotate"]'),proposeBtn=root.querySelector('[data-review-action="propose"]');
  const currentKey='eb-review-session:'+slug;
  function setSession(s){
    state.session=s?.access_token?s:null;
    try{if(state.session)sessionStorage.setItem(currentKey,JSON.stringify(state.session));else sessionStorage.removeItem(currentKey);}catch{}
  }
  function refreshTab(){tabs.replaceChildren(button('Threads',()=>show('threads'),{'aria-pressed':state.mode==='threads'}),button('New discussion',()=>compose('discussion',null,state.scope),{'aria-pressed':state.mode==='compose'}),button(state.user?'Your profile':'Sign in',()=>show('profile'),{'aria-pressed':state.mode==='profile',disabled:!state.available}));if(state.editor)tabs.append(button('Editorial queue',()=>show('editor'),{'aria-pressed':state.mode==='editor'}));}
  function renderStatus(){status.replaceChildren();if(state.error)status.append(p(state.error,'review-error'));if(state.notice)status.append(p(state.notice));}
  function show(mode){state.mode=mode;state.notice='';state.error='';refreshTab();renderStatus();render();}
  function open(mode='threads'){if(!panel.open){initialFocus=document.activeElement;selectionBar.hidden=true;panel.showModal();}show(mode);}
  function field(label,name,opts={}){
    const input=opts.multi?el('textarea',{name,rows:opts.rows||4,maxlength:opts.max||4000,required:opts.required?'':null}):el('input',{name,type:opts.type||'text',maxlength:opts.max||120,required:opts.required?'':null,autocomplete:opts.auto||'off'});
    if(opts.value!==undefined)input.value=opts.value;return el('label',{class:'review-field'},el('span',{text:label}),input);
  }
  function check(label,name,checked=false){const i=el('input',{type:'checkbox',name,required:''});i.checked=checked;return el('label',{class:'review-check'},i,el('span',{text:label}));}
  function submitForm(label,handler,fields){const submit=el('button',{type:'submit',class:'review-primary',text:label});const form=el('form',{class:'review-form',onSubmit:async ev=>{ev.preventDefault();submit.disabled=true;try{await handler(new FormData(form));}catch(err){fail(err);}finally{submit.disabled=false;}}},fields,submit);return form;}
  async function api(path,{method='GET',data,auth=true,prefer}={}){
    if(!state.config.enabled)throw Error('Collaborative storage is not configured yet.');
    if(auth&&state.session&&state.session.expires_at<Date.now()/1000+30){
      const token=state.session.refresh_token;
      if(!token){setSession(null);state.user=null;throw Error('Please sign in again.');}
      try{const s=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',data:{refresh_token:token},auth:false});setSession({...s,expires_at:s.expires_at||Date.now()/1000+s.expires_in});}catch{setSession(null);state.user=null;throw Error('Your session expired. Please sign in again.');}
    }
    const headers={apikey:state.config.key,Accept:'application/json'};
    if(auth&&state.session)headers.Authorization='Bearer '+state.session.access_token;
    if(data!==undefined)headers['Content-Type']='application/json';
    if(prefer)headers.Prefer=prefer;
    const response=await fetch(state.config.url+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    const raw=await response.text();let result=null;
    if(raw)try{result=JSON.parse(raw);}catch{throw Error('Review service returned an unexpected response.');}
    if(!response.ok)throw Error(response.status===429?'Too many requests. Please try again later.':response.status===401?'Please sign in again.':result?.message||result?.msg||result?.error_description||'Review request failed.');
    return result;
  }
  const table=(name,params={})=>'/rest/v1/eb_review_'+name+'?'+new URLSearchParams(params).toString();
  const list=(name,params)=>api(table(name,params));
  const insert=(name,data)=>api(table(name),{method:'POST',data,prefer:'return=minimal'});
  const patch=(name,params,data)=>api(table(name,params),{method:'PATCH',data,prefer:'return=representation'});
  async function authenticate(){
    if(!state.session)return;
    try{const u=await api('/auth/v1/user');if(!u?.id||u.is_anonymous||!u.email_confirmed_at)throw Error('Verified email required');state.user=u;
      state.editor=(await list('editors',{select:'user_id',user_id:'eq.'+u.id,limit:'1'})).length===1;
    }catch{setSession(null);state.user=null;state.editor=false;}
  }
  async function load(){
    if(!state.available)return;
    state.threads=await list('threads',{slug:'eq.'+slug,version:'eq.'+version,select:'*',order:'created_at.asc',limit:'500'});
    const ids=state.threads.map(t=>t.id);
    // Fetch replies in small batches to keep request URLs and results bounded.
    const replies=[];
    for(let i=0;i<ids.length;i+=40){replies.push(...await list('replies',{thread_id:'in.('+ids.slice(i,i+40).join(',')+')',select:'*',order:'created_at.asc',limit:'1000'}));}
    state.replies=replies;
    const authors=[...new Set([...state.threads.map(t=>t.author_id),...replies.map(t=>t.author_id),...(state.user?[state.user.id]:[])])];
    state.profiles.clear();
    for(let i=0;i<authors.length;i+=40){for(const q of await list('profiles',{select:'user_id,display_name,expertise,affiliation,bio,moderation',user_id:'in.('+authors.slice(i,i+40).join(',')+')'}))state.profiles.set(q.user_id,q);}
    markPassages();
  }
  function cloneText(fragment){const div=document.createElement('div');div.append(fragment);div.querySelectorAll('.section-anchor,.review-marker').forEach(n=>n.remove());return div.textContent;}
  function targetBlock(node){return (node.nodeType===Node.ELEMENT_NODE?node:node.parentElement)?.closest('[data-review-block]');}
  function readSelection(){
    const sel=window.getSelection();if(!sel||sel.rangeCount!==1||sel.isCollapsed)return null;
    const range=sel.getRangeAt(0),start=targetBlock(range.startContainer),end=targetBlock(range.endContainer);
    if(!start||start!==end||!article.contains(start)||/^H[1-6]$/.test(start.tagName))return null;
    const b=state.blocks.get(start.dataset.reviewBlock);if(!b)return null;
    const before=document.createRange();before.selectNodeContents(start);before.setEnd(range.startContainer,range.startOffset);
    try{const offset=Array.from(cloneText(before.cloneContents())).length,chosen=cloneText(range.cloneContents());const anchor=makeAnchor(b,offset,offset+Array.from(chosen).length);if(anchor.quote!==chosen)return null;return anchor;}catch{return null;}
  }
  function syncSelection(){
    if(panel.open)return;
    const selection=readSelection();
    state.selected=selection;
    annotateBtn.disabled=!selection;proposeBtn.disabled=!selection;selectionBar.hidden=!selection;
    selectNote.textContent=selection?'Selected: “'+selection.quote.slice(0,130)+(selection.quote.length>130?'…':'')+'”':state.available?'Select text in a single paragraph, list item, or table cell.':'Online submissions are not enabled yet. Select text to prepare feedback for the author.';
  }
  document.addEventListener('selectionchange',syncSelection);
  // Preserve the native selection when the toolbar takes pointer focus.
  for(const b of [annotateBtn,proposeBtn])b.addEventListener('pointerdown',ev=>{if(state.selected)ev.preventDefault();});
  root.querySelector('[data-review-action="open"]').addEventListener('click',()=>{state.scope=null;open();});
  annotateBtn.addEventListener('click',()=>{if(state.selected)compose('annotation',state.selected);});
  proposeBtn.addEventListener('click',()=>{if(state.selected)compose('proposal',state.selected);});
  function locate(block_id){return [...article.querySelectorAll('[data-review-block]')].find(n=>n.dataset.reviewBlock===block_id);}
  function makeRange(node,anchor){
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.review-marker,.section-anchor')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let start=null,end=null,pos=0,n;
    while((n=walker.nextNode())){const chars=Array.from(n.data),next=pos+chars.length;if(start===null&&anchor.start_offset>=pos&&anchor.start_offset<=next)start=[n,chars.slice(0,anchor.start_offset-pos).join('').length];if(anchor.end_offset>=pos&&anchor.end_offset<=next){end=[n,chars.slice(0,anchor.end_offset-pos).join('').length];break;}pos=next;}
    if(!start||!end)return null;const range=document.createRange();range.setStart(...start);range.setEnd(...end);return range;
  }
  function markPassages(){
    article.querySelectorAll('.review-marker').forEach(n=>n.remove());
    const ranges=[], grouped=new Map();
    for(const t of state.threads.filter(t=>t.moderation==='published')){
      if(!t.block_id)continue;
      const b=state.blocks.get(t.block_id),node=locate(t.block_id);if(!b||!node)continue;
      if(t.kind!=='discussion'&&!matchesAnchor(b,t))continue; // never reattach to changed wording
      if(!grouped.has(t.block_id))grouped.set(t.block_id,[]);grouped.get(t.block_id).push(t);
      if(t.kind!=='discussion'){const r=makeRange(node,t);if(r)ranges.push(r);}
    }
    for(const [id,ts] of grouped){const node=locate(id);node.append(button(ts.length===1?'1 note':ts.length+' notes',()=>{state.scope=id;open();},{class:'review-marker','aria-label':ts.length+' published annotations or discussions'}));}
    if(globalThis.CSS?.highlights&&globalThis.Highlight)CSS.highlights.set('eb-review',new Highlight(...ranges));
  }
  function installSectionButtons(){
    for(const n of article.querySelectorAll('h2[data-review-block],h3[data-review-block]')){
      n.after(button('Discuss section',()=>compose('discussion',null,n.dataset.reviewBlock),{class:'review-section-button','aria-label':'Discuss '+state.blocks.get(n.dataset.reviewBlock)?.passage}));
    }
  }
  function name(id){const q=state.profiles.get(id);return q?.display_name||'Contributor';}
  function profileLabel(id){
    const q=state.profiles.get(id);
    if(!q)return el('span',{text:'Contributor'});
    const d=el('details',{class:'review-profile-summary'},el('summary',{text:q.display_name}),p([q.expertise,q.affiliation].filter(Boolean).join(' · ')||'Contributor'),q.bio?p(q.bio):null);
    return d;
  }
  function displayAnchor(t){
    const b=state.blocks.get(t.block_id);
    const section=b?.section_id;
    const valid=t.kind==='discussion'||matchesAnchor(b,t);
    const out=el('div',{class:'review-anchor-card'});
    if(section)out.append(el('a',{href:'#'+section,onClick:()=>panel.close(),text:'Go to section ↗'}));
    if(t.quote)out.append(el('blockquote',{text:t.quote}));
    if(!valid)out.append(p('Original passage no longer matches this revision. This annotation has not been reattached.','review-error'));
    if(t.kind==='proposal')out.append(el('div',{class:'review-diff'},el('div',{},el('strong',{text:'Original'}),el('del',{text:t.quote})),el('div',{},el('strong',{text:'Suggested replacement'}),el('ins',{text:t.replacement}))));
    return out;
  }
  function threadCard(t){
    return el('article',{class:'review-card'},el('div',{class:'review-card-meta'},el('strong',{text:{discussion:'Discussion',annotation:'Annotation',proposal:'Suggested edit'}[t.kind]}),el('span',{text:t.moderation!=='published'?t.moderation:t.decision!=='open'?t.decision:'Open'})),profileLabel(t.author_id),t.quote?p('“'+t.quote.slice(0,180)+(t.quote.length>180?'…':'')+'”','review-quote'):null,p(t.body.slice(0,280)+(t.body.length>280?'…':'')),button('Open thread · '+state.replies.filter(r=>r.thread_id===t.id&&r.moderation==='published').length+' replies',()=>{state.active=t.id;show('thread');}));
  }
  function render(){
    body.replaceChildren();
    if(state.mode==='threads'){
      body.append(el('h3',{text:state.scope?'Passage discussion':'Document discussions'}));
      if(!state.available){body.append(p('Shared threads are not available yet. You can still prepare an annotated comment or suggested edit and email it to the author.'));return;}
      if(state.scope)body.append(button('Show all discussions',()=>{state.scope=null;show('threads');}));
      const ts=state.scope?state.threads.filter(t=>t.block_id===state.scope):state.threads;
      if(!ts.length)body.append(p('No visible threads yet. Start the conversation.'));
      else body.append(...ts.map(threadCard));
      if(state.threads.length===500)body.append(p('Showing the first 500 threads.','review-muted'));
      return;
    }
    if(state.mode==='compose'){renderComposer();return;}
    if(state.mode==='profile'){renderProfile();return;}
    if(state.mode==='thread'){renderThread();return;}
    if(state.mode==='editor'){renderEditor().catch(fail);return;}
  }
  function compose(kind,anchor,scope=null){
    state.draft={kind,anchor,scope:scope||anchor?.block_id||null,body:'',replacement:anchor?.quote||''};
    open('compose');
  }
  function renderComposer(){
    const d=state.draft;if(!d)return;
    body.append(el('h3',{text:{discussion:'Start a discussion',annotation:'Annotate this passage',proposal:'Suggest replacement wording'}[d.kind]}));
    if(d.anchor)body.append(el('blockquote',{text:d.anchor.quote}));
    else if(d.scope)body.append(p(state.blocks.get(d.scope)?.passage||'Section discussion','review-quote'));
    body.append(p('Contributions are for adults. Do not share identifying information, recordings, or private conversations involving children. All public submissions are moderated.'));
    const fields=[field('Your comment or rationale','body',{multi:true,required:true,value:d.body})];
    if(d.kind==='proposal')fields.unshift(field('Suggested replacement','replacement',{multi:true,required:true,value:d.replacement}));
    const profile=state.user&&state.profiles.get(state.user.id);
    const canPost=state.available&&state.user&&profile&&profile.moderation!=='rejected';
    const form=submitForm(canPost?'Submit for review':'Prepare feedback email',async fd=>{
      d.body=String(fd.get('body')||'').trim();d.replacement=String(fd.get('replacement')||'').trim();
      if(d.body.length<2||(d.kind==='proposal'&&!d.replacement))throw Error('Please add your comment and any replacement wording.');
      if(!canPost){const feedback=draftFeedback({slug,version,kind:d.kind,section:state.blocks.get(d.scope)?.section_id,anchor:d.anchor,body:d.body,replacement:d.kind==='proposal'?d.replacement:null});const draft=el('textarea',{rows:10,readonly:'',class:'review-export','aria-label':'Feedback draft'});draft.value=feedback;body.replaceChildren(el('h3',{text:'Your feedback draft'}),p('Nothing has been posted or saved to a shared discussion. Copy this draft or open your mail app to send it.'),draft,el('a',{class:'review-primary',href:'mailto:jesse@enormousbrain.com?subject='+encodeURIComponent('Publication review v'+version)+'&body='+encodeURIComponent(feedback),text:'Open email draft'}),button('Back to draft',()=>show('compose')));return;}
      const payload={slug,version,kind:d.kind,block_id:d.scope,body:d.body,...(d.anchor||{}),replacement:d.kind==='proposal'?d.replacement:null};
      await insert('threads',payload);await load();show('threads');message('Submitted privately for editorial review. It will not appear publicly until approved.');
    },fields);
    body.append(form);
    if(state.available&&!canPost)body.append(p('Sign in and create a contributor profile to submit directly for moderation.'),button('Sign in or set up profile',()=>{const fd=new FormData(form);d.body=String(fd.get('body')||'');d.replacement=String(fd.get('replacement')||'');show('profile');}));
    if(!state.available)body.append(p('Database activation is pending; this email workflow is available now.','review-muted'));
  }
  function renderProfile(){
    if(!state.available){body.append(p('Contributor accounts are not enabled yet.'));return;}
    if(!state.user){
      body.append(el('h3',{text:'Contributor sign-in'}),p('For adult contributors only. Your email is used for authentication, never displayed on your profile.'));
      body.append(submitForm('Send sign-in code',async fd=>{
        const email=String(fd.get('email')).trim().toLowerCase();
        await api('/auth/v1/otp',{method:'POST',auth:false,data:{email,create_user:true}});
        body.replaceChildren(el('h3',{text:'Check your email'}),p('Enter the one-time code sent to your email address.'));
        body.append(submitForm('Verify code',async code=>{
          const s=await api('/auth/v1/verify',{method:'POST',auth:false,data:{email,token:String(code.get('token')).trim(),type:'email'}});
          setSession({...s,expires_at:s.expires_at||Date.now()/1000+s.expires_in});await authenticate();if(!state.user)throw Error('Unable to verify your account.');await load();show('profile');
        },[field('Email code','token',{required:true,max:12,auto:'one-time-code'})]));
      },[field('Email address','email',{type:'email',required:true,max:254,auto:'email'}),check('I am at least 18 years old and am participating as an adult contributor.','adult')]));
      return;
    }
    const q=state.profiles.get(state.user.id);
    body.append(el('h3',{text:'Your contributor profile'}),p(q?'Profile status: '+q.moderation:'Your profile will be reviewed before it is visible to readers.'),p('Display name and optional professional background are public after approval. Affiliations are self-reported, not verified.'));
    body.append(submitForm('Save profile for review',async fd=>{
      const data={display_name:String(fd.get('display_name')).trim(),expertise:String(fd.get('expertise')).trim(),affiliation:String(fd.get('affiliation')).trim(),bio:String(fd.get('bio')).trim()};
      if(q){await patch('profiles',{user_id:'eq.'+state.user.id},{...data,moderation:'pending'});}else{await insert('profiles',{...data,adult_attested:true,rules_accepted:true});}
      await load();show('profile');message('Profile submitted for moderation.');
    },[field('Display name','display_name',{required:true,max:80,value:q?.display_name||''}),field('Area of expertise (optional)','expertise',{max:120,value:q?.expertise||''}),field('Affiliation (optional)','affiliation',{max:120,value:q?.affiliation||''}),field('Short bio (optional)','bio',{multi:true,max:500,rows:3,value:q?.bio||''}),check('I am at least 18 and agree to contribute respectfully without sharing identifiable information about children.','adult',Boolean(q))]));
    if(state.draft)body.append(button('Return to your draft',()=>show('compose')));
    body.append(button('Sign out',async()=>{try{await api('/auth/v1/logout',{method:'POST'});}catch{}setSession(null);state.user=null;state.editor=false;state.draft=null;await load();show('threads');}));
  }
  function renderThread(){
    const t=state.threads.find(x=>x.id===state.active);
    if(!t){body.append(p('This thread is not visible. It may be awaiting moderation or withdrawn.'));return;}
    body.append(button('Back to threads',()=>show('threads')),el('h3',{text:{discussion:'Discussion',annotation:'Annotation',proposal:'Suggested edit'}[t.kind]}),profileLabel(t.author_id),displayAnchor(t),p(t.body,'review-thread-text'),p('Status: '+(t.moderation!=='published'?t.moderation:t.decision),'review-muted'));
    if(t.decision_note)body.append(el('div',{class:'review-card'},el('strong',{text:'Editorial decision: '+t.decision}),p(t.decision_note)));
    if(t.moderation==='published')body.append(el('a',{href:base+'?thread='+encodeURIComponent(t.id)+(t.block_id?'#'+encodeURIComponent(state.blocks.get(t.block_id)?.section_id||''):'') ,text:'Permanent link to this thread'}));
    const rs=state.replies.filter(r=>r.thread_id===t.id);
    body.append(el('h3',{text:'Replies'}));
    for(const r of rs)body.append(el('article',{class:'review-reply'},profileLabel(r.author_id),p(r.body,'review-thread-text'),r.moderation!=='published'?p('Status: '+r.moderation,'review-muted'):null));
    if(!rs.length)body.append(p('No replies yet.'));
    if(state.user&&state.profiles.has(state.user.id)&&state.profiles.get(state.user.id).moderation!=='rejected'&&t.moderation==='published'){
      body.append(submitForm('Submit reply for review',async fd=>{await insert('replies',{thread_id:t.id,body:String(fd.get('reply')).trim()});await load();show('thread');message('Reply submitted for moderation.');},[field('Reply','reply',{multi:true,required:true})]));
    }else if(t.moderation==='published')body.append(button('Sign in to reply',()=>show('profile')));
    if(state.editor&&t.moderation==='published'){
      const decision=el('select',{name:'decision','aria-label':'Editorial decision'},...(t.kind==='proposal'?['accepted','declined','deferred','open']:['resolved','open']).map(v=>el('option',{value:v,text:v})));
      decision.value=t.decision;
      body.append(el('h3',{text:'Editorial decision'}),submitForm('Record decision',async fd=>{const data={decision:String(fd.get('decision')),decision_note:String(fd.get('note')).trim()};if(data.decision!=='open'&&!data.decision_note)throw Error('Add an explanation.');await patch('threads',{id:'eq.'+t.id},data);await load();show('thread');message('Decision recorded. Published article text is unchanged.');},[el('label',{class:'review-field'},'Decision',decision),field('Editorial rationale','note',{multi:true,required:true,max:2000,value:t.decision_note})]));
    }
  }
  async function renderEditor(){
    if(!state.editor){body.append(p('Editor access required.'));return;}
    body.append(el('h3',{text:'Editorial queue'}),p('Approve profiles before approving their submissions. Review for relevance, privacy, and respectful discussion; decisions never rewrite the canonical text.'));
    const allProfiles=await list('profiles',{moderation:'in.(pending,published)',select:'user_id,display_name,expertise,affiliation,bio,moderation',order:'created_at.asc',limit:'200'});
    const profiles=allProfiles.filter(q=>q.moderation==='pending');
    if(state.mode!=='editor')return;
    const action=async(name,idKey,id,mod)=>{try{const rows=await patch(name,{[idKey]:'eq.'+id},{moderation:mod,...(name==='threads'&&mod!=='published'?{decision:'open',decision_note:''}:{})});if(!rows.length)throw Error('No change was authorized.');await load();show('editor');message('Editorial action saved.');}catch(err){fail(err);}};
    const actions=(name,idKey,id)=>el('div',{class:'review-actions'},button('Publish',()=>action(name,idKey,id,'published')),button('Reject',()=>action(name,idKey,id,'rejected')));
    body.append(el('h4',{text:'Pending contributor profiles ('+profiles.length+')'}));
    for(const q of profiles)body.append(el('article',{class:'review-card'},el('strong',{text:q.display_name}),p([q.expertise,q.affiliation].filter(Boolean).join(' · ')),p(q.bio),actions('profiles','user_id',q.user_id)));
    const publishedProfiles=allProfiles.filter(q=>q.moderation==='published');
    if(publishedProfiles.length)body.append(el('h4',{text:'Published profiles'}));
    for(const q of publishedProfiles)body.append(el('article',{class:'review-card'},el('strong',{text:q.display_name}),p([q.expertise,q.affiliation].filter(Boolean).join(' · ')),p(q.bio),button('Remove public profile',()=>action('profiles','user_id',q.user_id,'rejected'))));
    const pending=state.threads.filter(t=>t.moderation==='pending');
    body.append(el('h4',{text:'Pending threads ('+pending.length+')'}));
    for(const t of pending)body.append(el('article',{class:'review-card'},profileLabel(t.author_id),displayAnchor(t),p(t.body),actions('threads','id',t.id)));
    const rs=state.replies.filter(r=>r.moderation==='pending');
    body.append(el('h4',{text:'Pending replies ('+rs.length+')'}));
    for(const r of rs)body.append(el('article',{class:'review-card'},profileLabel(r.author_id),p(r.body),button('View parent thread',()=>{state.active=r.thread_id;show('thread');}),actions('replies','id',r.id)));
    const published=state.threads.filter(t=>t.moderation==='published');
    body.append(el('h4',{text:'Published threads'}));
    for(const t of published)body.append(el('article',{class:'review-card'},p(t.body.slice(0,160)),button('View / decide',()=>{state.active=t.id;show('thread');}),button('Withdraw from public view',()=>action('threads','id',t.id,'withdrawn'))));
    const publicReplies=state.replies.filter(r=>r.moderation==='published');
    if(publicReplies.length)body.append(el('h4',{text:'Published replies'}));
    for(const r of publicReplies)body.append(el('article',{class:'review-card'},p(r.body.slice(0,160)),button('Withdraw reply',()=>action('replies','id',r.id,'withdrawn'))));
    body.append(button('Export accepted amendments',()=>{const text=acceptedRevisionNotes(state.threads,slug,version);const url=URL.createObjectURL(new Blob([text],{type:'text/markdown'}));const a=el('a',{href:url,download:slug+'-'+version+'-accepted-amendments.md'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
  }
  try{
    const r=await fetch(base+'review-blocks.json',{cache:'no-cache'});if(!r.ok)throw Error('Passages unavailable');const data=await r.json();if(data.slug!==slug||data.version!==version)throw Error('Version mismatch');
    state.blocks=new Map(data.blocks.map(b=>[b.block_id,b]));
    installSectionButtons();
    const cr=await fetch('/publications/review-config.json',{cache:'no-store'});if(cr.ok)state.config=await cr.json();
    if(state.config.enabled&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(state.config.url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(state.config.key)){
      try{state.session=JSON.parse(sessionStorage.getItem(currentKey));}catch{}
      await authenticate();
      const versions=await list('versions',{select:'slug,version,discussion_open',slug:'eq.'+slug,version:'eq.'+version,limit:'1'});
      state.available=versions[0]?.discussion_open===true;
      if(state.available){await load();root.dataset.reviewEnabled='true';}
    }
  }catch{state.available=false;state.user=null;state.editor=false;}
  syncSelection();
  const deep=new URLSearchParams(location.search).get('thread');
  if(deep&&state.available){state.active=deep;open('thread');}
}
