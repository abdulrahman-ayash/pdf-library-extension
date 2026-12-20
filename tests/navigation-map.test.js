// v3.5: home button, detailed map folders, sharper thumbs, SPA folder nav keeps library
const fs=require('fs'),path=require('path');const{JSDOM}=require('jsdom');
const base=path.join(__dirname,'..');const driveJs=fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base,'drive.js'),'utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let pass=0,fail=0;
const check=(n,c,x='')=>{console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:''));c?pass++:fail++;};
(async()=>{
 const store={maktabaPrefs:{lang:'en',langManual:true,autoOpen:true,autoOpenDecision:'yes'}};
 const dom=new JSDOM(`<!DOCTYPE html><body>
  <div data-id="F11234567890ABCDEF" aria-label="Books"><a href="https://drive.google.com/drive/folders/F1">Books</a></div>
  <div data-id="F21234567890ABCDEF" aria-label="Religion books"><a href="https://drive.google.com/drive/u/0/folders/F2">Religion books</a></div>
  <div data-id="AAA1234567890ABCDEF" aria-label="Book.pdf"><a href="https://drive.google.com/file/d/AAA/view">Book.pdf</a></div></body>`,
  {url:'https://drive.google.com/drive/u/0/my-drive',runScripts:'dangerously',pretendToBeVisual:true});
 const{window}=dom;
 Object.defineProperty(window.navigator,'languages',{value:['fr-FR'],configurable:true});
 Object.defineProperty(window.navigator,'language',{value:'fr-FR',configurable:true});
 window.chrome={runtime:{},i18n:{getUILanguage:()=>'fr-FR'},storage:{local:{
  get:k=>Promise.resolve(Object.fromEntries((Array.isArray(k)?k:[k]).filter(x=>x in store).map(x=>[x,store[x]]))),
  set:(o,cb)=>{Object.assign(store,o);cb&&cb();},remove:(k,cb)=>{delete store[k];cb&&cb();}},
  onChanged:{addListener:()=>{}}}};
 window.eval(driveJs);await sleep(80);
 const doc=window.document,ov=()=>doc.getElementById('maktaba-overlay');
 check('library auto-opened',!!ov()&&!ov().hidden);
 check('home button present (en)',ov().querySelector('.mk-home-btn')?.textContent.includes('Home'));
 const img=ov().querySelector('.mk-cover img');
 check('sharp thumbnail requested w720',!!img&&img.src.includes('sz=w720'),img&&img.src);
 ov().querySelector('.mk-map-btn').click();await sleep(30);
 const folders=[...ov().querySelectorAll('.mk-map-folder')].map(b=>b.textContent);
 check('map lists all folders detailed',folders.length===2&&folders.some(t=>t.includes('Books')),folders.join('|'));
 // folder click keeps library open (SPA)
 ov().querySelector('.mk-map-folder').click();await sleep(80);
 check('folder nav keeps library open',!ov().hidden);
 ov().querySelector('.mk-home-btn').click();await sleep(80);
 check('home keeps library open + root path',!ov().hidden&&window.location.pathname.endsWith('/home'),window.location.pathname);
 const manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
 check('version 3.5.0 + default locale en',manifest.version==='4.1.1'&&manifest.default_locale==='en');
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
