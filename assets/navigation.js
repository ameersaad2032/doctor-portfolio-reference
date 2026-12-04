(function(){
  var root=document.documentElement,header=document.getElementById('hd'),menuButton=document.getElementById('mb');
  function closeMenu(){root.classList.remove('menu-open');if(menuButton)menuButton.setAttribute('aria-expanded','false');}
  if(menuButton){
    menuButton.type='button';menuButton.setAttribute('aria-controls','ov');menuButton.setAttribute('aria-expanded','false');
    menuButton.addEventListener('click',function(event){
      event.preventDefault();var opened=!root.classList.contains('menu-open');
      root.classList.toggle('menu-open',opened);menuButton.setAttribute('aria-expanded',String(opened));
    });
  }
  document.addEventListener('click',function(event){
    var link=event.target&&event.target.closest?event.target.closest('.hd nav a,.ov a,.hd .bk,.bb a,.nm'):null;
    if(!link)return;
    var href=link.getAttribute('href')||'';
    if(href.length<2||href.charAt(0)!=='#')return;
    var target=document.getElementById(href.slice(1));if(!target)return;
    event.preventDefault();closeMenu();
    var offset=href==='#top'?0:((header&&header.offsetHeight)||0)+12;
    var top=Math.max(0,window.pageYOffset+target.getBoundingClientRect().top-offset);
    window.scrollTo({top:top,behavior:'smooth'});
    if(window.history&&window.history.replaceState)window.history.replaceState(null,'',href);
  },true);
  document.addEventListener('keydown',function(event){if(event.key==='Escape')closeMenu();});
})();