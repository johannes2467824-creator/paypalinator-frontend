(()=>{
  const translate = text => text.replace(/baby|demo/gi, word => {
    const target = word.toLowerCase()==='baby' ? 'PayPal' : '';
    return word===word.toUpperCase() ? target.toUpperCase() :
      word[0]===word[0].toUpperCase() ? target[0].toUpperCase()+target.slice(1) : target;
  });
  const excluded = new Set(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','OPTION']);
  function update(root){
    if(root.nodeType===Node.TEXT_NODE){
      const parent=root.parentElement;
      if(!parent || excluded.has(parent.tagName) || parent.closest('[contenteditable="true"]')) return;
      const next=translate(root.nodeValue);
      if(next!==root.nodeValue) root.nodeValue=next;
      return;
    }
    if(root.nodeType!==Node.ELEMENT_NODE && root.nodeType!==Node.DOCUMENT_NODE) return;
    if(root.nodeType===Node.ELEMENT_NODE && excluded.has(root.tagName)) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(update);
    if(root.nodeType===Node.ELEMENT_NODE){
      const elements=[root,...root.querySelectorAll('[placeholder],[aria-label],[title],[alt]')];
      for(const el of elements){
        for(const attr of ['placeholder','aria-label','title','alt']){
          if(el.hasAttribute(attr)){
            const old=el.getAttribute(attr),next=translate(old);
            if(old!==next)el.setAttribute(attr,next);
          }
        }
      }
    }
  }
  update(document.body);
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')update(record.target);
      else if(record.type==='childList')record.addedNodes.forEach(update);
    }
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  const oldAlert=window.alert.bind(window),oldConfirm=window.confirm.bind(window);
  window.alert=message=>oldAlert(translate(String(message)));
  window.confirm=message=>oldConfirm(translate(String(message)));
})();
