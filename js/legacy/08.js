(()=>{
 'use strict';
 const sp=document.getElementById('spPage'),body=document.getElementById('spBody'),pref=document.querySelector('#accountsContent .preference-card');
 if(!sp||!body||!pref)return;
 const closeGeneric=()=>{const modal=document.getElementById('modal');if(modal)modal.classList.remove('open')};
 const previousGo=window.spGo;
 window.spGo=function(name,...args){closeGeneric();sp.classList.remove('fix-business-open','fix-qr-open');return previousGo(name,...args)};
 const previousClose=window.spClose;
 window.spClose=function(...args){sp.classList.remove('fix-business-open','fix-qr-open');closeGeneric();return previousClose(...args)};
 function closePage(){sp.classList.remove('fix-business-open','fix-qr-open');sp.classList.remove('open');sp.setAttribute('aria-hidden','true');closeGeneric()}
 function displayPage(kind,markup){closeGeneric();sp.classList.remove('fix-business-open','fix-qr-open');sp.classList.add('open','fix-'+kind+'-open');sp.setAttribute('aria-hidden','false');body.innerHTML=markup;body.scrollTop=0;document.getElementById('spAction').style.display='none'}
 function linkedBusinesses(){
  const colors=[['#3267cb','#1a3778'],['#ff8612','#b84407'],['#262626','#111'],['#0765ed','#063a9d'],['#1451b8','#0a2b78'],['#1382a6','#06495c'],['#0c9c54','#056332'],['#f8f8f8','#bcbcbc'],['#ff2455','#b0092e']];
  const tiles=colors.map(([c,d],i)=>`<span class="fix-business-tile" style="--tile:${c};--side:${d}"><img src="babylogo.png" alt="baby" class="fix-tile-logo"></span>`).join('');
  displayPage('business',`<button class="fix-top-x" data-fix-close aria-label="Close">×</button><div class="fix-business-screen"><div class="fix-business-art">${tiles}</div><h1 class="fix-business-heading">Check out faster by linking baby to your favorite businesses</h1></div>`)
 }
 function qrPayments(){
  displayPage('qr',`<button class="fix-top-x fix-info" data-fix-info aria-label="Information">ⓘ</button><button class="fix-top-x" data-fix-close aria-label="Close">×</button><h1 class="fix-qr-heading">Choose a preferred way to pay with QR codes</h1><p class="fix-qr-desc">We'll use this when you shop in stores with a QR codes.</p><button class="fix-qr-add" data-fix-add><span class="plus">＋</span><span>Add a way to pay</span><span class="arrow">›</span></button><button class="fix-qr-later" data-fix-close>Not now</button>`)
 }
 // Capture before the parent preference-card's legacy click handler. This prevents
 // the original generic modal from opening underneath the new full-screen page.
 pref.addEventListener('click',event=>{
  const target=event.target.closest('.preference-row');if(!target||!pref.contains(target))return;
  const label=(target.querySelector('.preference-text')?.textContent||'').trim().toLowerCase();
  if(!label.startsWith('linked businesses')&&!label.startsWith('qr code payments'))return;
  event.preventDefault();event.stopImmediatePropagation();event.stopPropagation();
  if(label.startsWith('linked businesses'))linkedBusinesses();else qrPayments();
 },true);
 // Also route the same entries when they are opened from Settings.
 const settings=document.getElementById('settingsContent');
 if(settings)settings.addEventListener('click',event=>{
  const el=event.target.closest('[data-setting-action]');if(!el)return;
  if(el.dataset.settingAction==='info:Linked businesses'){
   event.preventDefault();event.stopImmediatePropagation();linkedBusinesses();
  }
 },true);
 body.addEventListener('click',event=>{
  if(!sp.classList.contains('fix-business-open')&&!sp.classList.contains('fix-qr-open'))return;
  const el=event.target.closest('[data-fix-close],[data-fix-add],[data-fix-info]');if(!el)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(el.hasAttribute('data-fix-close'))closePage();
  else if(el.hasAttribute('data-fix-add')){closePage();if(typeof window.openWallet==='function')window.openWallet();else window.spGo('Add to Wallet')}
  else if(el.hasAttribute('data-fix-info')){const p=body.querySelector('.fix-qr-desc');if(p)p.textContent='Choose a linked payment method to use when paying by QR code in stores.'}
 },true);
})();
