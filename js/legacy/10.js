(()=>{
  const priorSwitchSend=window.switchSend;
  window.switchSend=function(tab){
    priorSwitchSend(tab);
    if(tab!=='Transfer')return;
    const content=document.getElementById('transferContent');
    const keypad=document.getElementById('transferKeys');
    if(!content||!keypad)return;
    content.classList.remove('hidden','motion-enter','tab-animated');
    content.style.removeProperty('animation');
    content.style.removeProperty('transform');
    content.style.removeProperty('opacity');
    keypad.style.removeProperty('animation');
    keypad.style.removeProperty('transform');
    keypad.style.removeProperty('opacity');
    keypad.style.removeProperty('display');
    if(!keypad.children.length && typeof buildKeys==='function')buildKeys('transferKeys',pressTransfer);
  };
})();
