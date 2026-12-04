/* Keep the existing Transfer keypad and Send/Request buttons intact. */
window.transferAction=function(type){
 const value=Number(transferValue.replace(',','.'));
 if(!Number.isFinite(value)||value<=0)return;
 const flow=document.getElementById('recipientFlow');
 // Keep the recipient overlay inside the 828x1792 scaled app, not the browser body.
 if(flow.parentElement!==document.querySelector('.app')) document.querySelector('.app').appendChild(flow);
 document.getElementById('recipientVerb').textContent=type;
 document.getElementById('recipientPreposition').textContent=type==='Request'?'from':'to';
 document.getElementById('recipientAmount').textContent=String(transferValue).replace(',',',')+' kr';
 document.getElementById('recipientDimmer').classList.remove('visible');
 document.getElementById('recipientConfirm').classList.remove('visible');
 flow.classList.add('visible');flow.setAttribute('aria-hidden','false');
};
window.recipientExit=function(){document.getElementById('recipientDimmer').classList.add('visible');document.getElementById('recipientConfirm').classList.add('visible')};
window.recipientContinue=function(){document.getElementById('recipientDimmer').classList.remove('visible');document.getElementById('recipientConfirm').classList.remove('visible')};
window.recipientCancel=function(){recipientContinue();const f=document.getElementById('recipientFlow');f.classList.remove('visible');f.setAttribute('aria-hidden','true')};
window.recipientScan=function(){recipientCancel();openScanner()};
