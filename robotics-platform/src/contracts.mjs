// Stage 01: pure validation and sampling. No hardware I/O.
const VERSION = "0.1.0";
const UNITS = {"position":"rad","velocity":"rad/s","expression":"unitless"};
function check(ok,message){if(!ok)throw new Error(message)}

function obj(x){return x!==null&&typeof x==="object"&&!Array.isArray(x)}

function id(x){return typeof x==="string"&&/^[a-z][a-z0-9_-]*$/.test(x)}

function finite(x){return typeof x==="number"&&Number.isFinite(x)}

function validateRobot(robot){
  check(obj(robot)&&robot.version===VERSION,"Unsupported robot version");
  check(id(robot.id),"Invalid robot ID");
  check(["illustrative","uncalibrated","calibrated"].includes(robot.calibration),"Invalid calibration status");
  check(Array.isArray(robot.channels)&&robot.channels.length>0,"Missing channels");
  const seen=new Set();
  for(const c of robot.channels){
    check(obj(c)&&id(c.id)&&!seen.has(c.id),"Invalid or duplicate channel ID");
    seen.add(c.id);
    check(Object.hasOwn(UNITS,c.kind)&&c.unit===UNITS[c.kind],"Invalid channel kind or unit");
    check(finite(c.min)&&finite(c.max)&&c.min<c.max,"Invalid bounds");
    check(c.kind!=="expression"||(c.min>=0&&c.max<=1),"Expression bounds must lie in [0,1]");
  }
  return robot;
}

function validateClip(robot,clip){
  validateRobot(robot);
  check(obj(clip)&&clip.version===VERSION,"Unsupported clip version");
  check(id(clip.id)&&clip.robotId===robot.id,"Invalid clip ID or robot mismatch");
  check(finite(clip.duration)&&clip.duration>0,"Invalid duration");
  check(Array.isArray(clip.tracks)&&clip.tracks.length>0,"Missing tracks");
  const seen=new Set(), channels=new Map(robot.channels.map(c=>[c.id,c]));
  for(const t of clip.tracks){
    check(obj(t)&&channels.has(t.channel)&&!seen.has(t.channel),"Unknown or duplicate track");
    seen.add(t.channel);
    const c=channels.get(t.channel);
    check(Array.isArray(t.keys)&&t.keys.length>=2,"At least two keyframes required");
    let prev=-1;
    for(const k of t.keys){
      check(Array.isArray(k)&&k.length===2,"Keyframe must be [seconds,value]");
      const [s,v]=k;
      check(finite(s)&&s>=0&&s<=clip.duration&&s>prev,"Invalid or unordered keyframe time");
      check(finite(v)&&v>=c.min&&v<=c.max,"Keyframe outside channel bounds");
      prev=s;
    }
    check(t.keys[0][0]===0&&prev===clip.duration,"Track must span entire clip");
  }
  return clip;
}

function sampleClip(robot,clip,time){
  validateClip(robot,clip);
  check(finite(time),"Invalid sample time");
  const s=Math.min(clip.duration,Math.max(0,time));
  const result=Object.create(null);
  for(const t of clip.tracks){
    const keys=t.keys;
    let i=1;
    while(i<keys.length-1&&keys[i][0]<s)i++;
    const [a,x]=keys[i-1],[b,y]=keys[i];
    const c=robot.channels.find(ch=>ch.id===t.channel);
    const u=(s-a)/(b-a);
    result[t.channel]=Math.min(c.max,Math.max(c.min,(1-u)*x+u*y));
  }
  return result;
}

function assertHardwareExecutionAllowed(){
  throw new Error("Hardware execution disabled: Stage 01 has no runtime adapter");
}
export {VERSION,validateRobot,validateClip,sampleClip,assertHardwareExecutionAllowed};
