(function(){
  var b64=function(s){var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a;};
  var lang=document.documentElement.lang.indexOf('en')===0?'en':'fr';
  var T={fr:{bad:"Mot de passe incorrect.",need:"Entrez le mot de passe."},en:{bad:"Wrong password.",need:"Enter the password."}}[lang];
  async function open1(el,pw){
    var d=el.dataset, enc=new TextEncoder();
    var base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);
    var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(d.salt),iterations:+d.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    var buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(d.iv)},key,b64(d.ct));
    var w=document.createElement('div');w.innerHTML=new TextDecoder().decode(buf);
    el.replaceWith.apply(el,Array.prototype.slice.call(w.childNodes));
  }
  async function unlockAll(pw,errEl){
    var els=document.querySelectorAll('.locked[data-ct]');
    try{for(var i=0;i<els.length;i++){await open1(els[i],pw);} sessionStorage.setItem('lkpw',pw);}
    catch(e){ if(errEl) errEl.textContent=T.bad; sessionStorage.removeItem('lkpw'); }
  }
  document.addEventListener('submit',function(ev){
    var f=ev.target; if(!f.classList.contains('unlock-box'))return; ev.preventDefault();
    var pw=f.querySelector('input').value, err=f.parentNode.querySelector('.lk-err');
    if(!pw){err.textContent=T.need;return;} unlockAll(pw,err);
  });
  var saved=sessionStorage.getItem('lkpw'); if(saved) unlockAll(saved,null);
})();
