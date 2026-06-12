/* ============================================================
   VELOTURI · Reserve Allocation — interaction
   ============================================================ */
(function(){
  'use strict';

  var stage = document.getElementById('stage');

  /* ---- entrance ---- */
  function ready(){ stage.classList.add('is-ready'); }
  requestAnimationFrame(function(){ requestAnimationFrame(ready); });
  setTimeout(ready, 220);   /* rAF is throttled in offscreen iframes — safety net */

  /* ---- hero video ---- */
  var heroVid = document.getElementById('heroVid');
  if(heroVid && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var playVid = function(){ var p = heroVid.play(); if(p && p.catch) p.catch(function(){}); };
    playVid();
    heroVid.addEventListener('canplay', playVid, {once:true});
    document.addEventListener('touchstart', playVid, {once:true, passive:true});
    /* Fallback: if progressive streaming stalls (host lacks HTTP range / Content-Length),
       fetch the whole faststart file and play it from a Blob URL instead. */
    setTimeout(function(){
      if(heroVid.readyState < 2){
        fetch('assets/hero-video.mp4')
          .then(function(r){ return r.ok ? r.blob() : Promise.reject(); })
          .then(function(b){ heroVid.src = URL.createObjectURL(b); heroVid.load(); playVid(); })
          .catch(function(){ /* poster (spotlit still) remains as a graceful fallback */ });
      }
    }, 4000);
  }

  /* ---- state ---- */
  function setState(name){
    stage.classList.remove('is-reserve','is-done');
    if(name) stage.classList.add(name);
  }
  function paused(){ return stage.classList.contains('is-reserve') || stage.classList.contains('is-done'); }

  var openBtn  = document.getElementById('openBtn');
  var closeBtn = document.getElementById('closeBtn');
  var form     = document.getElementById('form');

  openBtn.addEventListener('click', function(){
    hideToast();
    setState('is-reserve');
    /* avoid forcing the keyboard open on touch — it pops + scrolls jarringly */
    if(window.matchMedia('(pointer:fine)').matches){
      setTimeout(function(){ var f = document.getElementById('f_name'); if(f) f.focus(); }, 620);
    }
  });
  closeBtn.addEventListener('click', function(){ setState(''); schedule(7000); });

  /* tap the dimmed area outside the sheet/card to dismiss */
  var panel = document.querySelector('.panel');
  if(panel){
    panel.addEventListener('click', function(e){
      if(e.target === panel){ setState(''); schedule(7000); }
    });
  }

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && stage.classList.contains('is-reserve')){ setState(''); schedule(7000); }
  });

  /* ---- custom select (car make) ---- */
  document.querySelectorAll('.sel').forEach(function(sel){
    var btn   = sel.querySelector('.sel__btn');
    var label = sel.querySelector('.sel__btn .lbl');
    var hidden= sel.querySelector('input[type=hidden]');
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var was = sel.classList.contains('open');
      document.querySelectorAll('.sel.open').forEach(function(s){ s.classList.remove('open'); });
      if(!was) sel.classList.add('open');
    });
    sel.querySelectorAll('.sel__opt').forEach(function(opt){
      opt.addEventListener('click', function(){
        var v = opt.getAttribute('data-v');
        label.textContent = v;
        btn.classList.add('has-val');
        if(hidden) hidden.value = v;
        sel.querySelectorAll('.sel__opt').forEach(function(o){ o.classList.remove('active'); });
        opt.classList.add('active');
        sel.classList.remove('open');
        var model = document.getElementById('f_model');
        if(model && v !== 'Prefer not to say') model.focus();
      });
    });
  });
  document.addEventListener('click', function(){
    document.querySelectorAll('.sel.open').forEach(function(s){ s.classList.remove('open'); });
  });

  /* ---- holographic tilt ---- */
  function bindHolo(el){
    var raf = null, nx = .5, ny = .5;
    function apply(){
      raf = null;
      el.style.setProperty('--mx', nx.toFixed(3));
      el.style.setProperty('--my', ny.toFixed(3));
      el.style.setProperty('--rx', ((nx - .5) * 18).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (-(ny - .5) * 18).toFixed(2) + 'deg');
      el.style.setProperty('--ang', (nx * 200).toFixed(1) + 'deg');
    }
    function move(e){
      var r = el.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX);
      var cy = (e.touches ? e.touches[0].clientY : e.clientY);
      nx = Math.min(1, Math.max(0, (cx - r.left) / r.width));
      ny = Math.min(1, Math.max(0, (cy - r.top) / r.height));
      if(!raf) raf = requestAnimationFrame(apply);
    }
    function reset(){
      nx = .5; ny = .5;
      el.style.setProperty('--mx', '.5'); el.style.setProperty('--my', '.5');
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--ang', '0deg');
    }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', reset);
    el.addEventListener('touchmove', function(e){ move(e); }, {passive:true});
    el.addEventListener('touchend', reset);
  }
  document.querySelectorAll('[data-holo]').forEach(bindHolo);

  document.querySelectorAll('[data-holo-idle]').forEach(function(el){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var t0 = performance.now() + Math.random()*1000, live = true;
    el.addEventListener('pointerenter', function(){ live = false; });
    function idle(now){
      if(!live) return;
      var s = (now - t0) / 1000;
      var x = .5 + Math.sin(s * .7) * .32;
      var y = .5 + Math.cos(s * .5) * .22;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
      el.style.setProperty('--rx', ((x - .5) * 18).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (-(y - .5) * 18).toFixed(2) + 'deg');
      el.style.setProperty('--ang', (x * 200).toFixed(1) + 'deg');
      requestAnimationFrame(idle);
    }
    requestAnimationFrame(idle);
  });

  /* ---- validation + submit ---- */
  var nameF = document.getElementById('f_name');
  var mailF = document.getElementById('f_email');
  var MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  function emailOk(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  [nameF, mailF].forEach(function(f){
    f.addEventListener('input', function(){
      f.closest('.field').classList.remove('invalid');
      hideErr();
    });
  });

  /* ----- Klaviyo (client-side, public key) ----- */
  var KLAVIYO_COMPANY_ID = 'XTazBa';
  var KLAVIYO_LIST_ID    = 'XHyiQW';
  var KLAVIYO_REVISION   = '2024-10-15';

  var submitBtn = document.getElementById('submitBtn');
  var formErr   = document.getElementById('formErr');
  function showErr(msg){ if(formErr){ formErr.textContent = msg; formErr.classList.add('show'); } }
  function hideErr(){ if(formErr){ formErr.classList.remove('show'); } }
  function loading(on){ if(submitBtn){ submitBtn.classList.toggle('is-loading', on); } }

  function subscribeKlaviyo(profile){
    var body = {
      data: {
        type: 'subscription',
        attributes: {
          custom_source: 'Reserve Allocation — Landing',
          profile: { data: { type: 'profile', attributes: profile } }
        },
        relationships: { list: { data: { type: 'list', id: KLAVIYO_LIST_ID } } }
      }
    };
    return fetch('https://a.klaviyo.com/client/subscriptions/?company_id=' + KLAVIYO_COMPANY_ID, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'revision': KLAVIYO_REVISION },
      body: JSON.stringify(body)
    });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    hideErr();

    /* honeypot — bots fill the hidden "company" field; silently no-op */
    var hp = form.querySelector('.hp-field');
    if(hp && hp.value){ return; }

    var bad = false;
    if(!nameF.value.trim()){ nameF.closest('.field').classList.add('invalid'); bad = true; }
    if(!emailOk(mailF.value.trim())){ mailF.closest('.field').classList.add('invalid'); bad = true; }
    if(bad){ (nameF.value.trim() ? mailF : nameF).focus(); return; }

    var name  = nameF.value.trim();
    var email = mailF.value.trim();
    var first = name.split(/\s+/)[0];
    var last  = name.split(/\s+/).slice(1).join(' ');
    var make  = (document.querySelector('#sel_make input[name=make]') || {}).value || '';
    var model = (document.getElementById('f_model') || {}).value || '';

    /* reservation reference — deterministic from email */
    var seed = 0, k = email.toLowerCase();
    for(var i=0;i<k.length;i++){ seed = (seed*31 + k.charCodeAt(i)) >>> 0; }
    var ref4 = ('0000' + (seed % 0xFFFF).toString(16).toUpperCase()).slice(-4);
    var ref  = 'VT-RSV-' + ref4;
    var d = new Date();
    var date = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();

    var profile = {
      email: email,
      first_name: first,
      properties: {
        'Reservation Reference': ref,
        'Reserved Via': 'Reserve Allocation Page'
      }
    };
    if(last)  profile.last_name = last;
    if(make && make !== 'Prefer not to say') profile.properties['Car Make'] = make;
    if(model.trim()) profile.properties['Car Model'] = model.trim();

    loading(true);
    subscribeKlaviyo(profile).then(function(res){
      loading(false);
      if(res.ok || res.status === 202){
        document.getElementById('doneRef').textContent  = ref;
        document.getElementById('doneDate').textContent = date;
        hideToast();
        setState('is-done');
      } else {
        res.text().then(function(t){ if(window.console) console.warn('Klaviyo error', res.status, t); });
        showErr('We couldn\u2019t place your reservation just now. Please try again.');
      }
    }).catch(function(err){
      loading(false);
      if(window.console) console.warn('Klaviyo network error', err);
      showErr('Network error \u2014 please check your connection and try again.');
    });
  });

  /* ============================================================
     LIVE RESERVATION TOAST — social proof
     ============================================================ */
  var toast = document.getElementById('toast');
  var tName = document.getElementById('toastName');
  var tMono = document.getElementById('toastMono');
  var tMeta = document.getElementById('toastMeta');

  /* male first names (deep pool) × last initial × city — thousands of natural combos */
  var FIRST = [
    'Alexander','Alessandro','Andreas','Anton','Arthur','Augustin','Bastian','Benedikt',
    'Benjamin','Bernard','Carlo','Cameron','Charles','Christian','Clement','Connor',
    'Cristiano','Damian','Daniel','David','Diego','Dimitri','Dominik','Edoardo','Elliot',
    'Emil','Enzo','Eric','Ethan','Fabian','Federico','Felix','Ferdinand','Filippo',
    'Florian','Francesco','Frederik','Gabriel','Georg','Giacomo','Giorgio','Grayson',
    'Gustav','Harrison','Henrik','Henry','Hugo','Ian','Isaac','Jack','Jacob','James',
    'Jasper','Joaquin','Johan','Jonas','Jonathan','Julian','Kai','Karl','Klaus','Lars',
    'Laurent','Leander','Leo','Leonardo','Liam','Lorenzo','Louis','Luca','Lukas','Magnus',
    'Marcel','Marco','Marcus','Mads','Mateo','Mathias','Matteo','Maximilian','Maxwell',
    'Michael','Mikael','Nathan','Nicolas','Niklas','Noah','Oliver','Oscar','Otto','Pascal',
    'Patrick','Paul','Philip','Rafael','Raphael','Rasmus','Reid','Rein','Ricardo','Rocco',
    'Roman','Rory','Samuel','Sander','Sebastian','Stefan','Sven','Theo','Theodore','Thomas',
    'Tobias','Tom','Valentin','Victor','Vincent','Viktor','Wilhelm','William','Xavier','Yannick'
  ];
  var LAST = 'ABCDEFGHIKLMNOPRSTVW'.split('');
  var CITIES = [
    'Monaco','Zürich','Geneva','London','Milan','Paris','Munich','Vienna','Oslo','Stockholm',
    'Copenhagen','Amsterdam','Brussels','Madrid','Barcelona','Lisbon','Rome','Florence','Lugano',
    'Dubai','Abu Dhabi','Doha','Riyadh','Singapore','Hong Kong','Tokyo','Seoul','Shanghai',
    'New York','Los Angeles','Miami','Chicago','San Francisco','Boston','Toronto','Vancouver',
    'Frankfurt','Hamburg','Berlin','Düsseldorf','Antwerp','Luxembourg','Marbella','Saint-Tropez',
    'Cannes','Gstaad','Cortina','Aspen','Sydney','Melbourne','Mexico City','São Paulo'
  ];
  var TIMES = ['just now','just now','moments ago','1 min ago','2 min ago','3 min ago','4 min ago','6 min ago'];

  var showTimer = null, hideTimer = null, lastKey = '';
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }

  function showToast(){
    if(paused()){ schedule(8000); return; }
    var first, li, key;
    do {
      first = pick(FIRST); li = pick(LAST); key = first + li;
    } while(key === lastKey);            /* never repeat the previous person */
    lastKey = key;
    tName.textContent = first + ' ' + li + '.';
    tMono.textContent = (first[0] + li).toUpperCase();
    tMeta.textContent = pick(CITIES) + ' · ' + pick(TIMES);
    toast.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function(){ toast.classList.remove('show'); schedule(); }, 5400);
  }
  function schedule(ms){
    clearTimeout(showTimer);
    var wait = (ms != null) ? ms : (15000 + Math.random()*26000);   /* ~15–41s, natural */
    showTimer = setTimeout(showToast, wait);
  }
  function hideToast(){ clearTimeout(hideTimer); toast.classList.remove('show'); }

  schedule(5200);   /* first nudge a few seconds after the fold settles */
})();
