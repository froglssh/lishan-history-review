(function(){
  var root=document.documentElement, KEY='lsh-fs', steps=[90,100,112,125,140,160];
  function cur(){var v=+localStorage.getItem(KEY);return steps.indexOf(v)>=0?v:100}
  function apply(v){root.style.fontSize=v===100?'':v+'%';try{localStorage.setItem(KEY,v)}catch(e){}}
  apply(cur());
  var row=document.querySelector('.tb-row'), menu=document.getElementById('menuBtn');
  if(!row||!menu) return;
  var ic={
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    full:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
    exit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>'};
  var box=document.createElement('div'); box.className='tb-tools';
  box.innerHTML='<button class="tb-tool fs-btn" id="fsDown" aria-label="字體縮小" title="字體縮小"><span class="fa">A</span><span class="fs">−</span></button>'+
    '<button class="tb-tool fs-btn" id="fsUp" aria-label="字體放大" title="字體放大"><span class="fa">A</span><span class="fs">＋</span></button>'+
    '<button class="tb-tool" id="fullBtn" aria-label="全螢幕" title="全螢幕投影">'+ic.full+'<span class="tl">全螢幕</span></button>'+
    '<button class="tb-tool" id="searchBtn" aria-label="搜尋" title="搜尋全書">'+ic.search+'<span class="tl">搜尋</span></button>';
  row.insertBefore(box,menu);
  document.getElementById('fsDown').onclick=function(){var i=steps.indexOf(cur());if(i>0)apply(steps[i-1])};
  document.getElementById('fsUp').onclick=function(){var i=steps.indexOf(cur());if(i<steps.length-1)apply(steps[i+1])};
  // fullscreen
  var fb=document.getElementById('fullBtn');
  var canFS=document.fullscreenEnabled||document.webkitFullscreenEnabled;
  if(!canFS){fb.hidden=true}
  function isFS(){return document.fullscreenElement||document.webkitFullscreenElement}
  fb.onclick=function(){
    if(isFS()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
    else{(root.requestFullscreen||root.webkitRequestFullscreen).call(root)}
  };
  function fsChange(){var on=!!isFS();fb.innerHTML=(on?ic.exit:ic.full)+'<span class="tl">'+(on?'離開全螢幕':'全螢幕')+'</span>';fb.setAttribute('aria-label',on?'離開全螢幕':'全螢幕')}
  document.addEventListener('fullscreenchange',fsChange);document.addEventListener('webkitfullscreenchange',fsChange);
  // search panel
  var sp=document.createElement('div'); sp.className='search-panel'; sp.hidden=true; sp.setAttribute('role','dialog'); sp.setAttribute('aria-label','搜尋全書');
  sp.innerHTML='<div class="sp-box"><div class="sp-head"><input type="search" id="spIn" placeholder="輸入關鍵字，例如：鄭顯三、校名、生態池" autocomplete="off"><button id="spClose" aria-label="關閉">×</button></div><div class="sp-count" id="spCount">可搜尋全書內文、圖說與表格</div><ol class="sp-list" id="spList"></ol></div>';
  document.body.appendChild(sp);
  var inp=sp.querySelector('#spIn'), list=sp.querySelector('#spList'), cnt=sp.querySelector('#spCount'), loaded=false;
  function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function load(cb){if(window.LSH_INDEX){cb();return}var s=document.createElement('script');s.src='assets/search-index.js?v=20261206e';s.onload=cb;document.head.appendChild(s)}
  function run(){
    var q=inp.value.trim(); list.innerHTML='';
    if(!q){cnt.textContent='可搜尋全書內文、圖說與表格';return}
    var ql=q.toLowerCase(), out=[], total=0;
    (window.LSH_INDEX||[]).forEach(function(pg){pg.b.forEach(function(t){var i=t.toLowerCase().indexOf(ql);if(i<0)return;total++;if(out.length<80){
      var a=Math.max(0,i-28), z=Math.min(t.length,i+q.length+46);
      out.push('<li><a href="'+pg.p+'?q='+encodeURIComponent(q)+'"><span class="sp-t">'+esc(pg.t)+'</span><span class="sp-x">'+(a>0?'…':'')+esc(t.slice(a,i))+'<mark class="hit">'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length,z))+(z<t.length?'…':'')+'</span></a></li>')}})});
    cnt.textContent=total?('找到 '+total+' 處'+(total>80?'（列出前 80 處）':'')+'，點選即跳到該頁並標示'):'找不到「'+q+'」';
    list.innerHTML=out.join('');
  }
  var tm; inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,150)});
  function openSP(){sp.hidden=false;document.body.style.overflow='hidden';load(function(){loaded=true;run()});setTimeout(function(){inp.focus()},30)}
  function closeSP(){sp.hidden=true;document.body.style.overflow=''}
  document.getElementById('searchBtn').onclick=openSP;
  sp.querySelector('#spClose').onclick=closeSP;
  sp.addEventListener('click',function(e){if(e.target===sp)closeSP()});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!sp.hidden)closeSP();
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSP()}
  });
  // highlight ?q= on this page
  var q=new URLSearchParams(location.search).get('q');
  if(q){
    var main=document.getElementById('main')||document.body, ql=q.toLowerCase(), marks=[];
    var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.nodeValue.toLowerCase().indexOf(ql)>=0&&!n.parentNode.closest('script,style')?1:3}});
    var nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    nodes.forEach(function(n){var t=n.nodeValue,tl=t.toLowerCase(),f=document.createDocumentFragment(),p=0,i;
      while((i=tl.indexOf(ql,p))>=0){f.appendChild(document.createTextNode(t.slice(p,i)));var m=document.createElement('mark');m.className='hit';m.textContent=t.slice(i,i+q.length);f.appendChild(m);marks.push(m);p=i+q.length}
      f.appendChild(document.createTextNode(t.slice(p)));n.parentNode.replaceChild(f,n)});
    if(marks.length){
      var bar=document.createElement('div');bar.className='hit-bar';bar.innerHTML='<span>「'+esc(q)+'」<span id="hbN" class="hb-n">1</span>／'+marks.length+'</span><button id="hbP" aria-label="上一個">↑</button><button id="hbX" aria-label="下一個">↓</button><button id="hbC" aria-label="關閉標示">×</button>';
      document.body.appendChild(bar); var k=0;
      function go(j){marks[k].classList.remove('cur');k=(j+marks.length)%marks.length;marks[k].classList.add('cur');marks[k].scrollIntoView({block:'center'});bar.querySelector('#hbN').textContent=k+1}
      bar.querySelector('#hbP').onclick=function(){go(k-1)};bar.querySelector('#hbX').onclick=function(){go(k+1)};
      bar.querySelector('#hbC').onclick=function(){marks.forEach(function(m){m.classList.remove('hit','cur')});bar.hidden=true;history.replaceState(null,'',location.pathname+location.hash)};
      setTimeout(function(){go(0)},250);
    }
  }
})();
