(function(){
 const byId=id=>document.getElementById(id);
 // Extend the original preference card rather than altering the initial account card.
 const preference=byId('accountsContent').querySelector('.preference-card');
 if(preference){
   const firstIcon=preference.querySelector('.cart-icon');
   const firstText=preference.querySelector('.preference-text');
   const row=document.createElement('div');row.className='preference-row';
   row.append(firstIcon,firstText);
   preference.replaceChildren(row);
   const qrIcon='<svg viewBox="0 0 24 24" fill="white"><path d="M2 2h9v9H2zm2 2v5h5V4zm9-2h9v9h-9zm2 2v5h5v-5zM2 13h9v9H2zm2 2v5h5v-5zM13 13h3v3h-3zm5 0h4v2h-2v2h-2zm-5 5h2v4h-2zm4 0h2v2h3v2h-5z"/></svg>';
   const businessIcon='<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><rect x="3" y="7" width="18" height="14"/><path d="M9 7V4h6v3M3 13h18M10 12v3h4v-3"/></svg>';
   function addRow(title,subtitle,icon){const r=document.createElement('div');r.className='preference-row';r.innerHTML='<div class="cart-icon">'+icon+'</div><div class="preference-text">'+title+(subtitle?'<small>'+subtitle+'</small>':'')+'</div>';r.addEventListener('click',()=>openModal(title));preference.append(r)}
   addRow('QR code payments','Select a payment method',qrIcon);
   addRow('Linked businesses','',businessIcon);
 }
 // Animate all original tab families without changing their switching logic.
 function animate(el){if(!el)return;el.classList.remove('motion-enter');void el.offsetWidth;el.classList.add('motion-enter')}
 const baseMe=window.switchMe;
 window.switchMe=function(name){baseMe(name);animate(byId(name.toLowerCase()+'Content'))};
 const baseSend=window.switchSend;
 window.switchSend=function(name){baseSend(name);const transfer=byId('transferContent');transfer.classList.toggle('hidden',name!=='Transfer');['Contacts','Split','More'].forEach(tab=>byId(tab.toLowerCase()+'Content').classList.toggle('hidden',tab!==name));animate(byId(name.toLowerCase()+'Content'))};
 const baseScanner=window.switchScanner;
 window.switchScanner=function(name){baseScanner(name);animate(byId('scannerTitle'));animate(document.querySelector('.scanner-window'))};
 const baseMain=window.switchMain;
 window.switchMain=function(name){baseMain(name);animate(byId(name.toLowerCase()+'Page'))};
 // Loading sequence: black panel rises, spinner runs for 3 seconds, then keypad slides in.
 const screen=byId('moneyScreen');
 const loading=document.createElement('div');loading.className='money-loading';loading.innerHTML='<div class="money-spinner" role="status" aria-label="Loading"></div>';screen.append(loading);
 let loadingTimer=0,closeTimer=0;
 const originalOpen=window.openMoney;
 window.openMoney=function(){
   clearTimeout(loadingTimer);clearTimeout(closeTimer);
   screen.classList.remove('open','leaving','ready','loading');
   originalOpen();screen.classList.add('loading');
   loadingTimer=setTimeout(()=>{if(screen.classList.contains('open')){screen.classList.remove('loading');screen.classList.add('ready')}},1000);
 };
 const originalClose=window.closeMoney;
 window.closeMoney=function(){
   clearTimeout(loadingTimer);clearTimeout(closeTimer);
   if(!screen.classList.contains('open'))return;
   screen.classList.remove('open','loading','ready');screen.classList.add('leaving');
   closeTimer=setTimeout(()=>{screen.classList.remove('leaving');originalClose()},360);
 };
})();
