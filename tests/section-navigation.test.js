// v4.0.1: section change resets items, empty load-all ends, home=/home, settings last+panel close
const fs=require('fs'),path=require('path');const{JSDOM}=require('jsdom');
const base=path.join(__dirname,'..');const driveJs=fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base,'drive.js'),'utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let pass=0,fail=0;
const check=(n,c,x='')=>{console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:''));c?pass++:fail++;};
const item=(id,name)=>`<div data-id="${id}" aria-label="${name}"><a href="https://drive.google.com/file/d/${id}/view">${name}</a></div>`;
(async()=>{
 const store={maktabaPrefs:{lang:'en',langManual:true,autoOpen:true,autoOpenDecision:'yes'}};
 const dom=new JSDOM(`<!DOCTYPE html><body><div>142.34 GB of 400 GB used</div><button id="drive-new">New</button><div id="menu"></div><main id="m">${item('AAA1234567890ABCDEF','Alpha.pdf')}${item('BBB1234567890ABCDEF','Beta.pdf')}</main></body>`,
  {url:'https://drive.google.com/drive/u/0/my-drive',runScripts:'dangerously',pretendToBeVisual:true});
 const{window}=dom;
 window.chrome={runtime:{getManifest:()=>({version:'4.1.1'})},i18n:{getUILanguage:()=>'en'},storage:{local:{
  get:k=>Promise.resolve(Object.fromEntries((Array.isArray(k)?k:[k]).filter(x=>x in store).map(x=>[x,store[x]]))),
  set:(o,cb)=>{Object.assign(store,o);cb&&cb();},remove:(k,cb)=>{delete store[k];cb&&cb();}},
  onChanged:{addListener:()=>{}}}};
 window.eval(driveJs);await sleep(120);
 const doc=window.document,ov=()=>doc.getElementById('maktaba-overlay');
 const names=()=>[...ov().querySelectorAll('.mk-name')].map(e=>e.textContent);
 check('initial cards Alpha+Beta',names().join()=='Alpha.pdf,Beta.pdf',names().join());
 // header order: themes immediately before close
 const headBtns=[...ov().querySelectorAll('.mk-head > button')].map(b=>b.className);
 check('settings last before close',headBtns[headBtns.length-2].includes('mk-themes-btn')&&headBtns[headBtns.length-1].includes('mk-close'),headBtns.join(','));
 // panel has own close
 ov().querySelector('.mk-themes-btn').click();await sleep(20);
 check('panel opens',!ov().querySelector('.mk-panel').hidden);
 ov().querySelector('.mk-panel-close').click();await sleep(20);
 check('panel close button closes panel',ov().querySelector('.mk-panel').hidden);
 // go to Trash: Drive SPA swaps path + DOM (empty trash)
 const trashBtn=[...ov().querySelectorAll('.mk-section')].find(b=>b.dataset.path==='trash');
 trashBtn.click();
 await sleep(60);
 check('path is trash',window.location.pathname.endsWith('/trash'),window.location.pathname);
 doc.getElementById('m').innerHTML=''; // empty trash DOM
 await sleep(2600);
 check('no stale cards merged into trash',names().length===0,names().join());
 // load-all in empty section must finish with clear message, not hang
 ov().querySelector('.mk-loadall').click();
 await sleep(2600);
 const prog=ov().querySelector('.mk-progress');
 check('empty load-all ends with message',/no items in this section/.test(prog.textContent),prog.textContent);
 // home button -> real Drive home
 ov().querySelector('.mk-home-btn').click();await sleep(80);
 check('home path is /home not my-drive',window.location.pathname.endsWith('/home'),window.location.pathname);
 doc.getElementById('m').innerHTML=item('CCC1234567890ABCDEF','Gamma.pdf');
 await sleep(2600);
 check('home shows only new items',names().join()=='Gamma.pdf',names().join());
 const manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
 check('version 4.1.1',manifest.version==='4.1.1');
 // storage remaining visible
 check('storage remaining shown',/257\.7 GB left/.test(ov().querySelector('.mk-storage').textContent),ov().querySelector('.mk-storage').textContent);
 // panel closes on outside click and Escape
 ov().querySelector('.mk-themes-btn').click();await sleep(20);
 ov().querySelector('.mk-body').click();await sleep(20);
 check('panel closes on outside click',ov().querySelector('.mk-panel').hidden);
 ov().querySelector('.mk-themes-btn').click();await sleep(20);
 doc.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await sleep(20);
 check('Escape closes panel only',ov().querySelector('.mk-panel').hidden&&!ov().hidden);
 // add folder via Drive New menu
 let folderClicked=false;
 doc.getElementById('drive-new').addEventListener('click',()=>{
   doc.getElementById('menu').innerHTML='<div role="menu"><div role="menuitem" id="mi-folder">New folder</div><div role="menuitem">File upload</div></div>';
   doc.getElementById('mi-folder').addEventListener('click',()=>{folderClicked=true;});
 });
 check('add/upload buttons present',!!ov().querySelector('.mk-add-file')&&!!ov().querySelector('.mk-add-folder')&&!!ov().querySelector('.mk-upload'));
 ov().querySelector('.mk-add-folder').click();await sleep(600);
 check('add folder triggers Drive menu item',folderClicked);
 // back button + background click
 doc.getElementById('maktaba-btn').click();await sleep(60);
 check('back button present',!!ov().querySelector('.mk-back-btn'));
 ov().querySelector('.mk-back-btn').click();await sleep(80);
 check('back returns to previous path',window.location.pathname.endsWith('/trash'),window.location.pathname);
 ov().querySelector('.mk-themes-btn').click();await sleep(20);
 ov().querySelector('.mk-body').click();await sleep(20);
 check('background click closes panel',ov().querySelector('.mk-panel').hidden);
 // selection mode: select all, confirm trash via Drive toolbar
 doc.getElementById('m').innerHTML=item('AAA1234567890ABCDEF','Alpha.pdf')+item('BBB1234567890ABCDEF','Beta.pdf');
 await sleep(1600);ov().querySelector('.mk-refresh').click();await sleep(80);
 ov().querySelector('.mk-select-mode').click();await sleep(40);
 check('action bar visible in select mode',!ov().querySelector('.mk-actionbar').hidden);
 ov().querySelector('.mk-sel-all').click();await sleep(40);
 check('select all count',ov().querySelector('.mk-sel-count').textContent.includes('2'),ov().querySelector('.mk-sel-count').textContent);
 doc.querySelectorAll('[data-id]').forEach(el=>el.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)el.setAttribute('aria-selected','true');}));
 let trashClicked=false;
 const tb=doc.createElement('button');tb.setAttribute('aria-label','Move to trash');
 tb.addEventListener('click',()=>{trashClicked=true;});doc.body.appendChild(tb);
 ov().querySelector('.mk-act-trash').click();await sleep(30);
 check('trash needs confirmation',!ov().querySelector('.mk-confirm').hidden&&/not permanent/.test(ov().querySelector('.mk-confirm-text').textContent));
 ov().querySelector('.mk-confirm-yes').click();await sleep(2500);
 check('trash executed via Drive toolbar',trashClicked);
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
