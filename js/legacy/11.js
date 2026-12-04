(()=>{
 // All payment screens use the same 828 × 1792 coordinate system as the app.
 // Mounting this screen directly under <body> bypasses the phone's .471 scale.
 const review=document.getElementById('demoPayScreen');
 const app=document.getElementById('app');
 if(review&&app&&review.parentElement!==app)app.appendChild(review);
 if(review)review.style.zIndex='110';
})();
