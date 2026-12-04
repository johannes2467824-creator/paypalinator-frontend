(()=>{
 const old=window.switchSend;
 window.switchSend=function(tab){
  old(tab);
  const transfer=document.getElementById('transferContent');
  if(tab==='Transfer'){
   transfer.classList.remove('hidden','motion-enter');
   transfer.style.removeProperty('transform');
   const keys=document.getElementById('transferKeys');
   if(!keys.children.length&&typeof buildKeys==='function')buildKeys('transferKeys',pressTransfer);
  }
 };
 const main=window.switchMain;
 window.switchMain=function(tab){main(tab);if(tab==='Send'&&window.currentSend==='Transfer')window.switchSend('Transfer')};
})();
