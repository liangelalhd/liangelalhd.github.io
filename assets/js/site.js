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
      'html.pencil .lb,html.pencil .lb *{cursor:grab !important}html.pencil .lb.drag,html.pencil .lb.drag *{cursor:grabbing !important}html.pencil .lb button,html.pencil .lb-x{cursor:pointer !important}' +
      'html.pencil .zm,html.pencil .zm *{cursor:zoom-in !important}';
    document.head.appendChild(st);
    var imgs = Array.prototype.filter.call(document.querySelectorAll('figure img'), function(im){ return !im.closest('a') && !im.closest('.sticker'); });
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

  /* ---------- Pencil cursor + short graphite stroke ---------- */
  document.documentElement.classList.add('pencil');
  var NS = 'http://www.w3.org/2000/svg';
  var pen = document.createElementNS(NS, 'svg');
  pen.setAttribute('width','22'); pen.setAttribute('height','22'); pen.setAttribute('viewBox','0 0 24 24'); pen.setAttribute('aria-hidden','true');
  pen.setAttribute('style','position:fixed;left:0;top:0;z-index:10000;pointer-events:none;fill:none;stroke:#0E0E0E;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;transform:translate(-60px,-60px)');
  pen.innerHTML = '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>';
  document.body.appendChild(pen);

  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden','true');
  cv.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;pointer-events:none';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = window.devicePixelRatio || 1;
  function size(){ W = window.innerWidth; H = window.innerHeight; cv.width = W*dpr; cv.height = H*dpr; cv.style.width = W+'px'; cv.style.height = H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0); }
  size(); window.addEventListener('resize', size);

  var TRAIL = false; /* set to true to bring back the graphite stroke */
  var pts = [], LIFE = 240, running = false;
  document.addEventListener('mousemove', function(e){
    pen.style.transform = 'translate(' + (e.clientX - 3.7) + 'px,' + (e.clientY - 18.3) + 'px)';
    if(TRAIL && !reduce){ pts.push({x:e.clientX, y:e.clientY, t:performance.now()}); if(!running){ running = true; requestAnimationFrame(loop); } }
  });
  document.addEventListener('mouseleave', function(){ pen.style.transform = 'translate(-60px,-60px)'; });
  window.addEventListener('scroll', function(){ pts = []; }, {passive:true});
  function rnd(i,k){ var s = Math.sin(i*12.9898 + k*78.233)*43758.5453; return s - Math.floor(s); }
  function loop(){
    var now = performance.now();
    pts = pts.filter(function(p){ return now - p.t < LIFE; });
    ctx.clearRect(0,0,W,H); ctx.lineCap = 'round';
    for(var i=2;i<pts.length;i++){
      var p0=pts[i-2], p1=pts[i-1], p2=pts[i], a = 1 - (now - p2.t)/LIFE;
      var mx1=(p0.x+p1.x)/2, my1=(p0.y+p1.y)/2, mx2=(p1.x+p2.x)/2, my2=(p1.y+p2.y)/2;
      for(var k=0;k<3;k++){
        var o=(rnd(i,k)-.5)*1.3;
        ctx.strokeStyle = 'rgba(55,55,52,' + (a*(.2+rnd(i,k+5)*.25)) + ')';
        ctx.lineWidth = .4 + a*(.5+rnd(i,k+9)*.6);
        ctx.beginPath(); ctx.moveTo(mx1+o,my1-o); ctx.quadraticCurveTo(p1.x+o,p1.y-o,mx2+o,my2-o); ctx.stroke();
      }
    }
    if(pts.length){ requestAnimationFrame(loop); } else { running = false; ctx.clearRect(0,0,W,H); }
  }

  /* ---------- Hand-drawn circle on links and project images ---------- */
  function ringPath(w,h,s,px,py,o,pw){
    var cx=w/2, cy=h/2, rx=w/2+px, ry=h/2+py, N=80, P=[], amp=Math.min(3.5, 1.4 + Math.max(w,h)/300);
    for(var i=0;i<=N*1.1;i++){ var th=-2.4+i/N*Math.PI*2; var wob=amp*Math.sin(2*th+s)+amp*.55*Math.sin(3*th+s*1.7)+o+(i/N)*2.5;
      var c=Math.cos(th), sn=Math.sin(th); var ux=Math.sign(c)*Math.pow(Math.abs(c),pw), uy=Math.sign(sn)*Math.pow(Math.abs(sn),pw);
      P.push([cx+ux*(rx+wob), cy+uy*(ry+wob*.7)]); }
    var d='M'+P[0][0].toFixed(1)+','+P[0][1].toFixed(1);
    for(var j=1;j<P.length-1;j++){ var mx=(P[j][0]+P[j+1][0])/2, my=(P[j][1]+P[j+1][1])/2; d+=' Q'+P[j][0].toFixed(1)+','+P[j][1].toFixed(1)+' '+mx.toFixed(1)+','+my.toFixed(1); }
    return d;
  }
  function target(el){
    if(!el || !el.closest) return null;
    if(el.closest('.cta') || el.closest('#welcome')) return null;
    if(el.closest('.dive')) return el.closest('.media');
    return el.closest('.media') || el.closest('a[href]');
  }
  var current = null;
  function draw(el){
    var r = el.getBoundingClientRect(); if(r.width < 4 || r.height < 4) return;
    var big = el.classList.contains('media') || r.height > 120;
    var px = big ? 14 : 12, py = big ? 14 : 8, s = Math.random()*6.28;
    var svg = document.createElementNS(NS,'svg');
    svg.setAttribute('class','pen-ring'); svg.setAttribute('aria-hidden','true');
    svg.setAttribute('width', r.width); svg.setAttribute('height', r.height);
    svg.style.left = (r.left + window.scrollX) + 'px'; svg.style.top = (r.top + window.scrollY) + 'px';
    [[0,.7,1.4],[.8,.28,.8],[-.7,.22,.7]].forEach(function(S){
      var p = document.createElementNS(NS,'path'); p.setAttribute('d', ringPath(r.width,r.height,s,px,py,S[0],big?0.32:1));
      p.style.strokeWidth = S[2]; p.style.opacity = S[1]; svg.appendChild(p);
    });
    document.body.appendChild(svg);
    svg.querySelectorAll('path').forEach(function(p){ var L=p.getTotalLength(); p.style.strokeDasharray=L; p.style.strokeDashoffset=reduce?0:L; p.getBoundingClientRect(); p.style.strokeDashoffset=0; });
    return svg;
  }
  document.addEventListener('mouseover', function(e){
    var t = target(e.target);
    if(t === (current && current.el)) return;
    if(current){ var old = current.svg; if(old){ old.style.opacity = 0; setTimeout(function(){ old.remove(); }, 320); } current = null; }
    if(t){ current = {el:t, svg:draw(t)}; }
  });
  window.addEventListener('scroll', function(){
    if(current && current.svg){ var r=current.el.getBoundingClientRect(); current.svg.style.left=(r.left+window.scrollX)+'px'; current.svg.style.top=(r.top+window.scrollY)+'px'; }
  }, {passive:true});
})();
