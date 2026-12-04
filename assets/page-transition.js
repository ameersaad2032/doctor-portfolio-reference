(function(){
  var body=document.body,root=document.documentElement;
  var menuButton=document.getElementById('mb');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page=body.getAttribute('data-page');
  document.querySelectorAll('[data-nav]').forEach(function(link){
    if(link.getAttribute('data-nav')===page)link.setAttribute('aria-current','page');
  });
  document.addEventListener('click',function(event){
    var link=event.target&&event.target.closest?event.target.closest('a[data-page-transition]'):null;
    if(!link||event.defaultPrevented||reduce)return;
    if(link.target==='_blank'||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
    var url;try{url=new URL(link.href,location.href);}catch(e){return;}
    if(url.origin!==location.origin||url.pathname===location.pathname)return;
    event.preventDefault();
    root.classList.remove('menu-open');
    if(menuButton)menuButton.setAttribute('aria-expanded','false');
    body.classList.add('page-leaving');
    window.setTimeout(function(){location.href=url.href;},360);
  },true);
  window.addEventListener('pageshow',function(){body.classList.remove('page-leaving');root.classList.remove('menu-open');if(menuButton)menuButton.setAttribute('aria-expanded','false');});
})();