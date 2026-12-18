// Shortwave • four imaginary broadcasts and a continuous tuner bed
// Run "node Sound/render.mjs" to regenerate the five seamless PCM layers.
// Optional argument: path to write a 20-second sample of the default mix.
// Pure Node.js, no input recordings or dependencies. Levels here are linear.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const folder = fileURLToPath(new URL('../Resources/audio/', import.meta.url))
mkdirSync(folder, {recursive:true})
const sr = 24000, tau = Math.PI * 2
const sin = Math.sin, cos = Math.cos, exp = Math.exp, sqrt = Math.sqrt
let state = 0x4e49543a
function random() {
  state ^= state << 13; state ^= state >>> 17; state ^= state << 5
  return (state >>> 0) / 4294967296
}
const range = (a,b) => a + (b-a)*random()
const white = () => (random()+random()+random()-1.5)*2
const array = n => new Float32Array(n)
const stereo = n => [array(n),array(n)]
const samples = seconds => Math.round(seconds * sr)
const toDB = x => (20*Math.log10(x)).toFixed(1)

function wav(path, audio) {
  let n = audio[0].length, data = Buffer.alloc(44 + n*4)
  data.write('RIFF',0); data.writeUInt32LE(n*4+36,4); data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16); data.writeUInt16LE(1,20); data.writeUInt16LE(2,22)
  data.writeUInt32LE(sr,24); data.writeUInt32LE(sr*4,28)
  data.writeUInt16LE(4,32); data.writeUInt16LE(16,34)
  data.write('data',36); data.writeUInt32LE(n*4,40)
  for (let ch=0;ch<2;ch++) for (let i=0;i<n;i++) {
    let v = Math.round(audio[ch][i]*32768)
    if (Math.abs(v)>=32767 || !Number.isFinite(v)) throw Error(path+': invalid sample')
    data.writeInt16LE(v,44+4*i+2*ch)
    audio[ch][i]=v/32768
  }
  writeFileSync(path,data)
}

// Constant-peak bandpass, warmed up on the tail before filtering a loop.
function band(x,hz,q,wrap=false) {
  const w = tau*hz/sr, a = sin(w)/(2*q)
  const p = a/(1+a), k1 = 2*cos(w)/(1+a), k2 = (a-1)/(a+1)
  let x1=0,x2=0,y1=0,y2=0
  for(let i=wrap?-Math.min(x.length,samples(.65)):0;i<x.length;i++) {
    let j=i<0?i+x.length:i, v=x[j], y=p*(v-x2)+k1*y1+k2*y2
    x2=x1; x1=v; y2=y1; y1=y
    if(i>=0) x[j]=y
  }
}
function scale(x,target) {
  let sum=0
  for(let i=0;i<x.length;i++) sum+=x[i]*x[i]
  let gain=target/sqrt(sum/x.length)
  for(let i=0;i<x.length;i++) x[i]*=gain
}

