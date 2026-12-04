addEventListener("DOMContentLoaded",function(){
  var html=document.documentElement, body=document.body;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desk=function(){return innerWidth>=900;};
  var AR='٠١٢٣٤٥٦٧٨٩', ar=function(n){return document.documentElement.lang==='en'?String(n):String(n).replace(/\\d/g,function(d){return AR[d];});};
  var tr=document.querySelectorAll('[data-en]'), lngBtn=document.getElementById('lng');
  tr.forEach(function(el){el._ar=el.innerHTML;});
  var TITLE={ar:document.title,en:body.getAttribute('data-title-en')||'Dr. Essam Shaker — Microscopic Endodontist'};
  function fit(){
    document.querySelectorAll('[data-fit]').forEach(function(el){
      if(!el.offsetWidth)return;
      var f=+el.dataset.fit.split(',')[desk()?1:0];
      var scope=el.parentElement&&el.parentElement.closest('section,footer');
      var target=(scope||body).clientWidth*f;
      el.style.fontSize='100px';
      el.style.fontSize=(100*target/el.offsetWidth)+'px';
      el.classList.add('ok');
    });
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  function setLang(l,save){
    var en=l==='en';
    html.lang=l;html.dir=en?'ltr':'rtl';
    tr.forEach(function(el){el.innerHTML=en?el.dataset.en:el._ar;});
    document.title=TITLE[l];
    if(lngBtn){lngBtn.textContent=en?'عربي':'EN';lngBtn.setAttribute('lang',en?'ar':'en');lngBtn.setAttribute('aria-label',en?'العربية':'English');}
    document.querySelectorAll('[data-count].done').forEach(function(c){c.textContent=ar(c.dataset.count);});
    if(save){try{localStorage.setItem('lang',l);}catch(e){}}
    if(document.fonts)document.fonts.ready.then(fit);else fit();
  }
  if(lngBtn)lngBtn.addEventListener('click',function(){setLang(html.lang==='en'?'ar':'en',true);});
  var startLang=/[?&]lang=en/.test(location.search)?'en':null;
  if(!startLang){try{startLang=localStorage.getItem('lang');}catch(e){}}
  if(startLang==='en')setLang('en',false);
  fit();
  if(document.fonts)document.fonts.ready.then(fit);
  setTimeout(function(){document.querySelectorAll('.fit').forEach(function(e){e.classList.add('ok');});},1500);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(fit,150);});
  window.__doctorPortfolioLenis=null;

  var hd=document.getElementById('hd'),bb=document.getElementById('bb');
  var hero=document.querySelector('.hero'),foot=document.querySelector('.foot'),last=0;
  function onScroll(){
    var y=window.scrollY||window.pageYOffset||0,heroH=hero?hero.offsetHeight:0;
    if(hd){
      hd.classList.toggle('solid',y>40);
      hd.classList.toggle('hide',heroH>0&&y>heroH*.6&&y>last&&!html.classList.contains('menu-open'));
    }
    var nearEnd=foot?(y+innerHeight>document.documentElement.scrollHeight-foot.offsetHeight-120):false;
    if(bb)bb.classList.toggle('show',y>(heroH>0?heroH*.75:40)&&!nearEnd);
    last=y;
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  if('IntersectionObserver'in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{rootMargin:'0px 0px -10% 0px'});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
    var co=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        co.unobserve(e.target);
        var el=e.target,to=+el.dataset.count,t0=null;
        el.classList.add('done');
        if(reduce){el.textContent=ar(to);return;}
        (function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400);el.textContent=ar(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(step);})(performance.now());
      });
    },{threshold:.6});
    document.querySelectorAll('[data-count]').forEach(function(el){el.textContent=ar(0);co.observe(el);});
  }else{
    document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in');});
    document.querySelectorAll('[data-count]').forEach(function(el){el.textContent=ar(+el.dataset.count);});
  }

  if(window.gsap&&window.ScrollTrigger&&!reduce){
    gsap.registerPlugin(ScrollTrigger);
    var mm=gsap.matchMedia();
    if(hero&&document.querySelector('.mast')){
      gsap.to('.mast',{yPercent:35,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    }
    if(document.querySelector('#frw')&&document.querySelector('#frcp')&&document.querySelector('#fgt')&&document.querySelector('#robe')){
      mm.add('(min-width: 900px)',function(){
        var tl=gsap.timeline({scrollTrigger:{trigger:'#frw',start:'top top',end:'bottom bottom',scrub:true}});
        tl.fromTo('#fgt',{scale:.72,opacity:.25},{scale:1,opacity:1,ease:'none'},0)
          .fromTo('#robe',{yPercent:18},{yPercent:0,ease:'none'},0);
      });
      mm.add('(max-width: 899px)',function(){
        gsap.fromTo('#fgt',{scale:.8,opacity:.3},{scale:1,opacity:1,ease:'none',scrollTrigger:{trigger:'#frcp',start:'top 85%',end:'top 15%',scrub:true}});
        gsap.fromTo('#robe',{yPercent:14},{yPercent:0,ease:'none',scrollTrigger:{trigger:'#frcp',start:'top bottom',end:'top top',scrub:true}});
      });
    }
    var items=gsap.utils.toArray('.ti');
    if(items.length&&document.querySelector('#tl')&&document.querySelector('#tlf')){
      mm.add('(min-width: 900px)',function(){
        gsap.to('#tlf',{scaleX:1,ease:'none',scrollTrigger:{trigger:'#tl',start:'top 75%',end:'bottom 45%',scrub:.5,
          onUpdate:function(s){items.forEach(function(it,i){it.classList.toggle('on',s.progress>=i/(items.length-1)-.02);});}}});
      });
      mm.add('(max-width: 899px)',function(){
        gsap.to('#tlf',{scaleY:1,ease:'none',scrollTrigger:{trigger:'#tl',start:'top 70%',end:'bottom 60%',scrub:.5,
          onUpdate:function(s){items.forEach(function(it,i){it.classList.toggle('on',s.progress>=i/(items.length-1)-.02);});}}});
      });
      items.forEach(function(it,i){gsap.from(it,{opacity:0,y:24,duration:.8,ease:'power3.out',delay:(i%6)*.05,scrollTrigger:{trigger:it,start:'top 88%'}});});
    }
    if(document.querySelector('#fbig')&&document.querySelector('.fbig')){
      gsap.fromTo('#fbig',{yPercent:100,backgroundPosition:'100% 0'},{yPercent:0,backgroundPosition:'0% 0',ease:'power2.out',scrollTrigger:{trigger:'.fbig',start:'top bottom',end:'bottom bottom',scrub:.8}});
    }
  }else{
    document.querySelectorAll('.ti').forEach(function(it){it.classList.add('on');});
    var f=document.getElementById('tlf');if(f)f.style.transform='none';
    ['.mast','#fgt','#robe','#fbig'].forEach(function(selector){
      var el=document.querySelector(selector);if(!el)return;
      el.style.removeProperty('transform');el.style.removeProperty('translate');el.style.removeProperty('rotate');el.style.removeProperty('scale');el.style.removeProperty('opacity');
    });
    var footerName=document.getElementById('fbig');if(footerName)footerName.style.backgroundPosition='0% 0';
  }
});