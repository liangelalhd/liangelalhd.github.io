(function(){
  /* ---------- Welcome to my sketchbook (once per visit) ---------- */
  var wel = document.getElementById('welcome');
  if(wel && !document.documentElement.classList.contains('seen')){
    try{ sessionStorage.setItem('aw-seen','1'); }catch(e){}
    setTimeout(function(){ wel.classList.add('out'); setTimeout(function(){ wel.remove(); }, 850); }, 2000);
    wel.addEventListener('click', function(){ wel.classList.add('out'); setTimeout(function(){ wel.remove(); }, 850); });
  }
  /* ---------- Highlighter draws in when the big CTA scrolls into view ---------- */
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }); }, {threshold:.6});
    document.querySelectorAll('.cta').forEach(function(c){ io.observe(c); });
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Page transition: Take-out (quick) or Coffee break (slow pour) ---------- */
  function isLong(href){ return /(deep-dive|timi|hue|flower2)\.html$/.test(href); }
  function isCase(href){ return /(kids-emergency|cmu-dining|erebooth|timi|hue|flower2)(-deep-dive)?\.html$/.test(href); }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if(!href || href.charAt(0) === '#' || !isCase(href)) return;
    e.preventDefault();
    var o = document.createElement('div');
    o.className = 'dive-out ' + (isLong(href) ? 'deep' : 'lite');
    document.body.appendChild(o);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ o.classList.add('on'); }); });
    setTimeout(function(){ window.location.href = href; }, isLong(href) ? 620 : 420);
  });
  document.querySelectorAll('a[href="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); });
  });
  window.addEventListener('pageshow', function(){ document.querySelectorAll('.dive-out').forEach(function(n){ n.remove(); }); });

  /* ---------- Click-to-zoom image viewer ---------- */
  (function(){
    var path = location.pathname;
    if(!/(kids-emergency|cmu-dining|erebooth|timi|hue|flower2|about)(-deep-dive)?\.html$/.test(path)) return;
    var spreads = /(timi|hue|flower2)\.html$/.test(path);
    var st = document.createElement('style');
    st.textContent =
      '.zm{position:relative;cursor:zoom-in}' +
      '.zm-badge{position:absolute;right:12px;top:12px;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(14,14,14,.78);color:#F4F3EF;font:500 12px/1 Geist,Helvetica,Arial,sans-serif;pointer-events:none;opacity:0;transition:opacity .2s}' +
      '.zm:hover .zm-badge,.zm.always .zm-badge{opacity:1}' +
      '.lb{position:fixed;inset:0;z-index:10001;background:rgba(14,14,14,.95);overflow:hidden;opacity:0;transition:opacity .2s;touch-action:none;user-select:none}' +
      '.lb.on{opacity:1}' +
      '.lb img{position:absolute;left:0;top:0;transform-origin:0 0;-webkit-user-drag:none;max-width:none}' +
      '.lb-bar{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(244,243,239,.12);backdrop-filter:blur(6px);color:#F4F3EF;font:500 13px/1 Geist,Helvetica,Arial,sans-serif}' +
      '.lb-bar button{all:unset;display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:36px;padding:0 10px;border-radius:999px;font:500 15px/1 Geist,Helvetica,Arial,sans-serif;color:#F4F3EF}' +
      '.lb-bar button:hover{background:rgba(244,243,239,.16)}' +
      '.lb-bar .lb-n{padding:0 8px;opacity:.75;font-family:"Geist Mono",monospace;font-size:12px}' +
      '.lb-x{all:unset;position:absolute;right:20px;top:20px;width:40px;height:40px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:rgba(244,243,239,.12);color:#F4F3EF;font:400 22px/1 Geist,Helvetica,Arial,sans-serif}' +
      '.lb-hint{position:absolute;left:50%;top:22px;transform:translateX(-50%);color:rgba(244,243,239,.7);font:400 13px/1.4 Geist,Helvetica,Arial,sans-serif;white-space:nowrap}' +
      'html.lb-open,html.lb-open body{overflow:hidden}' +
      'html.ringcur .lb,html.ringcur .lb *{cursor:grab !important}html.ringcur .lb.drag,html.ringcur .lb.drag *{cursor:grabbing !important}html.ringcur .lb button,html.ringcur .lb-x{cursor:pointer !important}';
    document.head.appendChild(st);
    var imgs = Array.prototype.filter.call(document.querySelectorAll('figure img'), function(im){ return !im.closest('a') && !im.closest('.sticker') && !im.closest('.swap'); });
    if(!imgs.length) return;
    imgs.forEach(function(im, i){
      var f = im.parentNode, wrap = document.createElement('span');
      wrap.className = 'zm' + (spreads ? ' always' : '');
      wrap.style.display = 'block';
      f.insertBefore(wrap, im); wrap.appendChild(im);
      var b = document.createElement('span'); b.className = 'zm-badge'; b.textContent = '⤢ Click to zoom'; wrap.appendChild(b);
      wrap.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); open(i); });
    });
    var lb, pic, nEl, idx = 0, s = 1, fit = 1, tx = 0, ty = 0;
    function build(){
      lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-label','Image viewer');
      lb.innerHTML = '<img alt=""><div class="lb-hint">Scroll or pinch to zoom · drag to move · Esc to close</div><button class="lb-x" aria-label="Close">×</button>' +
        '<div class="lb-bar"><button data-a="prev" aria-label="Previous image">←</button><button data-a="out" aria-label="Zoom out">−</button><span class="lb-n"></span><button data-a="in" aria-label="Zoom in">+</button><button data-a="fit">Fit</button><button data-a="next" aria-label="Next image">→</button></div>';
      document.body.appendChild(lb);
      pic = lb.querySelector('img'); nEl = lb.querySelector('.lb-n');
      lb.querySelector('.lb-x').addEventListener('click', close);
      lb.querySelector('.lb-bar').addEventListener('click', function(e){
        var a = e.target.closest('button'); if(!a) return; e.stopPropagation(); a = a.getAttribute('data-a');
        if(a === 'prev') show(idx - 1); else if(a === 'next') show(idx + 1);
        else if(a === 'in') zoomAt(innerWidth/2, innerHeight/2, s*1.5); else if(a === 'out') zoomAt(innerWidth/2, innerHeight/2, s/1.5);
        else if(a === 'fit') reset();
      });
      lb.addEventListener('wheel', function(e){ e.preventDefault(); zoomAt(e.clientX, e.clientY, s * Math.exp(-e.deltaY * 0.0022)); }, {passive:false});
      var ptrs = {}, start = null, moved = false, pinch = null, downT = null;
      lb.addEventListener('pointerdown', function(e){
        if(e.target.closest('button')) return;
        downT = e.target; lb.setPointerCapture(e.pointerId); ptrs[e.pointerId] = {x:e.clientX, y:e.clientY};
        var ids = Object.keys(ptrs);
        if(ids.length === 1){ start = {x:e.clientX, y:e.clientY, tx:tx, ty:ty}; moved = false; lb.classList.add('drag'); }
        if(ids.length === 2){ var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = {d:Math.hypot(a.x-b.x, a.y-b.y), s:s}; }
      });
      lb.addEventListener('pointermove', function(e){
        if(!ptrs[e.pointerId]) return; ptrs[e.pointerId] = {x:e.clientX, y:e.clientY};
        var ids = Object.keys(ptrs);
        if(ids.length === 2 && pinch){ var a = ptrs[ids[0]], b = ptrs[ids[1]]; moved = true;
          zoomAt((a.x+b.x)/2, (a.y+b.y)/2, pinch.s * Math.hypot(a.x-b.x, a.y-b.y) / pinch.d); return; }
        if(start){ var dx = e.clientX - start.x, dy = e.clientY - start.y; if(Math.abs(dx) + Math.abs(dy) > 4) moved = true;
          tx = start.tx + dx; ty = start.ty + dy; apply(); }
      });
      function up(e){
        var was = ptrs[e.pointerId]; delete ptrs[e.pointerId]; lb.classList.remove('drag');
        if(Object.keys(ptrs).length < 2) pinch = null;
        if(!Object.keys(ptrs).length){
          if(was && !moved){
            if(downT !== pic && s <= fit * 1.01){ close(); }
            else if(s <= fit * 1.01) zoomAt(e.clientX, e.clientY, Math.min(fit * 2.5, maxS()));
            else reset();
          }
          start = null;
        }
      }
      lb.addEventListener('pointerup', up); lb.addEventListener('pointercancel', up);
    }
    function maxS(){ return Math.max(fit * 4, 1.5); }
    function apply(){
      var w = pic.naturalWidth * s, h = pic.naturalHeight * s, W = innerWidth, H = innerHeight;
      if(w <= W) tx = (W - w) / 2; else tx = Math.min(0, Math.max(W - w, tx));
      if(h <= H) ty = (H - h) / 2; else ty = Math.min(0, Math.max(H - h, ty));
      pic.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      nEl.textContent = (idx + 1) + ' / ' + imgs.length + ' · ' + Math.round(s / fit * 100) + '%';
    }
    function zoomAt(px, py, ns){ ns = Math.max(fit, Math.min(maxS(), ns)); tx = px - (px - tx) * ns / s; ty = py - (py - ty) * ns / s; s = ns; apply(); }
    function reset(){ fit = Math.min(innerWidth * 0.94 / pic.naturalWidth, (innerHeight - 110) / pic.naturalHeight); s = fit; tx = ty = 0; apply(); }
    function show(i){
      idx = (i + imgs.length) % imgs.length; var src = imgs[idx].currentSrc || imgs[idx].src;
      pic.alt = imgs[idx].alt || '';
      pic.onload = reset; pic.src = src; if(pic.complete && pic.naturalWidth) reset();
    }
    function onKey(e){
      if(e.key === 'Escape') close(); else if(e.key === 'ArrowRight') show(idx + 1); else if(e.key === 'ArrowLeft') show(idx - 1);
      else if(e.key === '+' || e.key === '=') zoomAt(innerWidth/2, innerHeight/2, s*1.5); else if(e.key === '-') zoomAt(innerWidth/2, innerHeight/2, s/1.5);
      else if(e.key === '0') reset();
    }
    function open(i){
      if(!lb) build();
      document.documentElement.classList.add('lb-open'); lb.style.display = 'block'; show(i);
      requestAnimationFrame(function(){ lb.classList.add('on'); });
      document.addEventListener('keydown', onKey); window.addEventListener('resize', reset);
    }
    function close(){
      lb.classList.remove('on'); document.documentElement.classList.remove('lb-open');
      document.removeEventListener('keydown', onKey); window.removeEventListener('resize', reset);
      setTimeout(function(){ lb.style.display = 'none'; }, 200);
    }
  })();

  if(!fine) return;

  /* ---------- Dot + trailing ring cursor ---------- */
  document.documentElement.classList.add('ringcur');
  var dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cur-dot'; ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
  dot.setAttribute('aria-hidden','true'); ring.setAttribute('aria-hidden','true');
  document.body.appendChild(ring); document.body.appendChild(dot);
  var lbl = ring.firstChild, mx = -100, my = -100, rx = -100, ry = -100, state = '', shown = false;
  function stateFor(t){
    if(!t || !t.closest) return '';
    if(t.closest('.lb')) return 'off';
    if(t.closest('.zm')) return 'zoom';
    if(t.closest('a[href], button, .cta')) return 'link';
    return '';
  }
  document.addEventListener('mousemove', function(e){
    mx = e.clientX; my = e.clientY;
    if(!shown){ rx = mx; ry = my; shown = true; dot.style.opacity = ring.style.opacity = ''; }
    var s = stateFor(e.target);
    if(s !== state){ state = s; ring.className = 'cur-ring' + (s ? ' is-' + s : ''); dot.className = 'cur-dot' + (s ? ' is-' + s : '');
      lbl.textContent = s === 'view' ? 'View' : (s === 'zoom' ? 'Zoom' : ''); }
  });
  document.addEventListener('mousedown', function(){ ring.classList.add('down'); });
  document.addEventListener('mouseup', function(){ ring.classList.remove('down'); });
  document.addEventListener('mouseleave', function(){ shown = false; dot.style.opacity = ring.style.opacity = '0'; });
  document.querySelectorAll('iframe').forEach(function(f){
    f.addEventListener('mouseenter', function(){ shown = false; dot.style.opacity = ring.style.opacity = '0'; });
  });
  (function loop(){
    var k = reduce ? 1 : 0.2;
    rx += (mx - rx) * k; ry += (my - ry) * k;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    requestAnimationFrame(loop);
  })();

})();

