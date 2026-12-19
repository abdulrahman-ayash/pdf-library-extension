// v4 data foundation: ghosts impossible, version visible, storage, sections, avatar never cover
const fs=require('fs'),path=require('path');const{JSDOM}=require('jsdom');
const base=path.join(__dirname,'..');const driveJs=fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base,'drive.js'),'utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let pass=0,fail=0;
const check=(n,c,x='')=>{console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:''));c?pass++:fail++;};
(async()=>{
 const store={maktabaPrefs:{lang:'en',langManual:true,autoOpen:true,autoOpenDecision:'yes'}};
 const dom=new JSDOM(`<!DOCTYPE html><body>
  <nav><div data-id="SIDEBAR1234567890AB" aria-label="Ghost folder"><a href="https://drive.google.com/drive/folders/G">Ghost</a></div>
  <div>12.5 GB of 100 GB used</div></nav>
  <main>
   <div data-id="FOLDER1234567890ABCD" aria-label="Books folder"><a href="https://drive.google.com/drive/folders/F">Books</a>
     <img src="https://lh3.googleusercontent.com/a/ACg8ocXYZ=s64-c"></div>
   <div data-id="FILE1234567890ABCDEF" aria-label="Book.pdf"><a href="https://drive.google.com/file/d/X/view">Book.pdf</a>
     <img src="https://lh3.googleusercontent.com/a/ACg8ocXYZ=s64-c"></div>
   <div data-id="SHORT" aria-label="window.WIZ_global_data">x</div>
  </main></body>`,
  {url:'https://drive.google.com/drive/u/0/my-drive',runScripts:'dangerously',pretendToBeVisual:true});
 const{window}=dom;
 window.chrome={runtime:{getManifest:()=>({version:'4.1.1'})},i18n:{getUILanguage:()=>'en'},
  storage:{local:{get:k=>Promise.resolve(Object.fromEntries((Array.isArray(k)?k:[k]).filter(x=>x in store).map(x=>[x,store[x]]))),
  set:(o,cb)=>{Object.assign(store,o);cb&&cb();},remove:(k,cb)=>{delete store[k];cb&&cb();}},onChanged:{addListener:()=>{}}}};
 window.eval(driveJs);await sleep(120);
 const doc=window.document,ov=doc.getElementById('maktaba-overlay');
 check('overlay open',!!ov&&!ov.hidden);
 check('version visible in panel',ov.querySelector('.mk-version')?.textContent.includes('v4.1.1'),ov.querySelector('.mk-version')?.textContent);
 check('no [object Object] button',!ov.textContent.includes('[object Object]'));
 const names=[...ov.querySelectorAll('.mk-name')].map(e=>e.textContent);
 check('only real main items, no ghosts',names.length===2&&!names.some(n=>/Ghost|WIZ/.test(n)),names.join('|'));
 const imgs=[...ov.querySelectorAll('.mk-cover img')].map(i=>i.src);
 check('cover is file thumbnail by id, never avatar',imgs.length===1&&imgs[0].includes('thumbnail?id=FILE1234567890ABCDEF')&&!imgs.some(u=>u.includes('ACg8oc')),imgs.join('|'));
 check('storage shown from Drive UI',ov.querySelector('.mk-storage')?.textContent.includes('87.5 GB left'),ov.querySelector('.mk-storage')?.textContent);
 const secs=[...ov.querySelectorAll('.mk-section')].map(b=>b.textContent);
 check('sections incl Trash',secs.some(t=>t.includes('Trash'))&&secs.some(t=>t.includes('Shared')),secs.join('|'));
 const manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
 check('manifest 4.0.0',manifest.version==='4.1.1');
 check('popup shows version',fs.readFileSync(path.join(base,'popup.js'),'utf8').includes('getManifest().version'));
 check('data foundation doc honest API route',fs.readFileSync(path.join(base,'docs/DATA_FOUNDATION.md'),'utf8').includes('drive.metadata.readonly'));
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
