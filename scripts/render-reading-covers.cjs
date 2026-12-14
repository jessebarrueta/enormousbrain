// Optional authoring tool. The site serves the checked-in PNGs without a runtime renderer.
const { createCanvas, loadImage, Path2D, GlobalFonts } = require('@napi-rs/canvas');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..');
const ink = '#24322d', paper = '#f8f5ec', white = '#fffdf5', orange = '#f15d36';
const gold = '#f9be4e', mint = '#95cfb8', teal = '#298276';
const canvas = createCanvas(1200, 630);
const c = canvas.getContext('2d');
c.lineJoin = c.lineCap = 'round';

function draw(shape, fill, weight = 6, stroke = ink) {
  if (fill) { c.fillStyle = fill; c.fill(shape); }
  if (weight) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(shape); }
}
function box(x, y, w, h, radius, fill, weight, stroke) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, radius);
  draw(p, fill, weight, stroke);
}
function circle(x, y, r, fill, weight = 0) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 2 * Math.PI);
  draw(p, fill, weight);
}
const path = (d, fill, weight, stroke) => draw(new Path2D(d), fill, weight, stroke);
const line = (d, w = 6, color) => path(d, null, w, color);
function at(x, y, degrees, paint) {
  c.save(); c.translate(x, y); c.rotate(degrees * Math.PI / 180); paint(); c.restore();
}
function font(px, tracking = 0) {
  c.font = '700 ' + px + 'px "DM Sans"';
  c.letterSpacing = tracking + 'px';
}
function text(value, x, y, color = ink) {
  c.fillStyle = color; c.fillText(value, x, y);
}
function spark(x, y, size, color = gold) {
  at(x, y, 0, () => {
    c.scale(size / 32, size / 32);
    path('M0 -32 Q4 -4 30 0 Q4 4 0 32 Q-4 4 -30 0 Q-4 -4 0 -32 Z', color, 4);
  });
}
function books() {
  function book(x, y, tilt, w, color, ribbon) {
    at(x, y, tilt, () => {
      path('M-155 -34 L-102 -84 H'+(w-101)+' L'+(w-155)+' -34 V36 L'+(w-101)+' -14 V-84 L'+(w-155)+' -34 Z', color);
      path('M'+(w-153)+' -24 l54 -49 v47 l-54 52 Z', white, 5);
      box(-164,-34,w+10,71,17,color);
      line('M-134 -33 V36 M-118 -33 V36',4);
      box(-88,-12,w-179,26,5,white,4);
      circle(w-184,1,8,ink);
      if (ribbon) path('M75 -11 H108 V62 L91 48 L75 62 Z',ribbon,4);
    });
  }
  book(-30,126,0,335,teal);
  book(-11,50,0,306,gold,orange);
  book(-42,-28,-7,324,orange);
  at(-42,-28,-7,()=>{path('M-94 -71 H94 L66 -46 H-122 Z',white,4);});
  spark(-127,-157,30);spark(129,-156,21,mint);
}
function cursor(x,y) {
  at(x,y,-9,()=>{
    path('M9 13 L115 100 L68 104 L90 156 L52 171 L30 115 L-1 145 Z',ink,0);
    path('M0 0 L106 87 L59 91 L81 143 L43 158 L21 102 L-10 132 Z',white,8);
  });
}
function ux() {
  at(-9,-14,12,()=>box(-131,-132,316,243,21,mint));
  at(-3,-9,3,()=>box(-150,-124,312,250,21,gold));
  at(-20,3,-8,()=>{
    box(-163,-118,317,252,20,ink);
    box(-163,-128,317,252,20,white);
    line('M-161 -79 H152',5);
    [orange,gold,mint].forEach((color,i)=>circle(-134+i*26,-104,7,color,3));
    box(-134,-51,100,81,10,mint,5);
    circle(-105,-27,10,gold,4);
    path('M-131 18 L-96 -10 L-75 6 L-57 -11 L-36 9 L-36 21 Q-36 29 -45 29 H-125 Q-133 29 -131 18 Z',teal,4);
    line('M-7 -37 H114 M-7 -11 H82 M-7 15 H99',8);
    box(-133,54,251,47,24,orange,5);
    line('M-58 78 H14',5,white);
  });
  cursor(27,64);
  line('M-183 -129 l-22 -11 M-157 -161 l-14 -22 M-125 -170 l2 -30',8,orange);
}
function outgrow() {
  line('M0 -31 C-11 -77 21 -112 52 -126',10);
  path('M8 -86 C6 -146 53 -188 132 -183 C128 -105 73 -70 8 -86 Z',mint);
  path('M-4 -63 C-49 -51 -112 -76 -122 -143 C-55 -151 -4 -120 -4 -63 Z',teal);
  line('M-5 -62 L-69 -108 M8 -86 L74 -145',5);
  box(-49,-44,98,47,12,orange);
  box(-166,11,332,173,55,ink);
  box(-166,-7,332,175,55,white);
  box(-135,24,270,114,38,ink);
  for(const x of [-51,51]) box(x-14,48,28,55,13,white,0);
  spark(-159,-67,24); spark(139,-48,29);
}
function letters() {
  function sheet(x,y,angle,color,letter) {
    at(x,y,angle,()=>{
      c.scale(.89,.89);
      box(-90,-122,180,244,16,ink);
      box(-90,-130,180,244,16,color);
      for (const h of [-77,-2,71]) line('M-89 '+h+' h178',3,'#24322d38');
      letter();
    });
  }
  sheet(-106,-87,-12,mint,()=>{font(161);text('A',-55,70);});
  sheet(100,-78,12,gold,()=>line('M-52 71 L-12 -77 H8 L62 71 M-36 25 H41',13));
  sheet(-3,106,-5,white,()=>{
    line('M-60 76 C-40 31 -12 -51 8 -76 C25 -96 28 35 55 73 M-58 30 Q-21 12 59 9',15,orange);
    circle(-60,76,9,ink);circle(55,73,9,ink);
  });
  spark(147,120,24); spark(-151,78,16,mint);
}
function prosody() {
  const heights=[22,50,94,139,195,226,193,118,81,57,94,160,194,172,120,74,42,18];
  heights.forEach((h,i)=>{
    const x=(i-8.5)*22;
    const y=17-58*Math.sin((i-1)*.45);
    box(x-7,y-h/2,14,h,7,i<6?teal:i<11?gold:orange,0);
  });
  line('M-192 -74 Q-147 -188 -69 -188 C6 -188 57 -63 101 -63 Q154 -63 191 -144',8);
  for(const [x,y] of [[-192,-74],[-69,-188],[101,-63],[191,-144]])circle(x,y,10,white,5);
  line('M-190 193 H-123 M-100 193 H16 M38 193 H187',9);
}
function listening() {
  path('M-170 58 V-17 C-170 -236 170 -236 170 -17 V58 H138 V-14 C138 -191 -138 -191 -138 -14 V58 Z',gold,7);
  for(const side of [-1,1]) at(0,0,0,()=>{
    c.scale(side,1);
    box(130,20,74,117,29,orange);
    box(104,0,48,157,21,ink);
    line('M181 53 V103',5,white);
  });
  [32,78,145,94,44,86,36].forEach((h,i)=>box((i-3)*24-7,43-h/2,14,h,7,i<3?teal:orange,0));
}
function folder() {
  path('M-181 105 V-120 Q-181 -144 -160 -144 H-58 L-19 -107 H151 Q178 -107 178 -78 V121 Z',gold);
  at(-14,-11,-12,()=>box(-133,-111,268,206,11,mint));
  at(18,-35,8,()=>{
    box(-134,-112,248,208,11,white);
    line('M-98 -76 H-28 M-98 -50 H72',8);
    circle(74,-79,15,orange);
  });
  path('M-177 -47 H178 Q204 -47 197 -21 L170 129 Q165 150 144 150 H-143 Q-164 150 -168 128 L-197 -19 Q-203 -47 -177 -47Z',orange);
  circle(0,51,65,white,5);
  line('M0 14 V82 M-29 54 L0 83 L29 54',11);
  spark(177,-148,31);
}
function eight() {
  at(-4,-9,-9,()=>{
    box(-185,-111,370,259,16,ink);
    box(-185,-121,370,259,16,white);
    for(let i=0;i<8;i++){
      const x=-166+i%4*86, y=i<4?-100:15;
      box(x,y,73,100,7,[mint,white,gold,white,white,mint,orange,gold][i],4);
      if(i===6) line('M'+(x+15)+' '+(y+50)+' l15 16 l28 -35',8,white);
      else at(x,y,0,()=>{
        if(i%3===0)circle(36,29,14,white,4);
        else box(13,16,47,i%3===1?28:44,4,white,4);
        line('M14 73 H58 M14 85 H43',4);
        if(i%3!==2)line('M14 58 H51',4);
      });
    }
  });
  line('M-106 -154 l-19 -23 M-72 -169 l-1 -25 M-39 -169 l12 -26',7,orange);
}
function typing() {
  at(0,0,-6,()=>{
    box(-187,-129,373,277,18,ink);
    box(-187,-139,373,277,18,white);
    for(let i=1;i<6;i++)line('M-183 '+(-135+i*45)+' h364',3,'#c6c8b8');
    for(let i=-3;i<=3;i++)line('M'+(i*46)+' -135 v269',3,'#c6c8b8');
    box(-155,-27,86,34,8,gold,4);box(-65,-72,92,34,8,mint,4);
    box(32,-117,118,34,8,orange,4);
    box(-155,34,218,72,12,ink);
    font(38,-1); text('calling?',-131,83,white);
    line('M15 47 V92 M7 47 H23 M7 92 H23',4,orange);
  });
}

