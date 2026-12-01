(function(){
'use strict';
const {supported,storageKey,resolve,translate}=globalThis.AgentKitI18n;
const picker=document.querySelector('#locale-picker'),buttons=[...document.querySelectorAll('[data-locale]')],status=document.querySelector('#locale-status'),copy=document.querySelector('#copy'),copyStatus=document.querySelector('#copy-status'),commands=document.querySelector('#commands');
let saved=null;try{saved=localStorage.getItem(storageKey);}catch{}
let active=resolve(saved,navigator.languages?.length?navigator.languages:[navigator.language]);
function apply(locale,explicit=false){
 if(!supported.includes(locale))return;
 active=locale;document.documentElement.lang=locale;document.documentElement.dataset.theme=locale;
 for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=translate(locale,el.dataset.i18n);
 for(const el of document.querySelectorAll('[data-i18n-aria]'))el.setAttribute('aria-label',translate(locale,el.dataset.i18nAria));
 for(const el of document.querySelectorAll('[data-i18n-content]'))el.setAttribute('content',translate(locale,el.dataset.i18nContent));
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.locale===locale));
 copyStatus.textContent='';
 if(explicit){try{localStorage.setItem(storageKey,locale);}catch{}status.textContent=translate(locale,'locale.changed');}
}
apply(active);
for(const button of buttons)button.addEventListener('click',()=>apply(button.dataset.locale,true));
picker.hidden=false;
if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
 copy.hidden=false;copy.addEventListener('click',async()=>{let key;try{await navigator.clipboard.writeText(commands.textContent);key='copy.ok';}catch{key='copy.error';}copyStatus.textContent=translate(active,key);});
}
})();
