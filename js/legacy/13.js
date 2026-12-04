(()=>{
 const $=id=>document.getElementById(id);
 const key='baby-demo-activity-v1';let transactions=[];
 // Clear pre-existing demo history once for this release, while keeping future payments.
 const initialClearMarker='baby-demo-activity-initial-clear-v1';
 try{if(localStorage.getItem(initialClearMarker)!=='done'){localStorage.removeItem(key);localStorage.setItem(initialClearMarker,'done')}}catch{}
 try{transactions=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(transactions))transactions=[]}catch{}
 const cards=()=>{try{return JSON.parse(localStorage.getItem('baby-demo-card-list')||'[]')}catch{return []}};
 const money=n=>Number(n).toLocaleString('sv-SE',{minimumFractionDigits:2,maximumFractionDigits:2})+' kr';
 const amount=()=>{const t=$('demoPayAmountTop').textContent.replace(/[^0-9,.]/g,'').replace(',','.');return Number(t)||0};
 function refreshCards(){const box=document.querySelector('#accountsContent .linked-box');if(!box)return;const c=cards()[0];if(!c){box.classList.remove('baby-has-cards');box.textContent='Add banks and cards to check out securely with.';return}box.classList.add('baby-has-cards');box.replaceChildren();const pic=document.createElement('span');pic.className='baby-card-mini';pic.textContent=c.brand==='Visa'?'VISA':c.brand==='Mastercard'?'MC':'CARD';const meta=document.createElement('span');meta.className='baby-card-meta';meta.textContent=(c.name||c.brand||'Saved card');const small=document.createElement('small');small.textContent='Debit ••'+c.last4;meta.appendChild(small);box.append(pic,meta)}
 window.babyRefreshCards=refreshCards;
 function activity(){
  const parent=$('activityContent');if(!parent)return;
  let list=parent.querySelector('.baby-activity-list');
  if(!list){list=document.createElement('div');list.className='baby-activity-list';parent.appendChild(list)}
  const empty=parent.querySelector('.empty-activity');
  const valid=transactions.filter(t=>t && Number.isFinite(Number(t.amount)) && Number(t.amount)>0 && t.date && !Number.isNaN(new Date(t.date).getTime()));
  if(empty)empty.style.display=valid.length?'none':'flex';
  list.replaceChildren();if(!valid.length)return;
  const groups=new Map();
  for(const t of valid){
   const date=new Date(t.date);if(Number.isNaN(date.getTime()))continue;
   const group=date.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
   if(!groups.has(group))groups.set(group,[]);groups.get(group).push(t);
  }
  let first=true;
  for(const [month,items] of groups){
   const header=document.createElement('div');header.className='baby-activity-header';
   const heading=document.createElement('h2');heading.textContent=month.replace(/ \d{4}$/,'');header.appendChild(heading);
   if(first){const tools=document.createElement('div');tools.className='baby-activity-tools';
    const filter=document.createElement('button');filter.type='button';filter.setAttribute('aria-label','Filter activity');filter.textContent='☷';
    const search=document.createElement('button');search.type='button';search.setAttribute('aria-label','Search activity');search.textContent='⌕';
    search.addEventListener('click',()=>{const term=prompt('Search demo payments by recipient');if(term===null)return;list.querySelectorAll('.baby-activity-item').forEach(el=>{el.style.display=el.dataset.recipient.includes(term.toLowerCase())?'flex':'none'})});
    filter.addEventListener('click',()=>{
     const menu=document.createElement('div');menu.className='baby-activity-clear-menu';
     const clear=document.createElement('button');clear.type='button';clear.textContent='Clear activity history';
     const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';
     clear.onclick=()=>{if(!confirm('Clear all demo payment activity? This will remove the history only, not change your balance.'))return;transactions=[];localStorage.removeItem(key);menu.remove();activity()};
     cancel.onclick=()=>menu.remove();menu.append(clear,cancel);
     document.querySelectorAll('.baby-activity-clear-menu').forEach(el=>el.remove());
     header.appendChild(menu);
    });
    tools.append(filter,search);header.appendChild(tools);first=false;
   }
   list.appendChild(header);
   for(const t of items){
    const item=document.createElement('div');item.className='baby-activity-item';item.dataset.recipient=String(t.recipient||'').toLowerCase();
    const ico=document.createElement('div');ico.className='baby-activity-icon';
    ico.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h18l-2-5H5L3 9Zm1 0v11h16V9M9 20v-7h6v7M3 9c0 4 5 4 5 0m0 0c0 4 4 4 4 0m0 0c0 4 4 4 4 0m0 0c0 4 5 4 5 0"/></svg>';
    const who=document.createElement('div');who.className='baby-activity-person';who.textContent=t.recipient||'Recipient';
    const date=document.createElement('small');date.textContent=new Date(t.date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · Money sent';who.appendChild(date);
    const price=document.createElement('div');price.className='baby-activity-value';price.textContent='-'+money(t.amount);
    item.append(ico,who,price);list.appendChild(item);
   }
  }
 }
 function openActivity(e){if(e)e.preventDefault();$('demoPayScreen').classList.remove('active');$('demoPaySuccess').classList.remove('active');$('demoPayReview').style.display='block';if(typeof window.switchMain==='function')window.switchMain('Me');if(typeof window.switchMe==='function')window.switchMe('Activity');activity()}
 $('demoPayActivityLink').addEventListener('click',openActivity);
 window.babyDemoPay=()=>{const n=amount();const recipient=$('demoPayRecipientTop').textContent.trim();const b=Number(String($('balance').textContent).replace(/[^\d,.]/g,'').replace(',','.'))||0;
 if(!(n>0)){alert('Enter a valid demo payment amount.');return}
 if(n>b+0.00001){alert('Insufficient PayPal balance. You have '+money(b)+' available.');return}
 const updated=Math.round((b-n)*100)/100;window.balance=updated;$('balance').textContent=money(updated);
 transactions.unshift({recipient,amount:n,date:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(transactions));activity();$('demoPaySuccess').classList.add('active');$('demoPayReview').style.display='none';$('demoPaySuccessAmount').innerHTML=(Number.isInteger(n)?String(n):n.toLocaleString('sv-SE',{maximumFractionDigits:2}))+'<small>kr</small>';};
 const oldMe=window.switchMe;window.switchMe=function(name){oldMe(name);if(name==='Activity')activity();if(name==='Accounts')refreshCards()};
 const oldClose=window.closeWallet;window.closeWallet=function(){oldClose();refreshCards();const nav=$('bottomNav');if(nav)nav.style.removeProperty('display')};
 const oldMain=window.switchMain;window.switchMain=function(name){oldMain(name);if(name==='Me')$('bottomNav').style.removeProperty('display')};
 refreshCards();activity();
})();