const hz = n=>440*2**((n-69)/12)
const clamp=x=>Math.max(0,Math.min(1,x))
// Write modulo the programme length, including the decay of the final note.
function add(a,at,duration,pan,make) {
 const n=a[0].length, m=samples(duration), start=samples(at)+n
 for(let j=0;j<m;j++){
  let i=(start+j)%n, value=make(j/sr,j/m)*clamp((m-j)/840)*clamp(j/80)
  a[0][i]+=value*(1-pan*.45);a[1][i]+=value*(1+pan*.45)
 }
}
function noise(a,f,q,gain,pulses){
 const n=a[0].length
 for(let ch=0;ch<2;ch++){
   let v=array(n)
   for(let i=0;i<n;i++)v[i]=white()
   band(v,f,q,true);scale(v,gain)
   for(let i=0;i<n;i++)a[ch][i]+=v[i]*(.65+.25*sin(tau*pulses*i/n)+.11*sin(tau*(pulses*2+1)*i/n))
 }
}
function note(a,at,dur,midi,vol,type,pan){
 const f=hz(midi),phase=range(0,6.2)
 add(a,at,dur,pan,(t,k)=>{
  let p=t*tau*f+.077*sin(22*t+phase)+.23*sin(2*t)
  if(type===0)return vol*clamp(t/.018)*exp(-k*4)*(sin(p+1.1*exp(-t*9)*sin(2*p))+.16*sin(p*2.001)+.055*sin(p*4.02))
  if(type===1)return vol*clamp(t/.032)*exp(-k*3.7)*(sin(p)+.31*sin(2*p)+.14*sin(3*p))
  if(type===2)return vol*clamp(t/.009)*exp(-k*4.6)*(sin(p)+.29*sin(2.008*p)+exp(-t*11)*.23*sin(4.13*p))
  return vol*sin(Math.PI*k)**2*(sin(p)+.31*sin(p*1.003)+.11*sin(2*p)+.052*sin(3*p))
 })
}
function echo(a,beat){
 for(const [beats,gain] of [[.366,.137],[.75,.105],[1.5,.06],[2.25,.043]]){
   const n=a[0].length,l=samples(beat*beats)
   for(let ch=0;ch<2;ch++){
     let x=a[ch].slice()
     for(let i=0;i<n;i++)a[1-ch][(i+l)%n]+=x[i]*gain
   }
 }
}
function print(name,a,level){
 for(const ch of a){
   scale(ch,level)
   for(let j=0;j<ch.length;j++)ch[j]=.29*Math.tanh(ch[j]/.29)
 }
 wav(folder+name+'.wav',a)
 console.log(name,a[0].length/sr, 'seconds')
}
// Kestrel, 6 MHz. A polar beacon repeats its call sign in drifting bands of wind.
const arctic=stereo(samples(47))
noise(arctic,194,.95,.052,3);noise(arctic,562,3.5,.013,5);noise(arctic,1340,.6,.01,7)
for(let i=0;i<9;i++)note(arctic,i*5.2,11,[38,45,50,52,45,55,54,50,45][i],.029,3,.42*sin(i))
for(let k=0;k<2;k++){
 let cursor=1.8+23*k
 for(const word of ['-.-','.','...','-','.-.','.','.-..']){
  for(const pulse of word){
   const n=pulse==='.'?.138:.416
   add(arctic,cursor,n,.25,(t,x)=>.042*sin(t*tau*(508-k*48)+.12*sin(t*18))*clamp(t/.028))
   cursor+=n+.127
  }
  cursor+=.307
 }
}
echo(arctic,.85);print('program1',arctic,.038)
// Lumen, 8.60 MHz. A piano trio in a late-night room, with swung brushed drums.
const beat=60/72,bar=beat*4,club=stereo(samples(16*bar))
noise(club,1020,.6,.004,5)
const changes=[[38,53,57,60,64],[43,53,57,59,64],[36,52,55,59,62],[45,52,55,60,64],[41,52,57,60,67],[40,50,55,59,62],[38,53,57,60,64],[43,53,57,60,64]]
for(let m=0;m<16;m++){
  const [bass,...chord]=changes[m%8], at=m*bar
  for(let j=0;j<4;j++){
   note(club,at+.014*j,bar*1.46,chord[j],.052,0,(j-1.5)*.33)
   if(m%3!==1)note(club,at+2.6*beat+.015*j,bar*.54,chord[j],.022,0,.22)
  }
  note(club,at,beat*2.1,bass,.105,1,0)
  note(club,at+2*beat,beat*1.6,bass+7,.068,1,-.12)
  const melody=[[0,1,2],[3,2],[2,1,3],[1],[3,2],[1,2,1],[2,0],[]][m%8]
  melody.forEach((j,i)=>note(club,at+beat*([.61,1.99,3.59][i]+(m>7?.13:0)),beat*2.2,chord[j]+(m%3===0?0:12),.041/(1+i*.24),0,.25))
  for(let j=0;j<4;j++){
   if(j===0 || j===2)add(club,at+j*beat,.32,0,t=>.062*sin(t*tau*63+3*sin(14*t))*exp(-t*18))
   if(j%2)add(club,at+j*beat,.25,-.31,t=>white()*.021*exp(-t*16))
   add(club,at+beat*(j+.595),.145,.49,t=>white()*.011*exp(-t*28))
  }
}
echo(club,beat);print('program2',club,.058)
// Bruma, 11.30 MHz. Three-beat wooden keys and bass over a tidal wash.
const pulse=.706, bay=stereo(samples(72*pulse))
noise(bay,422,1.3,.014,6);noise(bay,1930,1.2,.008,9)
for(let i=0;i<24;i++){
 let b=[45,43,41,40,38,40][i%6],chord=[[0,7,12,15,19],[0,7,12,16,19],[0,7,12,16,19],[0,7,12,15,19],[0,7,12,15,19],[0,7,12,15,19]][i%6]
 note(bay,i*3*pulse,2.9*pulse,b,.068,1,-.1)
 ;[1,2,3,i%4,4].forEach((d,j)=>{
  if((i+j)%5!==0)note(bay,(i*3+[0,.5,1,2,2.5][j])*pulse,2.36,b+chord[d]+(i%2?12:0),j%2===0?.041:.027,2,sin(j)*.58)
 })
}
echo(bay,pulse);print('program3',bay,.045)
// Orison, 14 MHz. Long, moving vowel-like fifths and distant bells.
const choir=stereo(samples(56))
noise(choir,680,1.5,.004,3)
for(let i=0;i<8;i++){
  const c=[[39,46,51,58,65],[43,50,55,58,62],[36,43,51,55,62],[41,48,55,60,63]][i%4]
  c.forEach((n,j)=>note(choir,i*7+j*.36,14,n,.034,3,cos(j*7+i)*.72))
  note(choir,i*7+2.8,4.8,c[3]+12,.014,2,.5*sin(i))
}
echo(choir,1.2);print('program4',choir,.044)
const air=stereo(samples(30))
noise(air,1720,.71,.038,5);noise(air,426,.8,.025,3)
for(let i=0;i<840;i++)add(air,range(0,30),range(.009,.037),range(-1,1),t=>.052*white()*exp(-t*140))
print('static',air,.052)
if(process.argv[2]){
 const out=stereo(samples(20)),n=out[0].length
 for(let c=0;c<2;c++)for(let j=0;j<n;j++){
   let f=clamp(Math.min(j/samples(1.35),(n-j)/samples(.75)))
   out[c][j]=(club[c][j]*.52+air[c][j]*.21*.24)*f*f*(3-2*f)
 }
 wav(process.argv[2],out)
}

