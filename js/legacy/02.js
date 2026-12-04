/* Upgrade layer: original functions and original HTML remain in place. */
const demoDefaults={name:'',email:'',phone:'',address:'',username:'',visibility:'Everyone',photo:'',faceId:true,offers:true,push:true,accountSMS:true,marketingSMS:false};
let demoProfile;
try{demoProfile={...demoDefaults,...JSON.parse(localStorage.getItem('iphone-original-settings')||'{}')}}catch{demoProfile={...demoDefaults}}
// One-time cleanup of sample personal information from earlier versions.
try{
 if(localStorage.getItem('baby-clean-profile-v2')!=='yes'){
  for(const k of ['name','email','phone','address','username','location'])demoProfile[k]='';
  localStorage.setItem('iphone-original-settings',JSON.stringify(demoProfile));
  localStorage.setItem('baby-clean-profile-v2','yes');
 }
}catch(e){}
function demoSave(){try{localStorage.setItem('iphone-original-settings',JSON.stringify(demoProfile))}catch(e){alert('Unable to save this image. Try a smaller photo.')}}
function demoEscape(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function demoRow(title,subtitle,handler){return `<button class="settings-row" data-setting-action="${demoEscape(handler)}"><span class="settings-row-text">${demoEscape(title)}${subtitle?`<small>${demoEscape(subtitle)}</small>`:''}</span><span class="settings-arrow">›</span></button>`}
function demoEditRow(title,key){return demoRow(title,demoProfile[key]||'',`edit:${key}`)}
function demoSwitchRow(title,subtitle,key){return `<div class="settings-row"><span class="settings-row-text">${demoEscape(title)}${subtitle?`<small>${demoEscape(subtitle)}</small>`:''}</span><button class="settings-switch ${demoProfile[key]?'on':''}" data-setting-action="toggle:${key}" aria-label="Toggle ${demoEscape(title)}"><span></span></button></div>`}
function demoGroup(title,contents){return `<section class="settings-section"><h2>${demoEscape(title)}</h2><div class="settings-panel">${contents}</div></section>`}
function renderOriginalSettings(){
 const h=document.querySelector('#mePage .top-heading h1');if(h)h.textContent=demoProfile.name||'YOUR NAME';
 $('settingsContent').innerHTML=`
 <div class="settings-head"><h2>Profile</h2><button class="settings-switch-account" data-setting-action="info:Switch accounts">⇄ Switch accounts</button></div>
 <section class="settings-section"><div class="settings-panel">
 ${demoEditRow('Name','name')}
 ${demoRow('Profile photo','Update your photo so friends and merchants know it’s you','edit:photo')}
 ${demoEditRow('Email','email')}
 ${demoEditRow('Phone number','phone')}
 ${demoEditRow('Address','address')}
 ${demoRow('baby.me',demoProfile.username||'Create your personal profile.','edit:username')}
 ${demoRow('Profile visibility',demoProfile.visibility||'Manage who can find your baby profile.','edit:visibility')}
 </div></section>
 ${demoGroup('Payment preferences',demoRow('Online payments','Manage your online payment options.','info:Online payments')+demoRow('Linked businesses','See businesses where you linked baby for faster checkout.','info:Linked businesses'))}
 ${demoGroup('Security and privacy',`<div class="settings-subheading">Manage your account's security</div>`+
 demoRow('Passkeys','Log in without a password across devices.','info:Passkeys')+
 demoSwitchRow('Face and Touch ID','Log in faster with your face or fingerprint.','faceId')+
 demoRow('Password','Create a new password.','info:Password')+
 demoRow('Blocked contacts','Control who can contact you.','info:Blocked contacts')+
 `<div class="settings-subheading">Manage your collected &amp; shared data</div>`+
 demoRow('Connected apps and sites','Manage how connected services use your baby data.','info:Connected apps and sites')+
 demoSwitchRow('Personalized offers','Control whether your baby offers are relevant.','offers')+
 demoRow('Download or delete your data','Manage your data collected by baby.','info:Download or delete your data'))}
 ${demoGroup('Notification preferences',`<div class="settings-subheading">General notifications</div>`+
 demoSwitchRow('Push notifications','','push')+
 demoSwitchRow('Account SMS and email','','accountSMS')+
 demoSwitchRow('Marketing SMS and email','','marketingSMS'))}
 ${demoGroup('Support',demoRow('Chat with baby Assistant','Get instant help from our AI assistant.','info:Chat with baby Assistant')+
 demoRow('Message Center','View conversations and updates from baby.','info:Message Center')+
 demoRow('Help Center','Get help with your account, transactions, and more.','info:Help Center'))}
 <div class="settings-footer"><button class="settings-logout" data-setting-action="info:Log Out">⇥ Log Out</button><button class="settings-close" data-setting-action="info:Close account">▤ Close account</button><div><button class="settings-legal" data-setting-action="info:Legal">Legal</button></div><div class="settings-version">Version 10.10.0 (677)</div></div>`;
}
$('settingsContent').addEventListener('click',e=>{
 const el=e.target.closest('[data-setting-action]');if(!el)return;
 const action=el.dataset.settingAction;
 if(action.startsWith('edit:'))demoOpenEditor(action.slice(5));
 else if(action.startsWith('toggle:')){const key=action.slice(7);demoProfile[key]=!demoProfile[key];demoSave();renderOriginalSettings()}
 else if(action.startsWith('info:'))openModal(action.slice(5));
});
let demoEditing='';
function demoOpenEditor(key){
 demoEditing=key;
 const labels={name:'Name',email:'Email',phone:'Phone number',address:'Address',username:'baby.me',visibility:'Profile visibility',photo:'Profile photo'};
 $('modalTitle').textContent=labels[key]||key;
 if(key==='photo'){
  $('modalBody').innerHTML=`<p>Choose a profile photo.</p><img class="settings-editor-image" id="demoPhotoPreview" alt="Profile photo"><input class="modal-input" type="file" accept="image/*" id="demoPhotoInput"><button class="modal-action" onclick="demoSaveEdit()">Save changes</button>`;
  $('demoPhotoPreview').src=demoProfile.photo||'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect width="100" height="100" fill="%23444"/%3E%3C/svg%3E';
  $('demoPhotoInput').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('demoPhotoPreview').src=r.result};r.readAsDataURL(f)});
 }else{
  $('modalBody').innerHTML=`<p>Update ${demoEscape(labels[key]||key).toLowerCase()} for this local preview.</p><input class="modal-input" id="demoEditInput" type="${key==='email'?'email':key==='phone'?'tel':'text'}" placeholder="${demoEscape(labels[key]||key)}"><p class="settings-editor-help">Changes are stored on this device only.</p><button class="modal-action" onclick="demoSaveEdit()">Save changes</button>`;
  $('demoEditInput').value=demoProfile[key]||'';
 }
 $('modal').classList.add('open');
}
function demoSaveEdit(){
 if(demoEditing==='photo'){
  const src=$('demoPhotoPreview').src;if(src.startsWith('data:image/')&&!src.startsWith('data:image/svg'))demoProfile.photo=src;
 }else{
  const value=$('demoEditInput').value.trim();
  if(demoEditing==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){alert('Enter a valid email address.');return}
  demoProfile[demoEditing]=value;
 }
 demoSave();renderOriginalSettings();closeModal();
}
renderOriginalSettings();
/* Wrap, rather than replace, the existing tab/navigation logic. */
const oldSwitchMe=switchMe;
switchMe=function(name){oldSwitchMe(name);const el=$(name.toLowerCase()+'Content');if(el){el.classList.remove('tab-animated');void el.offsetWidth;el.classList.add('tab-animated')}};
const oldSwitchSend=switchSend;
switchSend=function(name){oldSwitchSend(name);const el=$(name.toLowerCase()+'Content');if(el){el.classList.remove('tab-animated');void el.offsetWidth;el.classList.add('tab-animated')}};
/* Keep the scanner's original red frame, controls, and Get Paid view. */
const scannerWindow=document.querySelector('.scanner-window');
const cameraVideo=document.createElement('video');cameraVideo.id='scannerVideo';cameraVideo.autoplay=true;cameraVideo.muted=true;cameraVideo.playsInline=true;cameraVideo.setAttribute('playsinline','');
scannerWindow.prepend(cameraVideo);
const cameraNotice=document.createElement('div');cameraNotice.id='cameraNotice';scannerWindow.appendChild(cameraNotice);
let rearStream=null,scanSession=0,qrDetector=null,torchEnabled=false;
async function startRearCamera(){
 const session=++scanSession;stopRearCamera(false);
 if(!navigator.mediaDevices?.getUserMedia){cameraNotice.textContent='Camera access requires HTTPS or localhost.';return}
 cameraNotice.textContent='Starting rear camera…';
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
  if(session!==scanSession||!$('scanner').classList.contains('open')||$('scanner').classList.contains('get-paid')){stream.getTracks().forEach(t=>t.stop());return}
  rearStream=stream;cameraVideo.srcObject=stream;await cameraVideo.play();cameraNotice.textContent='';scannerWindow.classList.add('camera-on');
  if('BarcodeDetector' in window){try{qrDetector=new BarcodeDetector({formats:['qr_code']});scanQR(session)}catch{}}
 }catch(e){cameraNotice.textContent='Camera unavailable. Allow camera permission in your browser and try again.'}
}
function stopRearCamera(invalidate=true){if(invalidate)scanSession++;if(rearStream){rearStream.getTracks().forEach(t=>t.stop());rearStream=null}cameraVideo.pause();cameraVideo.srcObject=null;scannerWindow.classList.remove('camera-on');torchEnabled=false}
async function scanQR(session){
 while(session===scanSession&&rearStream&&$('scanner').classList.contains('open')&&!$('scanner').classList.contains('get-paid')){
  try{const codes=await qrDetector.detect(cameraVideo);if(codes.length){const value=codes[0].rawValue;stopRearCamera();cameraNotice.textContent='QR detected';openModal('QR code detected');$('modalBody').innerHTML=`<p style="overflow-wrap:anywhere">${demoEscape(value)}</p><button class="modal-action" onclick="closeModal()">Close</button>`;break}}catch{}
  await new Promise(resolve=>setTimeout(resolve,300));
 }
}
const oldOpenScanner=openScanner;
openScanner=function(){oldOpenScanner()};
const oldCloseScanner=closeScanner;
closeScanner=function(){stopRearCamera();oldCloseScanner()};
const oldSwitchScanner=switchScanner;
switchScanner=function(name){oldSwitchScanner(name);if(name==='Get Paid'){stopRearCamera();cameraNotice.textContent=''}else if($('scanner').classList.contains('open'))startRearCamera()};
/* Use the existing flashlight button to control the real camera torch when supported. */
toggleFlash=async function(){
 const track=rearStream?.getVideoTracks()[0];if(!track)return;
 try{if(!track.getCapabilities?.().torch)return;torchEnabled=!torchEnabled;await track.applyConstraints({advanced:[{torch:torchEnabled}]})}catch{}
};
/* The existing image button now opens the file picker and scans a QR image when supported. */
const imageInput=document.createElement('input');imageInput.type='file';imageInput.accept='image/*';imageInput.hidden=true;document.body.appendChild(imageInput);
const imageButton=document.querySelector('.scanner-bottom .scanner-tool:nth-child(2)');
imageButton.onclick=()=>imageInput.click();
imageInput.addEventListener('change',async()=>{
 const file=imageInput.files?.[0];if(!file)return;
 if(!('BarcodeDetector' in window)){openModal('QR image scanning');$('modalBody').innerHTML='<p>Image QR detection is not supported in this browser.</p>';return}
 try{const bitmap=await createImageBitmap(file);const detector=new BarcodeDetector({formats:['qr_code']});const codes=await detector.detect(bitmap);bitmap.close();openModal('QR image');$('modalBody').innerHTML=`<p style="overflow-wrap:anywhere">${codes.length?demoEscape(codes[0].rawValue):'No QR code found in this image.'}</p>`}catch{openModal('Unable to read QR image')}
 imageInput.value='';
});
