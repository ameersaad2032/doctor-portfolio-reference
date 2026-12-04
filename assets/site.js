(function(){
  var root=document.documentElement, body=document.body;
  var menu=document.querySelector('.menu-toggle'), mobile=document.querySelector('.mobile-nav');
  var langBtn=document.querySelector('.lang-toggle');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setLanguage(lang,save){
    var en=lang==='en';
    root.lang=en?'en':'ar';root.dir=en?'ltr':'rtl';
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(!el.dataset.ar)el.dataset.ar=el.innerHTML;
      el.innerHTML=en?el.dataset.en:el.dataset.ar;
    });
    if(langBtn){langBtn.textContent=en?'عربي':'EN';langBtn.setAttribute('aria-label',en?'Switch to Arabic':'Switch to English');}
    var title=en?body.dataset.titleEn:body.dataset.titleAr;
    if(title)document.title=title;
    if(save){try{localStorage.setItem('doctor-site-language',lang)}catch(e){}}
  }
  var preferred=null;try{preferred=localStorage.getItem('doctor-site-language')}catch(e){}
  if(preferred==='en')setLanguage('en',false);
  if(langBtn)langBtn.addEventListener('click',function(){setLanguage(root.lang==='en'?'ar':'en',true)});
  function closeMenu(){if(menu)menu.setAttribute('aria-expanded','false');if(mobile)mobile.classList.remove('open');}
  if(menu)menu.addEventListener('click',function(){var open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));if(mobile)mobile.classList.toggle('open',open)});
  document.addEventListener('click',function(e){
    var link=e.target.closest('a');
    if(!link)return;
    if(link.closest('.mobile-nav'))closeMenu();
    if(!link.hasAttribute('data-transition')||reduce)return;
    if(link.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var url;try{url=new URL(link.href,location.href)}catch(err){return}
    if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash)return;
    e.preventDefault();body.classList.add('leaving');
    window.setTimeout(function(){location.href=url.href},260);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
  window.addEventListener('pageshow',function(){body.classList.remove('leaving');closeMenu()});
  var page=body.dataset.page;
  document.querySelectorAll('[data-nav]').forEach(function(a){if(a.dataset.nav===page)a.setAttribute('aria-current','page')});
  var reveal=document.querySelectorAll('.reveal');
  if(reduce||!('IntersectionObserver'in window)){reveal.forEach(function(el){el.classList.add('visible')})}
  else{
    var io=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target)}})},{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    reveal.forEach(function(el){io.observe(el)});
  }
})();