const covers = {
  'publications': [['Publications'], books],
  'why-i-taught-my-ai-some-ux': [['Why I Taught', 'My AI Some UX'], ux],
  'human-development-centered-ai-design-principles': [['Designing AI','That Children','Can Outgrow'], outgrow],
  'semantic-accents': [['Semantic','Accents'], letters],
  'artificial-prosody': [['Artificial','Prosody'], prosody],
  'listening-lab': [['Listening Lab'], listening],
  'resources': [['Resources'], folder],
  'ux-funnel-crazy-8s': [['UX Funnel','& Crazy 8s'], eight],
  'organism-typing-concepts': [['Eight typing','concepts'], typing]
};

function render(logo, lines, illustration) {
  c.fillStyle = paper;
  c.fillRect(0,0,1200,630);
  c.drawImage(logo,69,58,76,76);
  font(41,-2); text('enormous brain',160,109);
  let size = lines.length === 3 ? 88 : 108;
  const last=lines.length-1;
  do {
    font(size, -size*.04);
    if(lines.every((s,i)=>c.measureText(s+(i===last?'.':'')).width<=616)) break;
    size--;
  } while(size>44);
  lines.forEach((s,i)=>{
    const y = 316 + size*(.335 + (i-last/2)*1.025);
    text(s,68,y);
    if(i===last) text('.',70+c.measureText(s).width,y,orange);
  });
  box(72,527,50,8,4,orange,0);
  font(35,-1); text('Jesse Barrueta',142,543);
  at(937,315,0,()=>{
    for(let x=-210;x<=210;x+=30)for(let y=-240;y<=240;y+=30)circle(x,y,2,'#d9d8c9');
    illustration();
  });
}

async function main(){
  if(!GlobalFonts.has('DM Sans')) throw Error('Install DM Sans Bold before rendering the covers.');
  const logo=await loadImage(readFileSync(join(root,'icon.svg')));
  const [, , selected, version = '20261214'] = process.argv;
  if (selected && !Object.hasOwn(covers, selected)) throw Error('Unknown cover: ' + selected);
  if (!/^\d{8}$/.test(version)) throw Error('Use YYYYMMDD as the version.');
  for(const [key, [lines, art]] of Object.entries(covers)){
    if (selected && key !== selected) continue;
    render(logo,lines,art);
    writeFileSync(join(root,'img/social',key+'-'+version+'.png'),canvas.toBuffer('image/png'));
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
