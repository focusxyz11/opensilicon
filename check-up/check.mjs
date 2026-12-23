import { createRequire } from 'module';import fs from 'fs';
import { ADDRESSES, MADE, QUESTIONS } from '/home/claude/opensilicon/lab/atlas.js';
const { chromium } = createRequire('/opt/npm-tools/')('playwright');
const O='/home/claude/work/chk/';const sizes=process.argv[2].split(',').map(s=>s.split('x').map(Number));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const look=()=>{const seen=e=>{let o=1;for(let p=e;p&&p.nodeType===1;p=p.parentElement){const c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden')return 0;o*=+c.opacity}return o};
 const t=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,s=n.textContent.trim();if(!s)continue;const e=n.parentElement;if(/SCRIPT|STYLE/.test(e.tagName))continue;const o=seen(e);if(o<.3)continue;const g=document.createRange();g.selectNodeContents(n);const c=getComputedStyle(e);
  let solid=false;for(let p=e;p&&p!==document.body;p=p.parentElement){const bg=getComputedStyle(p).backgroundColor;const m=bg.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.6)&&!/rgba\(0, 0, 0, 0\)/.test(bg)){solid=true;break}}
  for(const r of g.getClientRects())if(r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight)t.push({s:s.slice(0,50),x:r.x,y:r.y,w:r.width,h:r.height,f:parseFloat(c.fontSize),c:c.color,o,solid,words:s.split(/\s+/).length,k:e.className||e.tagName})}
 return{t,over:document.documentElement.scrollWidth-innerWidth}};
const errs=[];
for(const [W,H] of sizes){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8444/opensilicon/?batch=1');await p.waitForFunction(()=>window.__lab?.ready,null,{timeout:120000});
 for(const a of [...ADDRESSES,...MADE]){await p.evaluate(x=>window.__lab.be(x),a.address);const f=await p.evaluate(()=>window.__lab.frames);await p.waitForFunction(k=>window.__lab.frames>=k,f+10,{timeout:120000});
  const n=W+'_'+a.address.replace(/[\/~+]/g,'-');const r=await p.evaluate(look);await p.screenshot({path:O+n+'.png'});fs.writeFileSync(O+n+'.json',JSON.stringify({a:a.address,W,H,...r}));console.log(n)}
 await p.close();
 const q=await b.newPage({viewport:{width:W,height:H}});q.on('pageerror',e=>errs.push(e.message));
 for(const id of (Array.isArray(QUESTIONS)?QUESTIONS.map(x=>x.id):Object.keys(QUESTIONS))){await q.goto('about:blank');await q.goto('http://localhost:8444/opensilicon/?batch=1#ask-'+id);await q.waitForFunction(i=>window.__lab?.ready&&document.querySelector('.ask-reads b')&&window.__lab.question.now()===i&&!document.querySelector('.ask-inside.away'),id,{timeout:120000});await q.waitForTimeout(1500);const n=W+'_ask-'+id;const r=await q.evaluate(look);await q.screenshot({path:O+n+'.png'});fs.writeFileSync(O+n+'.json',JSON.stringify({a:'ask-'+id,W,H,...r}));console.log(n)}
 await q.close()}
console.log('ERRORS',JSON.stringify(errs));console.log('DONE');await b.close();
