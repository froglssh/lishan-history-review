(function(){
  var body=document.body, topbar=document.getElementById('topbar'), bar=document.querySelector('.progress span');
  var drawer=document.getElementById('drawer'), scrim=document.getElementById('scrim'), btn=document.getElementById('menuBtn');
  var toTop=document.getElementById('toTop'), hero=document.querySelector('.hero');

  function openDrawer(o){
    drawer.classList.toggle('open',o); scrim.hidden=!o; btn.setAttribute('aria-expanded',o);
    body.style.overflow=o?'hidden':'';
    if(o){ var a=drawer.querySelector('a.active'); if(a) a.scrollIntoView({block:'center'}); }
  }
  btn.addEventListener('click',function(){openDrawer(!drawer.classList.contains('open'))});
  scrim.addEventListener('click',function(){openDrawer(false)});
  document.getElementById('drawerClose').addEventListener('click',function(){openDrawer(false)});

  var pa=document.querySelector('.pagenav a.active');
  if(pa){var ol=pa.closest('ol'); ol.scrollLeft=pa.offsetLeft-ol.clientWidth/2+pa.offsetWidth/2;}

  var ticking=false;
  function onScroll(){
    var y=window.scrollY, h=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.width=(h>0? Math.min(100,y/h*100):0)+'%';
    if(hero) topbar.classList.toggle('solid', y>hero.offsetHeight-80);
    toTop.classList.toggle('show',y>window.innerHeight*1.2);
    ticking=false;
  }
  window.addEventListener('scroll',function(){ if(!ticking){ticking=true;requestAnimationFrame(onScroll);} },{passive:true});
  window.addEventListener('resize',onScroll);
  onScroll();
  toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

  // lightbox
  var lb=document.getElementById('lightbox'), lbImg=lb.querySelector('img'), lbCap=lb.querySelector('figcaption');
  var imgs=Array.prototype.slice.call(document.querySelectorAll('img[data-zoom]')), cur=-1, lastFocus=null;
  function capFor(img){
    var c=img.closest('figure,.plate-box,.uniform-card,.principal-card,.emblem-card');
    if(!c) return img.alt||'';
    var f=c.querySelector('figcaption,.plate-caption,.uniform-cap,.principal-name');
    if(!f && c.classList.contains('emblem-card')) f=c.querySelector('div > div');
    return f? f.innerHTML : (img.alt||'');
  }
  function show(i){
    cur=(i+imgs.length)%imgs.length; var im=imgs[cur];
    lbImg.src=im.dataset.full||im.currentSrc||im.src; lbImg.alt=im.alt; lbCap.innerHTML=capFor(im);
  }
  function close(){ lb.hidden=true; body.style.overflow=''; lbImg.removeAttribute('src'); if(lastFocus) lastFocus.focus({preventScroll:true}); }
  imgs.forEach(function(im,i){
    im.setAttribute('tabindex','0');
    im.addEventListener('click',function(){ lastFocus=im; show(i); lb.hidden=false; body.style.overflow='hidden'; lb.querySelector('.lb-close').focus(); });
    im.addEventListener('keydown',function(e){ if(e.key==='Enter') im.click(); });
  });
  if(imgs.length<2){ lb.querySelector('.lb-prev').hidden=true; lb.querySelector('.lb-next').hidden=true; }
  lb.querySelector('.lb-close').addEventListener('click',close);
  lb.querySelector('.lb-prev').addEventListener('click',function(){show(cur-1)});
  lb.querySelector('.lb-next').addEventListener('click',function(){show(cur+1)});
  lb.addEventListener('click',function(e){ if(e.target===lb || e.target.tagName==='FIGURE') close(); });
  document.addEventListener('keydown',function(e){
    if(lb.hidden){ if(e.key==='Escape') openDrawer(false); return; }
    if(e.key==='Escape') close(); else if(e.key==='ArrowLeft') show(cur-1); else if(e.key==='ArrowRight') show(cur+1);
  });
  var sx=null; lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){ if(sx===null) return; var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>50) show(cur+(dx<0?1:-1)); sx=null; });
})();
