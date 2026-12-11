{
  /* ===== PRECIOS: cambiarlos acá y se actualizan en toda la web =====
     - Dejar "antes" vacío ('') cuando termine el lanzamiento: desaparece el precio tachado.
     - Dejar "ahora" vacío ('') para mostrar "Precio por WhatsApp". */
  const PRECIOS = { // clasica = Chica · xl = XL con pestaña · porAlimento = Mediana
    clasica:     { ahora: '$28.000', antes: '$35.000' },
    xl:          { ahora: '', antes: '' },
    porAlimento: { ahora: '', antes: '' },
  };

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
      { name: 'Plástico', img: 'assets/tabla-plastico.jpg', pos: '50% 50%' },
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
    const models = [
      { name: 'Chica', size: '25 × 38 cm', ph: '<img src="assets/tabla-chica.jpg" alt="Tabla chica Clean Cook de acero, con manija calada y el logo grabado">',
        text: 'Con manija calada para colgarla. La medida justa para todos los días. También con sello Sin TACC grabado.', p: PRECIOS.clasica, featured: true },
      { name: 'Mediana', size: 'Con ícono grabado', ph: '', // foto pendiente
        text: 'Una tabla para cada uso, con su ícono grabado: pan, verduras y más. Así evitás la contaminación cruzada.', p: PRECIOS.porAlimento },
      { name: 'XL con pestaña', size: '50 × 37,5 cm', ph: '<img src="assets/tabla-xl.jpg" alt="Tabla XL Clean Cook calzada en el borde de la mesada, con morrones y una cebolla encima">',
        text: 'Grande y sin manija. La pestaña se calza en el borde de la mesada: no se mueve mientras cortás. Con o sin sello Sin TACC.', p: PRECIOS.xl },
    ];
    $('models').innerHTML = models.map(m => {
      const price = m.p.ahora ? `<b>${m.p.ahora}</b>${m.p.antes ? `<s>${m.p.antes}</s>` : ''}` : '<span>Precio por WhatsApp</span>';
      if (m.p.antes) m.badge = 'Lanzamiento';
      return `<article class="card rv${m.featured ? ' featured' : ''}">
        <div class="ph${m.ph ? '' : ' empty'}">${m.ph}${m.badge ? `<span class="badge">${m.badge}</span>` : ''}</div>
        <div class="bd"><h4>${m.name}</h4><span class="size">${m.size}</span><p>${m.text}</p>
          <div class="price">${price}</div>
          <a class="btn${m.featured ? '' : ' btn-ghost'}" href="${wa(`¡Hola Clean Cook! Quiero la tabla ${m.name} (${m.size}).`)}" rel="noopener">Pedir por WhatsApp</a>
        </div></article>`;
    }).join('');

    // precio del hero, tomado de la Chica
    const c = PRECIOS.clasica, hp = $('heroPrice');
    if (!c.ahora) hp.remove();
    else hp.innerHTML = c.antes ? `<span>Precio de lanzamiento</span><s>${c.antes}</s><b>${c.ahora}</b>` : `<span>Desde</span><b>${c.ahora}</b>`;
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

  /* ---------- Clips en loop: se reproducen solo mientras están en pantalla ---------- */
  {
    const vids = document.querySelectorAll('video[data-loop]');
    if (reduce) vids.forEach(v => { v.controls = true; v.preload = 'metadata'; });
    else {
      const vio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
      }), { threshold: .35 });
      vids.forEach(v => vio.observe(v));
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

  /* ---------- Scroll: el brillo limpia la madera ---------- */
  {
    const hero = $('hero'), clean = $('clean'), mask = $('cleanMask'), shine = $('shine'), nav = $('nav'), waF = $('waFloat');
    const stage = hero.querySelector('.stage'), woodImg = hero.querySelector('.wood-img'), glint = shine.querySelector('.glint');
    const lines = clean.querySelectorAll('.zero span'), board = clean.querySelector('.hero-board'), cta = clean.querySelector('.cta-row');
    const sheens = document.querySelectorAll('.sheen');
    const clamp = v => Math.min(1, Math.max(0, v));
    const TILT = -3;
    let ticking = false, W = 0, H = 0, half = 0;
    const measure = () => {
      W = stage.clientWidth; H = stage.clientHeight;
      half = Math.tan(-TILT * Math.PI / 180) * W / 2;
    };

    const frame = () => {
      ticking = false;
      const b = hero.getBoundingClientRect();
      const p = clamp(-b.top / (b.height - H));
      const s = clamp((p - .04) / .56);
      // la línea de luz baja inclinada; arriba de ella ya está el acero
      const edge = -half - 30 + s * (H + 2 * half + 60);
      // todo con transform/opacity directos; el recorte es solo un clip-path (el acero no se redibuja)
      woodImg.style.transform = `scale(${1.04 + p * .08})`;
      shine.style.transform = `translateY(${edge}px) rotate(${TILT}deg)`;
      glint.style.transform = `translateX(${s * W}px)`;
      shine.style.opacity = Math.min(1, s * 12, (1 - s) * 12);
      mask.style.clipPath = s >= 1 ? 'none' : `polygon(0 0,100% 0,100% ${edge - half}px,0 ${edge + half}px)`;
      const r = clamp((p - .12) / .5);
      lines.forEach((el, i) => {
        el.style.opacity = clamp([r, r * 1.4 - .2, r * 1.8 - .6][i]);
        el.style.transform = `translateY(${(1 - r) * 40}px)`;
      });
      board.style.transform = `translateY(${(1 - r) * 60}px) rotate(${-7 + r * 3}deg) scale(${.92 + r * .08})`;
      cta.style.opacity = clamp(r * 2 - 1);
      // el reflejo del acero se desplaza con el scroll
      const sx = (scrollY / H) * 18 % 60 - 30;
      sheens.forEach(el => { el.style.transform = `translateX(${sx}%)`; });
      const past = b.bottom < 80;
      nav.classList.toggle('solid', past);
      nav.classList.toggle('on-steel', !past && edge > 90 + half);
      waF.classList.toggle('show', p > .85 || past);
    };
    measure();
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { measure(); onScroll(); });
    frame();
  }
}
