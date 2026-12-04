(()=>{
 'use strict';
 const profileName=()=>String((typeof demoProfile!=='undefined'&&demoProfile.name)||'').trim()||'YOUR NAME';
 const cardsKey='baby-demo-card-list';
 function sync(){
  const name=profileName();
  const heading=document.querySelector('#mePage .top-heading h1');
  if(heading&&heading.textContent!==name)heading.textContent=name;
  const input=document.querySelector('#spBody [data-mission-input="cardName"]');
  if(input){input.value=name;input.readOnly=true;input.setAttribute('aria-label','Name on card (same as account name)');}
  try{
   const cards=JSON.parse(localStorage.getItem(cardsKey)||'[]');
   if(Array.isArray(cards)&&cards.length&&cards.some(c=>c.name!==name)){
    cards.forEach(c=>c.name=name);
    localStorage.setItem(cardsKey,JSON.stringify(cards));
    if(typeof window.babyRefreshCards==='function')window.babyRefreshCards();
   }
  }catch(e){}
 }
 // The card form is dynamically rendered when navigating to Enter card info.
 const cardBody=document.getElementById('spBody');
 if(cardBody)new MutationObserver(sync).observe(cardBody,{childList:true,subtree:false});
 // Keep the displayed name synchronized after a profile edit is saved.
 const originalSave=window.demoSave;
 if(typeof originalSave==='function')window.demoSave=function(...args){const result=originalSave(...args);sync();return result};
 // Ensure the saved card is assigned the account name at the moment Save is pressed.
 const saveButton=document.getElementById('spAction');
 if(saveButton)saveButton.addEventListener('click',()=>{
  const input=document.querySelector('#spBody [data-mission-input="cardName"]');
  if(input)input.value=profileName();
 },true);
 sync();
})();