/* ---------- Homepage: dot paper that clears behind text ---------- */
(function(){
  var hero = document.querySelector('.hero');
  if(!hero) return;
  var cv = document.createElement('canvas');
  cv.className = 'hero-dots'; cv.setAttribute('aria-hidden','true');
  hero.insertBefore(cv, hero.firstChild);
  document.documentElement.classList.add('js-dots');
  var ctx = cv.getContext('2d'), G = 24, BASE = .09, HOT = .32, R = 160, PAD = 8, FEATHER = 14;
  var W = 0, H = 0, ox = 0, oy = 0, boxes = [], mx = -9999, my = -9999, raf = 0;
  function measure(){
    var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    W = r.width; H = r.height; ox = r.left; oy = r.top;
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    boxes = [];
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, rg = document.createRange();
    while((n = walk.nextNode())){
      if(!n.nodeValue.trim()) continue;
      rg.selectNodeContents(n);
      var rs = rg.getClientRects();
      for(var i=0;i<rs.length;i++){
        var b = rs[i];
        if(b.bottom < oy || b.top > oy+H || !b.width) continue;
        boxes.push([b.left-ox-PAD, b.top-oy-PAD, b.right-ox+PAD, b.bottom-oy+PAD]);
      }
    }
    draw();
  }
  function textFade(x,y){
    var m = 1;
    for(var i=0;i<boxes.length;i++){
      var b = boxes[i];
      var dx = Math.max(b[0]-x, 0, x-b[2]), dy = Math.max(b[1]-y, 0, y-b[3]);
      if(dx > FEATHER || dy > FEATHER) continue;
      var d = Math.sqrt(dx*dx+dy*dy);
      if(d === 0) return 0;
      if(d < FEATHER) m = Math.min(m, d/FEATHER);
    }
    return m;
  }
  function draw(){
    raf = 0;
    ctx.clearRect(0,0,W,H);
    var lx = mx-ox, ly = my-oy, fadeStart = H*.45;
    for(var y = G/2; y < H; y += G){
      var vf = y < fadeStart ? 1 : Math.max(0, 1-(y-fadeStart)/(H-fadeStart));
      if(!vf) continue;
      for(var x = (W/2)%G; x < W; x += G){
        var t = textFade(x,y); if(!t) continue;
        var dx = x-lx, dy = y-ly, d = Math.sqrt(dx*dx+dy*dy);
        var h = d < R ? 1-d/R : 0;
        var a = (BASE + (HOT-BASE)*h*h) * vf * t;
        if(a < .01) continue;
        ctx.fillStyle = 'rgba(14,14,14,'+a.toFixed(3)+')';
        ctx.beginPath(); ctx.arc(x, y, 1 + .3*h, 0, 6.2832); ctx.fill();
      }
    }
  }
  function queue(){ if(!raf) raf = requestAnimationFrame(draw); }
  document.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; var r = cv.getBoundingClientRect(); ox = r.left; oy = r.top; queue(); });
  window.addEventListener('scroll', function(){ var r = cv.getBoundingClientRect(); oy = r.top; ox = r.left; queue(); }, {passive:true});
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();
