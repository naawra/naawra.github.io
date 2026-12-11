(() => {
  document.documentElement.classList.add('ready');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* progress bar + nav shadow */
  const bar = $('.progress i');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100).toFixed(2) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* scroll reveal */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach((el) => io.observe(el));
  const name = $('.name'); if (name) requestAnimationFrame(() => setTimeout(() => name.classList.add('in'), 80));

  /* active nav link */
  const links = $$('.nav nav a');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const secIO = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      const key = ['kp', 'casper', 'anitanaura', 'kostify', 'thesis'].includes(id) ? 'work' : id;
      links.forEach((a) => a.classList.toggle('on', a === map.get(key)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => secIO.observe(s));

  /* count-up */
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const countIO = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = fmt(end) + suf; return; }
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
        el.textContent = fmt(v) + suf;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach((el) => { if (!reduce) el.textContent = '0' + (el.dataset.suffix || ''); countIO.observe(el); });

  /* hero tilt + magnetic buttons (mouse only) */
  if (fine && !reduce) {
    const tilt = $('#tilt');
    if (tilt) {
      tilt.parentElement.addEventListener('mousemove', (e) => {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        tilt.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
        $('.photo', tilt).style.transform = `translate(${x * -10}px, ${y * -6}px) scale(1.04)`;
      });
      tilt.parentElement.addEventListener('mouseleave', () => {
        tilt.style.transform = ''; $('.photo', tilt).style.transform = '';
      });
    }
    $$('.magnet').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* KP segments */
  const segs = [
    { n: 'VVIP Champions', p: 'The Premium Loyalist', cu: 31, rv: 76, r: 86.79, f: 9.10, m: 4501.98,
      a: '<b>Campaign ideas:</b> VIP launches, early access, personalised curation, milestone rewards.' },
    { n: 'Drifting Loyals', p: 'The Slipping Loyalist', cu: 34, rv: 18, r: 183.18, f: 3.04, m: 906.27,
      a: '<b>Campaign ideas:</b> win-back emails, promotions in their favourite categories, restock reminders.' },
    { n: 'New Potential', p: 'The Curious Newcomer', cu: 16, rv: 2, r: 56.33, f: 1, m: 364.55,
      a: '<b>Campaign ideas:</b> onboarding email, second-purchase voucher, product bundles.' },
    { n: 'Lost One-Timers', p: 'Long gone', cu: 18, rv: 4, r: 256.10, f: 1, m: 401.68,
      a: '<b>Campaign ideas:</b> no personalisation needed; broad flash sales are enough to bring a few back.' }
  ];
  const tabs = $$('#kpviz .tabs button');
  const setSeg = (i) => {
    const s = segs[i];
    tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); });
    $('#segName').textContent = s.n; $('#segPersona').textContent = s.p;
    $('#barCu').style.width = s.cu + '%'; $('#barRv').style.width = s.rv + '%';
    $('#valCu').textContent = s.cu + '%'; $('#valRv').textContent = s.rv + '%';
    $('#rfmR').textContent = s.r.toFixed(1); $('#rfmF').textContent = s.f.toFixed(1);
    $('#rfmM').textContent = fmt(s.m); $('#segAct').innerHTML = s.a;
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => setSeg(i)));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { setTimeout(() => setSeg(0), 250); o.disconnect(); } }, { threshold: .3 }).observe($('#kpviz'));

  /* architecture explorer */
  const info = {
    load: 'Load cell + HX711 amplifier: measures the weight on the vehicle (a 5 kg load cell).',
    buzzer: 'Buzzer: the alarm. It is switched on while the load is over the limit.',
    motor: 'Motor + driver: moves the vehicle. Power is cut when the load is over the limit.',
    esp: 'ESP32: reads the sensor, drives the motor and buzzer, and talks to the network over Wi-Fi using MQTT.',
    wifi: 'Wi-Fi: the link between the device and the MQTT broker.',
    mqtt: 'MQTT broker: carries weight readings from the device and control commands back to it.',
    api: 'REST API (Node.js, Express): compares each reading with the limit, decides motor and alarm state, and serves the mobile app.',
    db: 'Supabase database: stores the settings, every weight log, and the latest device status.',
    app: 'Mobile app (Flutter): shows weight and overload status, sets the limit, and works as a remote control.'
  };
  const nodes = $$('#arch .node'), out = $('#archInfo');
  const pick = (n) => { nodes.forEach((x) => x.classList.toggle('on', x === n)); out.textContent = info[n.dataset.info]; };
  nodes.forEach((n) => {
    n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button');
    n.addEventListener('click', () => pick(n));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); } });
  });

  /* overload simulator */
  const load = $('#load'), limit = $('#limit');
  const sim = () => {
    const l = +load.value, m = +limit.value, over = l > m;
    $('#loadV').textContent = l.toFixed(1) + ' kg'; $('#limitV').textContent = m.toFixed(1) + ' kg';
    const mo = $('#motorS'), al = $('#alarmS');
    mo.className = 'st ' + (over ? 'off' : 'ok'); mo.querySelector('b').textContent = over ? 'OFF' : 'ON';
    al.className = 'st ' + (over ? 'bad' : ''); al.querySelector('b').textContent = over ? 'ON' : 'OFF';
  };
  load.addEventListener('input', sim); limit.addEventListener('input', sim); sim();

  /* phone carousel: drag + arrows */
  const track = $('#phones');
  if (track) {
    let down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); track.setPointerCapture(e.pointerId); });
    track.addEventListener('pointermove', (e) => { if (!down) return; moved = e.clientX - sx; track.scrollLeft = sl - moved; });
    const end = () => { if (!down) return; down = false; track.classList.remove('drag'); };
    track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
    const step = () => (track.querySelector('figure')?.getBoundingClientRect().width || 240) + 6;
    $('#pPrev').addEventListener('click', () => track.scrollBy({ left: -step() * 1.5, behavior: 'smooth' }));
    $('#pNext').addEventListener('click', () => track.scrollBy({ left: step() * 1.5, behavior: 'smooth' }));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') track.scrollBy({ left: step(), behavior: 'smooth' }); if (e.key === 'ArrowLeft') track.scrollBy({ left: -step(), behavior: 'smooth' }); });
  }

  /* copy email */
  const cp = $('#copy');
  if (cp) cp.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cp.dataset.text); cp.textContent = 'Copied'; }
    catch { cp.textContent = 'Press Ctrl+C'; }
    setTimeout(() => (cp.textContent = 'Copy'), 1800);
  });

  /* ===== headings: word-by-word reveal ===== */
  const split = (el) => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'); o.className = 'wo'; o.setAttribute('aria-hidden', 'true');
          const inn = document.createElement('span'); inn.textContent = t; inn.style.transitionDelay = (i++ * 60) + 'ms';
          o.appendChild(inn); frag.appendChild(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  };
  if (!reduce) $$('.work-head h2,.case-text h2,.about h2,.exp-l h2,.sc h2,.close h2').forEach(split);

  /* ===== scroll-driven motion: sheets zoom in/out, parallax, aurora, marquee ===== */
  if (!reduce) {
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const small = () => innerWidth < 700;
    const sheets = $$('.sheet:not(.hero)');
    const par = $$('[data-speed]').map((el) => ({ el, sp: +el.dataset.speed, off: 0 }));
    const zoom = $$('[data-zoom]').map((el) => ({ el, z: +el.dataset.zoom, frame: el.parentElement }));
    const aur = $('.aurora'), blobs = $$('.blob');
    const hero = $('#hero'), heroL = $('.hero-l'), heroPanel = $('#tilt'), heroPhoto = $('#heroPhoto');
    const mq = $('#mq'); let mqX = 0, mqW = 0;
    let lastY = scrollY, vel = 0, ticking = false;

    const frame = () => {
      ticking = false;
      const y = scrollY, h = innerHeight, k = small() ? .5 : 1;
      vel += ((y - lastY) - vel) * .15; lastY = y;
      const doc = document.documentElement, p = y / Math.max(1, doc.scrollHeight - h);

      /* aurora background: hue shifts with progress, blobs wander */
      aur.style.setProperty('--h', (258 + 36 * Math.sin(p * Math.PI * 3)).toFixed(1));
      blobs.forEach((b, i) => {
        b.style.translate = `${(Math.sin(p * 7 + i * 1.7) * 16).toFixed(2)}vw ${(Math.cos(p * 5 + i * 2.3) * 14).toFixed(2)}vh`;
      });

      /* hero: text drifts away, panel zooms as you scroll past */
      if (y < h * 1.4) {
        const t = clamp(y / h);
        heroL.style.translate = `0 ${(-t * 90 * k).toFixed(1)}px`;
        heroL.style.opacity = (1 - t * 1.25).toFixed(3);
        heroPanel.style.translate = `0 ${(-t * 50 * k).toFixed(1)}px`;
        heroPanel.style.scale = (1 + t * .1 * k).toFixed(4);
        heroPhoto.style.scale = (1 + t * .22 * k).toFixed(4);
        hero.style.scale = (1 - t * .05).toFixed(4);
      }

      /* every other sheet: zooms in as it arrives, eases out as it leaves */
      sheets.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < -80 || r.top > h + 80) return;
        const enter = easeOut(clamp((h - r.top) / (h * .6)));
        const exit = clamp((h * .9 - r.bottom) / (h * .9));
        const sc = (.93 + .07 * enter) * (1 - .06 * exit * exit * (3 - 2 * exit));
        s.style.scale = sc.toFixed(4);
        s.style.opacity = (.45 + .55 * enter).toFixed(3);
      });

      /* parallax: elements drift at their own speed */
      par.forEach((o) => {
        const r = o.el.getBoundingClientRect();
        if (r.bottom - o.off < -300 || r.top - o.off > h + 300) return;
        const center = r.top - o.off + r.height / 2 - h / 2;
        o.off = -center * o.sp * k;
        o.el.style.translate = `0 ${o.off.toFixed(1)}px`;
      });

      /* images: slow zoom-out while they travel up the screen */
      zoom.forEach((o) => {
        const r = o.frame.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h) return;
        const t = clamp((h - r.top) / (h + r.height));
        o.el.style.scale = (1 + o.z * clamp(1 - t * 1.6, 0, 1) * k).toFixed(4);
      });

      /* marquee: moves with scroll speed and direction */
      if (mq) {
        if (!mqW) mqW = mq.firstElementChild.getBoundingClientRect().width;
        mqX -= .55 + vel * .35;
        if (mqX < -mqW) mqX += mqW;
        if (mqX > 0) mqX -= mqW;
        mq.style.transform = `translate3d(${mqX.toFixed(1)}px,0,0)`;
      }
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', () => { mqW = 0; request(); });
    /* the marquee keeps a gentle drift even when idle */
    setInterval(request, 40);
    frame();
  }
})();
