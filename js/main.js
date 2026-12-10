{
  const WA_NUM = '5491169954180';
  const wa = text => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(text)}`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  // Aleatorio con semilla: la madera se dibuja igual en cada visita
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const r = (a, b) => a + rnd() * (b - a);
  const f = n => n.toFixed(1);

  /* ---------- Comparador plástico / acero ---------- */
  {
    const lens = $('lens'), lblL = $('lblL'), lblR = $('lblR');
    const clampV = v => Math.min(100, Math.max(0, v));
    let x = 58;
    // cada etiqueta se desvanece cuando su lado queda casi sin imagen
    const setSplit = v => {
      x = clampV(v);
      lens.style.setProperty('--x', x + '%');
      lblL.style.opacity = clampV((x - 22) / 14 * 100) / 100;
      lblR.style.opacity = clampV((78 - x) / 14 * 100) / 100;
      lens.setAttribute('aria-valuenow', Math.round(x));
      lens.setAttribute('aria-valuetext', `${Math.round(x)}% plástico`);
    };
    setSplit(x);
    const fromPointer = e => {
      const b = lens.getBoundingClientRect();
      setSplit((e.clientX - b.left) / b.width * 100);
    };
    let dragging = false, touched = false;
    lens.addEventListener('pointerdown', e => { dragging = touched = true; lens.classList.add('drag'); lens.setPointerCapture(e.pointerId); fromPointer(e); });
    lens.addEventListener('pointermove', e => { if (dragging || e.pointerType === 'mouse') { touched = true; fromPointer(e); } });
    const stop = () => { dragging = false; lens.classList.remove('drag'); };
    lens.addEventListener('pointerup', stop);
    lens.addEventListener('pointercancel', stop);
    lens.addEventListener('keydown', e => {
      const step = e.shiftKey ? 10 : 4;
      const map = { ArrowLeft: x - step, ArrowDown: x - step, ArrowRight: x + step, ArrowUp: x + step, Home: 0, End: 100 };
      if (e.key in map) { e.preventDefault(); touched = true; setSplit(map[e.key]); }
    });
    // al aparecer, la línea hace un vaivén corto para invitar a deslizarla
    if (!reduce) {
      const hintIO = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        hintIO.disconnect();
        const keys = [[0, 58], [700, 30], [1500, 80], [2200, 58]];
        const t0 = performance.now();
        const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const tick = now => {
          if (touched) return;
          const t = now - t0;
          const i = keys.findIndex(k => k[0] > t);
          if (i === -1) { setSplit(58); return; }
          const [ta, va] = keys[i - 1], [tb, vb] = keys[i];
          setSplit(va + (vb - va) * ease((t - ta) / (tb - ta)));
          requestAnimationFrame(tick);
        };
        setTimeout(() => requestAnimationFrame(tick), 400);
      }, { threshold: .6 });
      hintIO.observe(lens);
    }
  }

  /* ---------- Ticker ---------- */
  {
    const items = ['No porosa', 'No absorbe olores', 'Acero AISI 304', 'Corte láser', 'Fabricación propia', 'Se lava en segundos'];
    const run = items.map(t => `<span>${t}</span>`).join('');
    $('ticker').innerHTML = run + run + run + run;
  }

  /* ---------- Comparativa ---------- */
  {
    const mats = [
      { name: 'Madera', img: 'assets/madera-hero.jpg', pos: '60% 40%' },
      { name: 'Plástico', img: 'assets/micro-plastico.jpg', pos: '30% 70%' },
      { name: 'Acero 304', img: 'assets/micro-acero.jpg', pos: '42% 40%', win: true },
    ];
    // y = sí, n = no, [m, nota] = a medias; una columna por material
    const rows = [
      ['Superficie no porosa', 'n', ['m', 'se raya y se abre'], 'y'],
      ['No retiene olores', 'n', 'n', 'y'],
      ['No absorbe jugos de carne cruda', 'n', ['m', 'en las rayas'], 'y'],
      ['No suelta astillas ni microplásticos', ['m', 'astillas'], 'n', 'y'],
      ['Se lava con agua caliente sin deformarse', 'n', ['m', 'se curva'], 'y'],
      ['Dura toda la vida', 'n', 'n', 'y'],
    ];
    const ICON = { y: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', n: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>', m: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>' };
    const WORD = { y: 'Sí', n: 'No', m: 'A medias' };
    const cell = (k, win) => {
      const [kind, note] = Array.isArray(k) ? k : [k, ''];
      return `<td class="${win ? 'win' : ''}"><i class="mk ${kind}" role="img" aria-label="${WORD[kind]}">${ICON[kind]}</i>${note ? `<em>${note}</em>` : ''}</td>`;
    };
    const head = `<thead><tr><th><span class="sr">Característica</span></th>${mats.map(m =>
      `<th class="${m.win ? 'win' : ''}"><span class="th-img" style="background-image:url(${m.img});background-position:${m.pos}"></span><span class="th-name">${m.name}</span></th>`).join('')}</tr></thead>`;
    const body = `<tbody>${rows.map(([label, ...ks]) =>
      `<tr><td>${label}</td>${ks.map((k, i) => cell(k, mats[i].win)).join('')}</tr>`).join('')}</tbody>`;
    const totals = mats.map((m, i) => rows.filter(r => r[i + 1] === 'y').length);
    const foot = `<tfoot><tr><td>Resultado</td>${totals.map((n, i) =>
      `<td class="${mats[i].win ? 'win' : ''}"><b>${n}</b><span>/${rows.length}</span></td>`).join('')}</tr></tfoot>`;
    $('cmp').innerHTML = head + body + foot;
  }

  /* ---------- Plano: puntos y especificaciones enlazados ---------- */
  {
    const specs = [
      ['A', 300, 190, 'Acero inoxidable AISI 304', 'El mismo acero de las mesadas de cocina profesional. Grado alimenticio, no se oxida.'],
      ['B', 100, 187, 'Manija calada', 'Para levantarla con una mano y colgarla en la pared.'],
      ['C', 480, 54, 'Corte láser de fibra', 'Bordes prolijos y esquinas redondeadas, sin cantos filosos.'],
    ];
    $('pins').innerHTML = specs.map(([k, x, y]) =>
      `<g class="pin" data-k="${k}"><circle class="halo" cx="${x}" cy="${y}" r="9"/><circle class="core" cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y + 3.5}">${k}</text></g>`).join('');
    $('specs').innerHTML = specs.map(([k, , , h, p]) =>
      `<li data-k="${k}"><b class="k">${k}</b><div><h4>${h}</h4><p>${p}</p></div></li>`).join('');
    const all = document.querySelectorAll('[data-k]');
    const hi = k => all.forEach(el => el.classList.toggle('on', el.dataset.k === k));
    all.forEach(el => {
      el.addEventListener('mouseenter', () => hi(el.dataset.k));
      el.addEventListener('mouseleave', () => hi(''));
      el.addEventListener('click', () => hi(el.dataset.k));
    });
  }

  /* ---------- Modelos ---------- */
  {
    const xlBoard = `<svg viewBox="0 0 400 300" role="img" aria-label="Tabla XL"><defs>
        <linearGradient id="xg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#aeb6bf"/><stop offset=".7" stop-color="#e2e6eb"/><stop offset="1" stop-color="#8f99a5"/></linearGradient>
        <radialGradient id="xbg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2a2f36"/><stop offset="1" stop-color="#121418"/></radialGradient></defs>
      <rect width="400" height="300" fill="url(#xbg)"/>
      <g transform="translate(200 150) rotate(-8) skewX(10)">
        <rect x="-150" y="-92" width="300" height="190" rx="12" fill="#000" opacity=".5" transform="translate(10 16)"/>
        <rect x="-150" y="-92" width="300" height="190" rx="12" fill="url(#xg)"/>
        <rect x="-150" y="-92" width="300" height="190" rx="12" fill="none" stroke="#fff" stroke-opacity=".7"/>
        <rect x="108" y="-64" width="14" height="70" rx="7" fill="#0d0f12"/>
        <path d="M-138 -92L-40 -92L-110 98L-138 98Z" fill="#fff" opacity=".12"/>
      </g></svg>`;
    const models = [
      { name: 'Clásica', size: '33 × 42,5 cm', ph: '<img src="assets/tabla-33x42.jpg" alt="Tabla clásica Clean Cook con manija calada">',
        text: 'Con manija calada para colgarla. La medida para todos los días.', price: '$28.000', old: '$35.000', badge: 'Lanzamiento', featured: true },
      { name: 'XL', size: '50 × 37,5 cm', ph: xlBoard,
        text: 'Para asados, pastas y cortes grandes. Más superficie, mismo acero.' },
      { name: 'Que no se mueve', size: 'Con pestaña de apoyo', ph: '<img src="assets/tabla-borde.jpg" alt="Tabla Clean Cook calzada en el borde de la mesada">',
        text: 'Se calza en el borde de la mesada y no se desliza mientras cortás.' },
    ];
    $('models').innerHTML = models.map(m => {
      const price = m.price ? `<b>${m.price}</b>${m.old ? `<s>${m.old}</s>` : ''}` : '<span>Precio por WhatsApp</span>';
      return `<article class="card rv${m.featured ? ' featured' : ''}">
        <div class="ph">${m.ph}${m.badge ? `<span class="badge">${m.badge}</span>` : ''}</div>
        <div class="bd"><h4>${m.name}</h4><span class="size">${m.size}</span><p>${m.text}</p>
          <div class="price">${price}</div>
          <a class="btn${m.featured ? '' : ' btn-ghost'}" href="${wa(`¡Hola Clean Cook! Quiero la tabla ${m.name} (${m.size}).`)}" rel="noopener">Pedir por WhatsApp</a>
        </div></article>`;
    }).join('');
  }

  /* ---------- Preguntas ---------- */
  {
    const faq = [
      ['¿De qué acero está hecha?', 'De acero inoxidable AISI 304, apto para contacto con alimentos. Es el mismo que se usa en mesadas y equipamiento de cocinas profesionales.'],
      ['¿Cómo se limpia?', 'Con agua y detergente, como cualquier utensilio de acero. Al no tener poros, no hace falta dejarla secar al sol ni aceitarla como la madera.'],
      ['¿Se oxida?', 'No. El acero inoxidable 304 está pensado para estar en contacto con agua y alimentos todos los días.'],
      ['¿Y el filo de mis cuchillos?', 'El acero es más duro que la madera, así que conviene cortar con movimientos verticales en lugar de arrastrar el filo, y asentarlo con chaira cada tanto, como en cualquier cocina profesional.'],
      ['¿Cómo compro y cómo llega?', 'Escribinos por WhatsApp al 11 6995-4180 con el modelo que querés y coordinamos el pago y el envío.'],
    ];
    $('faq').innerHTML = faq.map(([q, a], i) =>
      `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');
  }

  /* ---------- Videos de clientes ----------
     Para sumar un video: copiarlo a assets/videos/ y agregar una línea acá.
     Mientras la lista esté vacía, se muestra la foto. */
  {
    const clips = [
      // { src: 'assets/videos/clip-1.mp4', poster: 'assets/videos/clip-1.jpg', label: 'Frutilla, naranja y banana' },
    ];
    if (clips.length) {
      $('proof').classList.add('has-clips');
      $('proof').querySelector('.photo')?.remove();
      const box = $('clips');
      box.hidden = false;
      box.innerHTML = clips.map(c => `<figure class="clip">
          <video src="${c.src}"${c.poster ? ` poster="${c.poster}"` : ''} muted loop playsinline preload="metadata"></video>
          ${c.label ? `<figcaption>${c.label}</figcaption>` : ''}
        </figure>`).join('');
      // cada video se reproduce solo mientras está en pantalla
      const vio = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
      }), { threshold: .4 });
      box.querySelectorAll('video').forEach(v => {
        vio.observe(v);
        if (reduce) v.controls = true;
      });
    }
  }

  $('finalCta').href = wa('¡Hola Clean Cook! Quiero cambiarme a la tabla de acero.');
  $('waFloat').href = wa('¡Hola Clean Cook! Quería consultar por las tablas.');

  /* ---------- Aparición al scrollear ---------- */
  {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv,.bp-fig').forEach(el => io.observe(el));
  }

  /* ---------- Scroll: la guillotina ---------- */
  {
    const hero = $('hero'), clean = $('clean'), blade = $('blade'), nav = $('nav'), waF = $('waFloat');
    const stage = hero.querySelector('.stage');
    const sheens = document.querySelectorAll('.sheen');
    const clamp = v => Math.min(1, Math.max(0, v));
    let ticking = false;

    const frame = () => {
      ticking = false;
      const vh = innerHeight, b = hero.getBoundingClientRect();
      const p = clamp(-b.top / (b.height - vh));
      const s = clamp((p - .04) / .64);
      const half = Math.tan(3 * Math.PI / 180) * blade.offsetWidth / 2;
      const edge = -half - 6 + s * (vh + blade.offsetHeight + 2 * half + 46);
      stage.style.setProperty('--p', p);
      blade.style.setProperty('--edge-px', edge + 'px');
      blade.style.setProperty('--debris', Math.min(1, s * 8, (1 - s) * 8));
      clean.style.clipPath = `polygon(0 0,100% 0,100% ${edge - half}px,0 ${edge + half}px)`;
      clean.style.setProperty('--reveal', clamp((p - .5) / .22));
      // el reflejo del acero se desplaza con el scroll
      const sx = (scrollY / vh) * 18 % 60 - 30;
      sheens.forEach(el => el.style.setProperty('--sx', sx));
      const past = b.bottom < 80;
      nav.classList.toggle('solid', past);
      nav.classList.toggle('on-steel', !past && edge > 90 + half);
      waF.classList.toggle('show', p > .85 || past);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    frame();
  }
}
