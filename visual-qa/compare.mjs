import { chromium } from 'playwright';
import sharp from 'sharp';
import pixelmatch from 'pixelmatch';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ref=path.join(root,'reference/dashboard.png');
const out=path.join(root,'visual-qa/results',process.env.ITERATION || 'latest');
await mkdir(out,{recursive:true});
const {width,height}=await sharp(ref).metadata();
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1, reducedMotion:'reduce',colorScheme:'dark'});
 await page.goto(process.env.VISUAL_URL || 'http://127.0.0.1:5173/visual-reference',{waitUntil:'domcontentloaded'});
 await page.locator('[data-visual-ready="true"]').waitFor({timeout:30000});
 await page.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
 await page.mouse.move(width-1,height-1);
 const actual=await page.screenshot({path:path.join(out,'actual.png'),animations:'disabled'});
 const rgba=async input=>sharp(input).ensureAlpha().raw().toBuffer();
 const a=await rgba(ref),b=await rgba(actual),diff=Buffer.alloc(a.length);
 const ratio=pixelmatch(a,b,diff,width,height,{threshold:.15,includeAA:false})/(width*height);
 await sharp(diff,{raw:{width,height,channels:4}}).png().toFile(path.join(out,'diff.png'));
 const regions={header:[0,0,1648,70],navigation:[0,70,300,570],kpis:[323,158,1310,128],charts:[323,303,1310,254],positions:[323,575,824,298],activity:[1163,575,469,298]};
 const results={global:ratio,regions:{}};
 for(const [name,[x,y,w,h]] of Object.entries(regions)){
 const rect={left:Math.round(x*width/1648),top:Math.round(y*height/928),width:Math.round(w*width/1648),height:Math.round(h*height/928)};
 const crop=async input=>sharp(input).extract(rect).ensureAlpha().raw().toBuffer();
 const aa=await crop(ref),bb=await crop(actual),dd=Buffer.alloc(aa.length);
 results.regions[name]=pixelmatch(aa,bb,dd,rect.width,rect.height,{threshold:.15,includeAA:false})/(rect.width*rect.height);
 await sharp(dd,{raw:{width:rect.width,height:rect.height,channels:4}}).png().toFile(path.join(out,`${name}-diff.png`));
 }
 results.pass=ratio<=.10 && Object.values(results.regions).every(v=>v<=.15);
 await writeFile(path.join(out,'report.json'),JSON.stringify(results,null,2)); console.log(results); if(!results.pass)process.exitCode=1;
} finally {await browser.close();}
