const $=id=>document.getElementById(id);
let currentMain='Me';
let currentMe='Accounts';
let currentSend='Transfer';
let balance=0;
let moneyValue='10';
let moneyFresh=true;
let transferValue='0';
let flashOn=false;

function resizePhone(){
 const scale=Math.max(.1,Math.min(
  (innerWidth-40)/420,
  (innerHeight-40)/874,
  1
 ));
 $('iphone').style.transform=`scale(${scale})`;
 $('iphone').style.transformOrigin='top left';
 $('phoneSpace').style.width=420*scale+'px';
 $('phoneSpace').style.height=874*scale+'px';
}
addEventListener('resize',resizePhone);
resizePhone();

function setTabs(container,name){
 [...$(container).querySelectorAll('.tab')].forEach(btn=>{
  btn.classList.toggle('active',btn.textContent.trim()===name);
 });
}

function switchMain(name){
 currentMain=name;
 $('mePage').classList.toggle('active',name==='Me');
 $('sendPage').classList.toggle('active',name==='Send');
 $('meNav').classList.toggle('active',name==='Me');
 $('sendNav').classList.toggle('active',name==='Send');
}

function switchMe(name){
 currentMe=name;
 setTabs('meTabs',name);
 ['Accounts','Activity','Subscriptions','Settings'].forEach(tab=>{
  $(tab.toLowerCase()+'Content').classList.toggle('hidden',tab!==name);
 });
}

function switchSend(name){
 currentSend=name;
 setTabs('sendTabs',name);
 ['Transfer','Contacts','Split','More'].forEach(tab=>{
  $(tab.toLowerCase()+'Content').classList.toggle('hidden',tab!==name);
 });
}

function formatMoney(value){
 return value.toLocaleString('sv-SE',{
  minimumFractionDigits:2,
  maximumFractionDigits:2
 })+' kr';
}

const deleteSVG=`
<svg viewBox="0 0 24 24" fill="white">
 <path d="M9 3H22V21H9L1 12Z"/>
 <path d="m12 9 6 6m0-6-6 6" stroke="#1b1b1b" stroke-width="2.5"/>
</svg>`;

function buildKeys(target,handler){
 const keys=['1','2','3','4','5','6','7','8','9',',','0','⌫'];
 $(target).innerHTML=keys.map(key=>
  `<button class="number-key" data-key="${key}">${key==='⌫'?deleteSVG:key}</button>`
 ).join('');
 $(target).querySelectorAll('button').forEach(btn=>{
  btn.addEventListener('click',()=>handler(btn.dataset.key));
 });
}
buildKeys('moneyKeys',pressMoney);
buildKeys('transferKeys',pressTransfer);

function editNumber(value,key,fresh=false){
 if(key==='⌫')return fresh?'':value.slice(0,-1);
 if(key===',')return fresh?'0,':value.includes(',')?value:(value||'0')+',';
 if(value.replace(/\D/g,'').length>=12)return value;
 if(value.includes(',')&&value.split(',')[1].length>=2)return value;
 if(fresh)return key;
 if(value==='0')return key==='0'?'0':key;
 return value+key;
}

function updateMoney(){
 $('moneyDisplay').textContent=moneyValue||'0';
 const size=moneyValue.length>9?80:moneyValue.length>6?110:moneyValue.length>4?140:170;
 $('moneyDisplay').parentElement.style.fontSize=size+'px';
 const n=Number(moneyValue.replace(',','.'));
 document.querySelectorAll('.preset').forEach(btn=>{
  btn.classList.toggle('selected',
   Number(btn.dataset.amount)===n&&!moneyValue.endsWith(',')
  );
 });
}

function openMoney(){
 moneyValue='10';
 moneyFresh=true;
 updateMoney();
 $('moneyScreen').classList.add('open');
}
function closeMoney(){$('moneyScreen').classList.remove('open')}
function selectPreset(value){
 moneyValue=String(value);
 moneyFresh=true;
 updateMoney();
}
function pressMoney(key){
 moneyValue=editNumber(moneyValue,key,moneyFresh);
 moneyFresh=false;
 updateMoney();
}
function addMoney(){
 const amount=Number(moneyValue.replace(',','.'));
 if(!Number.isFinite(amount)||amount<=0)return;
 balance=Math.round((balance+amount)*100)/100;
 $('balance').textContent=formatMoney(balance);
 closeMoney();
}

function pressTransfer(key){
 transferValue=editNumber(transferValue,key);
 $('transferDisplay').textContent=transferValue||'0';
 const size=transferValue.length>9?85:transferValue.length>6?110:transferValue.length>4?135:166;
 $('transferDisplay').parentElement.style.fontSize=size+'px';
}
function transferAction(type){
 const amount=Number(transferValue.replace(',','.'));
 if(!Number.isFinite(amount)||amount<=0)return;
 openModal(type+' money');
}

function openScanner(){
 $('scanner').classList.add('open');
 switchScanner('Scan to Pay');
}
function closeScanner(){$('scanner').classList.remove('open')}
function switchScanner(name){
 document.querySelectorAll('.scanner-tab').forEach(btn=>{
  btn.classList.toggle('active',btn.textContent.trim()===name);
 });
 $('scanner').classList.toggle('get-paid',name==='Get Paid');
 $('scannerTitle').textContent=name==='Get Paid'?'Show your code':'Center code in the box';
}
function toggleFlash(){
 flashOn=!flashOn;
 const windowEl=document.querySelector('.scanner-window');
 windowEl.style.filter=flashOn?'brightness(1.5)':'none';
}

/* Decorative QR pattern, not a payment QR */
const qr=$('demoQR');
for(let i=0;i<49;i++){
 const cell=document.createElement('i');
 if((i*13+i*i)%7===0)cell.style.background='#fff';
 qr.appendChild(cell);
}

function openModal(title){
 $('modalTitle').textContent=title;
 $('modalBody').innerHTML=`
  <p>This screen is part of the interactive interface preview.
  No real payment or account action will be performed.</p>
  <button class="modal-action" onclick="closeModal()">Close</button>
 `;
 $('modal').classList.add('open');
}
function closeModal(){$('modal').classList.remove('open')}

document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  closeModal();
  closeMoney();
  closeScanner();
  return;
 }
 if($('moneyScreen').classList.contains('open')){
  if(/^\d$/.test(event.key))pressMoney(event.key);
  else if(event.key==='Backspace')pressMoney('⌫');
  else if(event.key===','||event.key==='.')pressMoney(',');
  else if(event.key==='Enter')addMoney();
  return;
 }
 if(currentMain==='Send'&&currentSend==='Transfer'&&
    !$('scanner').classList.contains('open')&&
    !$('modal').classList.contains('open')){
  if(/^\d$/.test(event.key))pressTransfer(event.key);
  else if(event.key==='Backspace')pressTransfer('⌫');
  else if(event.key===','||event.key==='.')pressTransfer(',');
 }
});
