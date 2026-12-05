// Dive transition: Snorkel (shallow) or Deep dive before leaving the page
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function isDeep(href){ return /deep-dive\.html$/.test(href); }
  function isCase(href){ return /(kids-emergency|cmu-dining|erebooth|timi|hue|flower2)(-deep-dive)?\.html$/.test(href); }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if(!href || href.charAt(0) === '#' || !isCase(href)) return;
    e.preventDefault();
    var o = document.createElement('div');
    o.className = 'dive-out ' + (isDeep(href) ? 'deep' : 'lite');
    document.body.appendChild(o);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ o.classList.add('on'); }); });
    setTimeout(function(){ window.location.href = href; }, 560);
  });
  // "Back to surface" links scroll to top
  document.querySelectorAll('a[href="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); });
  });
  // bfcache: remove overlay when coming back
  window.addEventListener('pageshow', function(){ document.querySelectorAll('.dive-out').forEach(function(n){ n.remove(); }); });
})();
