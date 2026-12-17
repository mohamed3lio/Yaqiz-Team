/* YAQIZ EV — team reference */
(function(){
  'use strict';
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var topBar = document.getElementById('top');
  var copyLinkBtn = document.getElementById('copyLink');
  var glow = document.getElementById('glow');
  var TABS = [
    {id:'theory', label:'النظري'},
    {id:'tasks',  label:'المهام'},
    {id:'code',   label:'الكود'},
    {id:'files',  label:'الملفات واللينكات'},
    {id:'probs',  label:'لو حصلت مشكلة'},
    {id:'coords', label:'التنسيق'}
  ];
  var store = {
    key:function(id){ return 'yaqiz-v2-tasks:' + id; },
    get:function(id){ try{ return JSON.parse(localStorage.getItem(this.key(id))) || []; }catch(e){ return []; } },
    set:function(id,arr){ try{ localStorage.setItem(this.key(id), JSON.stringify(arr)); }catch(e){} }
  };

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ toastEl.classList.remove('on'); }, 2200);
  }
  function copyText(text){
    if(navigator.clipboard && navigator.clipboard.writeText){
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function(res,rej){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); res(); }catch(e){ rej(e); }
      document.body.removeChild(ta);
    });
  }
  function memberById(id){
    for(var i=0;i<MEMBERS.length;i++){ if(MEMBERS[i].id === id) return MEMBERS[i]; }
    return null;
  }
  function hostOf(url){
    try{ return new URL(url).hostname.replace(/^www\./,''); }catch(e){ return ''; }
  }

  /* ---------- home ---------- */
  function renderHome(){
    document.body.classList.remove('in-member');
    document.documentElement.style.setProperty('--c','#FFB300');
    var items = MEMBERS.map(function(m,i){
      return '<li style="--i:'+i+';--c:'+m.color+'">'
        + '<a class="name" href="#/'+m.id+'">'
        +   '<span class="dot"></span>'
        +   '<span class="txt"><span class="nm">'+esc(m.name)+'</span>'
        +   '<span class="role">'+esc(m.roleShort || m.sub)+'</span></span>'
        +   '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
        + '</a></li>';
    }).join('');
    app.innerHTML = '<section class="home"><ol class="names">'+items+'</ol>'
      + '<p class="hint" id="hint">دوس على اسمك</p></section>';
    var hint = document.getElementById('hint');
    if(localStorage.getItem('yaqiz-v2-seen')){ hint.classList.add('gone'); }
    app.querySelectorAll('.name').forEach(function(a){
      a.addEventListener('click', function(){ localStorage.setItem('yaqiz-v2-seen','1'); });
    });
    window.scrollTo(0,0);
  }

  /* ---------- member ---------- */
  function bindTabs(m){
    app.querySelectorAll('.tab').forEach(function(b){
      if(b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function(){ go('#/' + m.id + '/' + b.dataset.tab); });
    });
  }

  function renderMember(m, tabId, opts){
    document.body.classList.add('in-member');
    document.documentElement.style.setProperty('--c', m.color);
    document.title = m.name + ' · YAQIZ EV';
    var tab = TABS.some(function(t){ return t.id===tabId; }) ? tabId : 'theory';
    var done = store.get(m.id);
    var pct = m.tasks && m.tasks.length ? Math.round(done.length / m.tasks.length * 100) : 0;

    var chips = (m.nums||[]).map(function(n){
      return '<div class="chip"><b>'+esc(n.v)+'</b><span>'+esc(n.l)+'</span></div>';
    }).join('');

    var html = '<section class="member" data-id="'+m.id+'"><div class="m-wrap">'
      + '<div class="m-hero">'
      +   '<a class="back" href="#/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5M11 18l-6-6 6-6"/></svg> كل الأسماء</a>'
      +   '<div class="m-kicker"><span class="d"></span>'+esc(m.teamLabel)+'</div>'
      +   '<h1 class="m-name">'+esc(m.name)+'</h1>'
      +   '<p class="m-full">'+esc(m.full)+'</p>'
      +   '<p class="m-one">'+esc(m.one)+'</p>'
      +   (m.status ? '<div class="m-status"><b>واقفين فين</b><span>'+esc(m.status)+'</span></div>' : '')
      +   (chips ? '<div class="chips">'+chips+'</div>' : '')
      +   (m.warn ? '<div class="warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg><span>'+esc(m.warn)+'</span></div>' : '')
      +   '<div class="prog"><span>المهام المخلصة</span><div class="track"><i style="width:'+pct+'%"></i></div><b id="pct">'+pct+'%</b></div>'
      + '</div>'
      + '<nav class="tabs" role="tablist">'
      +   TABS.map(function(t){
            return '<button class="tab" role="tab" data-tab="'+t.id+'" aria-selected="'+(t.id===tab)+'">'+t.label+'</button>';
          }).join('')
      + '</nav>'
      + '<div class="panel" id="panel" role="tabpanel"></div>'
      + '</div></section>';

    app.innerHTML = html;
    app.querySelector('.member').classList.add('page-in');
    bindTabs(m);
    renderPanel(m, tab, opts && opts.anchor);
    if(!opts || !opts.keepScroll) window.scrollTo(0,0);
  }

  function theoryHTML(m){
    return (m.theory||[]).map(function(s){
      var out = '<div class="sec"><h3>'+esc(s.h)+'</h3>';
      (s.p||[]).forEach(function(p){ out += '<p>'+p+'</p>'; });
      if(s.eq){ (Array.isArray(s.eq)?s.eq:[s.eq]).forEach(function(e){ out += '<div class="eq">'+esc(e)+'</div>'; }); }
      if(s.ul){ out += '<ul>'+s.ul.map(function(li){ return '<li>'+li+'</li>'; }).join('')+'</ul>'; }
      if(s.table){
        out += '<div class="tbl"><table><thead><tr>'
          + s.table.head.map(function(h){ return '<th>'+esc(h)+'</th>'; }).join('')
          + '</tr></thead><tbody>'
          + s.table.rows.map(function(r){
              return '<tr>'+r.map(function(c){ return '<td>'+c+'</td>'; }).join('')+'</tr>';
            }).join('')
          + '</tbody></table></div>';
      }
      if(s.note){ out += '<div class="note">'+s.note+'</div>'; }
      return out + '</div>';
    }).join('');
  }

  function tasksHTML(m){
    var done = store.get(m.id);
    return (m.tasks||[]).map(function(t,i){
      var isDone = done.indexOf(i) > -1;
      return '<div class="task'+(isDone?' done':'')+'" data-i="'+i+'">'
        + '<button class="check" type="button" aria-label="علّم المهمة خلصت" aria-pressed="'+isDone+'">'
        +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M4 12.5 9.5 18 20 6.5"/></svg>'
        + '</button>'
        + '<span class="num">'+(i+1)+'</span>'
        + '<div class="body"><h4>'+esc(t.t)+'</h4>'
        +   (t.d ? '<p>'+t.d+'</p>' : '')
        +   (t.out ? '<span class="out">المخرج: '+esc(t.out)+'</span>' : '')
        + '</div></div>';
    }).join('');
  }

  function codeHTML(m){
    return (m.code||[]).map(function(c,i){
      return '<div class="code-block" data-ci="'+i+'">'
        + '<div class="code-head"><span class="fn">'+esc(c.file)+'</span>'
        +   '<button class="act copy-code" type="button" data-ci="'+i+'">'
        +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg> انسخ</button>'
        +   '<button class="act dl-code" type="button" data-ci="'+i+'">'
        +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg> نزّل الملف</button>'
        + '</div>'
        + (c.note ? '<div class="code-note">'+esc(c.note)+'</div>' : '')
        + '<pre class="code"><code>'+esc(c.code)+'</code></pre>'
        + '</div>';
    }).join('');
  }

  function filesHTML(m){
    var files = (m.files||[]).map(function(f){
      return '<div class="card"><b>'+esc(f.n)+'</b><span>'+esc(f.d)+'</span></div>';
    }).join('');
    var links = (m.links||[]).map(function(l){
      return '<a class="card" href="'+esc(l.url)+'" target="_blank" rel="noopener">'
        + '<b>'+esc(l.label)+'</b>'
        + (l.note ? '<span>'+esc(l.note)+'</span>' : '')
        + '<span class="host">'+esc(hostOf(l.url))+'</span></a>';
    }).join('');
    return (files ? '<h3 class="sub-h">ملفات اتسلّمتلك</h3><div class="grid2">'+files+'</div>' : '')
      + (links ? '<h3 class="sub-h">لينكات هتحتاجها</h3><div class="grid2">'+links+'</div>' : '');
  }

  function probsHTML(m){
    return (m.probs||[]).map(function(p){
      return '<details class="prob"><summary>'+esc(p.q)+'</summary><div class="a">'+esc(p.a)+'</div></details>';
    }).join('');
  }

  function coordsHTML(m){
    return (m.coords||[]).map(function(c){
      var other = memberById(c.id);
      var inner = '<span class="av" style="--c:'+(other?other.color:m.color)+';background:'+(other?other.color:m.color)+'">'+esc((c.name||'?').charAt(0))+'</span>'
        + '<span><span class="who">'+esc(c.name)+(other?' · '+esc(other.teamLabel):'')+'</span>'
        + '<span class="what">'+esc(c.what)+'</span></span>';
      return other
        ? '<a class="coord" href="#/'+other.id+'">'+inner+'</a>'
        : '<div class="coord">'+inner+'</div>';
    }).join('');
  }

  function renderPanel(m, tab, anchor){
    var panel = document.getElementById('panel');
    if(!panel) return;
    var body = '';
    if(tab==='theory') body = theoryHTML(m);
    else if(tab==='tasks') body = tasksHTML(m);
    else if(tab==='code') body = codeHTML(m);
    else if(tab==='files') body = filesHTML(m);
    else if(tab==='probs') body = probsHTML(m);
    else if(tab==='coords') body = coordsHTML(m);
    panel.innerHTML = '<div class="rise" style="--d:0">'+body+'</div>';

    app.querySelectorAll('.tab').forEach(function(b){
      b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    });

    if(tab==='theory'){
      var secs = panel.querySelectorAll('.sec');
      if('IntersectionObserver' in window){
        var io = new IntersectionObserver(function(entries){
          entries.forEach(function(en){
            if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
          });
        }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
        secs.forEach(function(s,i){ s.style.transitionDelay = Math.min(i*60,240)+'ms'; io.observe(s); });
      } else {
        secs.forEach(function(s){ s.classList.add('in'); });
      }
    }

    if(tab==='tasks'){
      panel.querySelectorAll('.task').forEach(function(row){
        row.querySelector('.check').addEventListener('click', function(){ toggleTask(m, row); });
        row.querySelector('h4').addEventListener('click', function(){ toggleTask(m, row); });
      });
    }

    if(tab==='code'){
      panel.querySelectorAll('.copy-code').forEach(function(btn){
        btn.addEventListener('click', function(){
          var c = m.code[+btn.dataset.ci];
          copyText(c.code).then(function(){ toast('اتنسخ · ' + c.file); })
            .catch(function(){ toast('المتصفح مش سامح بالنسخ'); });
        });
      });
      panel.querySelectorAll('.dl-code').forEach(function(btn){
        btn.addEventListener('click', function(){
          var c = m.code[+btn.dataset.ci];
          var blob = new Blob([c.code], {type:'text/plain;charset=utf-8'});
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = c.file.split('/').pop();
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
          toast('اتنزّل · ' + a.download);
        });
      });
    }
    if(anchor){
      var el = panel.querySelector(anchor);
      if(el) el.scrollIntoView({block:'start'});
    }
  }

  function toggleTask(m, row){
    var i = +row.dataset.i;
    var done = store.get(m.id);
    var at = done.indexOf(i);
    if(at > -1){ done.splice(at,1); } else { done.push(i); }
    store.set(m.id, done);
    row.classList.toggle('done', done.indexOf(i) > -1);
    var check = row.querySelector('.check');
    check.setAttribute('aria-pressed', String(done.indexOf(i) > -1));
    var pct = m.tasks.length ? Math.round(done.length / m.tasks.length * 100) : 0;
    var pEl = document.getElementById('pct');
    if(pEl){ pEl.textContent = pct + '%'; }
    var bar = document.querySelector('.prog .track i');
    if(bar){ bar.style.width = pct + '%'; }
  }

  /* ---------- router ---------- */
  function route(){
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    if(!parts.length){ renderHome(); document.title = 'YAQIZ EV'; return; }
    var m = memberById(parts[0]);
    if(!m){ renderHome(); return; }
    var tab = parts[1] || 'theory';
    if(!TABS.some(function(t){ return t.id === tab; })) tab = 'theory';

    var open = document.querySelector('.member');
    if(open && open.dataset.id === m.id){
      bindTabs(m);
      renderPanel(m, tab);                       // نفس الصفحة: بدّل التاب في مكانه
      var tabs = document.querySelector('.tabs');
      if(tabs && tabs.getBoundingClientRect().top < 0){
        window.scrollTo({top: tabs.offsetTop - 58, behavior:'smooth'});
      }
      return;
    }
    renderMember(m, tab);
  }
  function go(hash){
    if(location.hash === hash){ route(); return; }
    location.hash = hash;
  }
  window.addEventListener('hashchange', route);

  /* ---------- chrome ---------- */
  copyLinkBtn.addEventListener('click', function(){
    copyText(location.href).then(function(){ toast('اللينك اتنسخ'); })
      .catch(function(){ toast('المتصفح مش سامح بالنسخ'); });
  });

  window.addEventListener('scroll', function(){
    topBar.classList.toggle('stuck', window.scrollY > 12);
  }, {passive:true});

  if(window.matchMedia('(hover:hover)').matches){
    document.body.classList.add('has-pointer');
    var raf = null;
    window.addEventListener('pointermove', function(e){
      if(raf) return;
      raf = requestAnimationFrame(function(){
        glow.style.setProperty('--gx', e.clientX + 'px');
        glow.style.setProperty('--gy', e.clientY + 'px');
        raf = null;
      });
    }, {passive:true});
  }

  route();
})();
