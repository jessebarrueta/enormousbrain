import {makeScore} from './study.mjs';
const $=id=>document.getElementById(id), speed=$('speed'), ending=$('ending'), engine=$('engine'), audio=$('audio'), button=$('render');
let wavUrl=null,busy=false,physical=null,renderer=null,dirty=true;
function selected(){return makeScore(Number(speed.value)/100,Number(ending.value),engine.value);}
function update(){
  const s=Number(speed.value),p=Number(ending.value);
  $('speed-value').textContent=s+'%';$('pitch-value').textContent=(p>0?'+':'')+p+' st';
  $('last-word').style.flex=String(2/(s/100));const y=55-p*17;
  $('pitch-path').setAttribute('d','M24 55 L242 55 L336 '+y);$('pitch-end').setAttribute('cy',String(y));
}
function changed(){update();dirty=true;audio.pause();audio.hidden=true;if(wavUrl){URL.revokeObjectURL(wavUrl);wavUrl=null;audio.removeAttribute('src');audio.load();}$('status').textContent='Controls changed. Render to hear this version.';}
[speed,ending,engine].forEach(el=>el.addEventListener('input',changed));
$('reset').addEventListener('click',()=>{speed.value=100;ending.value=0;engine.value='physical';changed();});
$('download').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(selected(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='organism-prosody-score.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
async function getPhysical(){
  if(!physical)physical=(async()=>{
    const [{createPlanner},response]=await Promise.all([import('/organism/chimera-abi.mjs'),fetch('/organism/chimera/chimera.wasm')]);
    if(!response.ok)throw Error('Physical engine assets are unavailable.');
    const module=await WebAssembly.compile(await response.arrayBuffer()),planner=createPlanner(module);
    try{const dict=await fetch('/organism/chimera/cmudict.txt');if(dict.ok)planner.loadDictionary(await dict.text());}catch{}
    return {module,planner};
  })().catch(e=>{physical=null;throw e;});
  return physical;
}
button.addEventListener('click',async()=>{
  if(busy)return;busy=true;button.disabled=true;[speed,ending,engine,$('reset')].forEach(el=>el.disabled=true);audio.pause();audio.hidden=true;
  try{
    const score=selected();$('status').textContent='Loading the Organism synthesis engine…';
    renderer??=await import('/organism/arrangement-export.mjs');
    const options=score.voice.engine==='physical'?await getPhysical():{};
    const end=Math.max(...score.notes.map(n=>n.end),...score.lyrics.map(w=>w.end));
    $('status').textContent='Rendering the phrase…';
    const result=await renderer.renderArrangement({tracks:[{name:score.name,voice:score.voice,notes:score.notes,lyrics:score.lyrics,volume:1}],bpm:score.bpm,base:0,end,engine:score.voice.engine,masterGain:.85},{...options,sampleRate:48000,maxSeconds:10,yieldControl:()=>new Promise(resolve=>setTimeout(resolve,0))});
    if(wavUrl)URL.revokeObjectURL(wavUrl);wavUrl=URL.createObjectURL(new Blob([result.wav],{type:'audio/wav'}));audio.src=wavUrl;audio.hidden=false;dirty=false;
    $('status').textContent='Ready · '+result.seconds.toFixed(2)+' s · Press Play to listen.';
    // Playback remains an explicit user action so mobile autoplay restrictions do not interfere.
  }catch(e){$('status').textContent='Could not render this version. Try the reference engine, or download the score and open it in Organism.';console.warn('Prosody listening lab:',e);}
  finally{busy=false;button.disabled=false;[speed,ending,engine,$('reset')].forEach(el=>el.disabled=false);}
});
window.addEventListener('pagehide',()=>{if(wavUrl)URL.revokeObjectURL(wavUrl);});update();
