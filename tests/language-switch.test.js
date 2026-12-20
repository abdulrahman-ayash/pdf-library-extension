// Full manual language switching ar/en/de: direction, title, sections, back, settings
const fs=require('fs'),path=require('path');const{JSDOM}=require('jsdom');
const base=path.join(__dirname,'..');const driveJs=fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base,'drive.js'),'utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let pass=0,fail=0;
const check=(n,c,x='')=>{console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:''));c?pass++:fail++;};
(async()=>{
 const store={maktabaPrefs:{lang:'en',langManual:true,autoOpen:true,autoOpenDecision:'yes'}};
 const dom=new JSDOM(`<!DOCTYPE html><body><div data-id="AAA1234567890ABCDEF" aria-label="كتاب.pdf"><a href="https://drive.google.com/file/d/AAA/view">كتاب.pdf</a></div></body>`,
  {url:'https://drive.google.com/drive/u/0/home',runScripts:'dangerously',pretendToBeVisual:true});
 const{window}=dom;
 window.chrome={runtime:{getManifest:()=>({version:'4.1.1'})},i18n:{getUILanguage:()=>'en'},storage:{local:{
  get:k=>Promise.resolve(Object.fromEntries((Array.isArray(k)?k:[k]).filter(x=>x in store).map(x=>[x,store[x]]))),
  set:(o,cb)=>{Object.assign(store,o);cb&&cb();},remove:(k,cb)=>{delete store[k];cb&&cb();}},
  onChanged:{addListener:()=>{}}}};
 window.eval(driveJs);await sleep(100);
 const doc=window.document,ov=()=>doc.getElementById('maktaba-overlay');
 const expect={en:{dir:'ltr',title:'My Library',trash:'Trash',back:'Back',close:'Close settings'},
               de:{dir:'ltr',title:'Meine Bibliothek',trash:'Papierkorb',back:'Zurück',close:'Einstellungen schließen'},
               ar:{dir:'rtl',title:'مكتبتي',trash:'المهملات',back:'رجوع',close:'إغلاق الضبط'}};
 for(const lang of ['en','de','ar','en']){
   if(ov().lang!==lang){
     const sel=ov().querySelector('.mk-set-lang');sel.value=lang;
     sel.dispatchEvent(new window.Event('change',{bubbles:true}));await sleep(60);
   }
   const e=expect[lang],o=ov();
   check(lang+' dir/lang',o.lang===lang&&o.dir===e.dir,o.lang+'/'+o.dir);
   check(lang+' title',o.querySelector('h1').textContent.includes(e.title));
   check(lang+' trash section',[...o.querySelectorAll('.mk-section')].some(b=>b.textContent.includes(e.trash)));
   check(lang+' back button',o.querySelector('.mk-back-btn').textContent.includes(e.back));
   check(lang+' panel close label',o.querySelector('.mk-panel-close').textContent.includes(e.close));
   check(lang+' saved manual',store.maktabaPrefs.lang===lang&&store.maktabaPrefs.langManual===true);
   const txt=o.textContent.replace(/كتاب\.pdf|كتاب/g,'');
   if(lang!=='ar') check(lang+' no Arabic word anywhere',!/[\u0600-\u06FF]/.test(txt),txt.match(/[^ ]*[\u0600-\u06FF][^ ]*/)?.[0]||'');
   else { const cleaned=txt.replace(/Google Drive|Drive|PDF|Muse|v4\.0\.5|GB/g,'');
     check('ar no Latin word anywhere (except brands)',!/[A-Za-z]{3,}/.test(cleaned),cleaned.match(/[A-Za-z]{3,}/)?.[0]||''); }
 }
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
