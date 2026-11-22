import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const fixture=JSON.parse(fs.readFileSync(new URL('fixtures/qr.json',import.meta.url),'utf8'));
let source,revoked=0,frames=[];
class ImageMock {
  set src(v){if(v){this.naturalWidth=source.w;this.naturalHeight=source.h;queueMicrotask(()=>this.onload())}}
}
function canvas(){
  const c={width:0,height:0},ctx={fillRect(){},drawImage(img,...args){this.args=args;frames.push([c.width,c.height])},getImageData(){
    const [sx,sy,sw,sh]=this.args,data=new Uint8ClampedArray(c.width*c.height*4),n=fixture.matrix.length;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const px=sx+(x+.5)*sw/c.width,py=sy+(y+.5)*sh/c.height;
      let qx=Math.floor((px-source.x)/source.scale),qy=Math.floor((py-source.y)/source.scale);
      if(source.rotated)[qx,qy]=[qy,n-1-qx];
      const inside=qx>=0&&qy>=0&&qx<n&&qy<n;
      const v=inside?(fixture.matrix[qy][qx]?0:255):225,i=(y*c.width+x)*4;
      data[i]=data[i+1]=data[i+2]=source.inverted?255-v:v;data[i+3]=255;
    }
    return {data,width:c.width,height:c.height};
  }};
  c.getContext=()=>ctx;return c;
}
const context={console,Image:ImageMock,document:{createElement:canvas},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){revoked++}},Uint8ClampedArray,Uint8Array,Int32Array,Array,Math,JSON,Promise,setTimeout,queueMicrotask};context.window=context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL('../public/jsQR.js',import.meta.url),'utf8'),context);
vm.runInContext(fs.readFileSync(new URL('../public/qr-reader.js',import.meta.url),'utf8'),context);
const reader=context.HolocarnetQR;
assert.equal(reader.payload('https://example.test/'),null);
assert.equal(reader.payload('{"jeton":{},"login":"x","url":"https://example.test"}'),null);
assert.equal(reader.payload(fixture.payload).login,'test-student');
const attempts=[
  {w:720,h:1600,x:230,y:730,scale:4},
  {w:1800,h:4000,x:830,y:1900,scale:3},
  {w:720,h:1600,x:200,y:550,scale:4,rotated:true,inverted:true}
];
for(const item of attempts){source=item;frames=[];let progress=0;const result=await reader.decode({size:1000},async()=>{},()=>progress++);assert.equal(JSON.stringify(result),fixture.payload);assert.ok(progress>0);assert.ok(frames.every(([w,h])=>w<=1600&&h<=1600));}
assert.equal(revoked,attempts.length);
source={w:720,h:1600,x:-1000,y:-1000,scale:1};
await assert.rejects(reader.decode({size:1000},async()=>{}),/recadre/);
assert.equal(revoked,attempts.length+1);
// An off-centre QR in a large desktop screenshot retains its original pixels on tap.
source={w:5000,h:3000,x:4380,y:2250,scale:2};
frames=[];
const target={x:(source.x+fixture.matrix.length)/source.w,y:(source.y+fixture.matrix.length)/source.h};
const focused=await reader.decode({size:2048},async()=>{},null,target);
assert.equal(JSON.stringify(focused),fixture.payload);
assert.ok(frames.every(([w,h])=>w<=800&&h<=800));
await assert.rejects(reader.decode({size:2048},async()=>{},null,target,()=>false),/annulée/);
await assert.rejects(reader.decode({size:30*1024*1024},async()=>{}),/volumineuse/);
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
assert.match(html,/Chrome sur Android/);assert.match(html,/qr=null;ready\(\)/);assert.match(html,/reading!==qrRead/);
console.log('✓ Real QR decoder: tall screenshot, small QR, rotation, inverted colors, bounded canvas, invalid image guidance and stale-selection guards');
