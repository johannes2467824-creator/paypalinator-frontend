(()=>{
 const nav=document.getElementById('bottomNav');
 const money=document.getElementById('moneyScreen');
 const settings=document.getElementById('spPage');
 const pay=document.getElementById('demoPayScreen');
 if(!nav||!money||!settings||!pay)return;
 function syncNav(){
  const blocked=['open','loading','ready','leaving'].some(c=>money.classList.contains(c)) || settings.classList.contains('open') || pay.classList.contains('active');
  if(!blocked){nav.style.removeProperty('display');nav.style.removeProperty('visibility');nav.style.removeProperty('pointer-events')}
 }
 const observer=new MutationObserver(syncNav);
 for(const el of [money,settings,pay])observer.observe(el,{attributes:true,attributeFilter:['class']});
 syncNav();
})();
