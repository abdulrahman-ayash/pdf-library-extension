// Central i18n: every key exists in ar/en/de, no cross-language leakage
const I18N=require('../i18n.js');
let pass=0,fail=0;const check=(n,c,x='')=>{console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:''));c?pass++:fail++;};
const flat=(o,p='',out={})=>{for(const[k,v]of Object.entries(o)){const key=p?p+'.'+k:k;
  if(v&&typeof v==='object')flat(v,key,out);else out[key]=v;}return out;};
const langs=I18N.LANGS, flats={};langs.forEach(l=>flats[l]=flat(I18N.STRINGS[l]));
const allKeys=new Set(langs.flatMap(l=>Object.keys(flats[l])));
for(const l of langs){
  const missing=[...allKeys].filter(k=>!(k in flats[l])||flats[l][k]===''||flats[l][k]==null);
  check(l+' has every key ('+allKeys.size+')',missing.length===0,missing.join(','));
}
for(const l of ['en','de']){
  const bad=Object.entries(flats[l]).filter(([k,v])=>k!=='dir'&&typeof v==='string'&&/[\u0600-\u06FF]/.test(v));
  check(l+' no Arabic word in any string',bad.length===0,bad.map(([k])=>k).join(','));
}
const arBad=Object.entries(flats.ar).filter(([k,v])=>k!=='dir'&&typeof v==='string'&&/[A-Za-z]{3,}/.test(v.replace(/Google Drive|Drive|PDF|Muse|GB|MB|WebP|JPG|PNG|Word/g,'')));
check('ar no Latin word except brands',arBad.length===0,arBad.map(([k,v])=>k+'='+v).join(' | '));
check('t() translates + formats',I18N.t('de','selectedN',3).includes('3')&&I18N.t('ar','back')==='رجوع');
check('t() fallback never Arabic in de',! /[\u0600-\u06FF]/.test(I18N.t('de','nonexistentKey')));
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
