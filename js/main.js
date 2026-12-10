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

  /* ---------- Madera degradada (hero) ---------- */
  {
    const W = 1600, H = 1000, svg = $('woodSvg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    // marcas de cuchillo: más densas en la zona central, donde se corta siempre
    let cuts = '';
    for (let i = 0; i < 520; i++) {
      const cx = W * .55 + (rnd() + rnd() + rnd() - 1.5) * W * .55;
      const cy = H * .45 + (rnd() + rnd() - 1) * H * .7;
      const len = r(40, 300), base = rnd() < .55 ? r(18, 55) : r(125, 170);
      const a = base * Math.PI / 180, bend = r(-14, 14);
      const x1 = cx - Math.cos(a) * len / 2, y1 = cy - Math.sin(a) * len / 2;
      const x2 = cx + Math.cos(a) * len / 2, y2 = cy + Math.sin(a) * len / 2;
      const d = `M${f(x1)} ${f(y1)}Q${f(cx + bend)} ${f(cy - bend)} ${f(x2)} ${f(y2)}`;
      const w = r(.5, 2.4);
      cuts += `<path d="${d}" stroke="#0b0705" stroke-width="${f(w)}" opacity="${r(.4, .9).toFixed(2)}"/>`
            + `<path d="${d}" stroke="#b08a63" stroke-width=".6" opacity="${r(.12, .32).toFixed(2)}" transform="translate(1.2 1.4)"/>`;
    }
    // manchas: agua, jugo de carne, moho
    let stains = '';
    const tones = [['#0d0805', .55], ['#3b120c', .45], ['#46432a', .5], ['#0d0805', .5], ['#2a1a10', .6]];
    for (let i = 0; i < 26; i++) {
      const [c, o] = tones[i % tones.length];
      stains += `<ellipse cx="${r(0, W) | 0}" cy="${r(0, H) | 0}" rx="${r(20, 120) | 0}" ry="${r(14, 70) | 0}" fill="${c}" opacity="${o}"/>`;
    }
    // esporas en racimos
    let spores = '';
    for (let c = 0; c < 12; c++) {
      const cx = r(0, W), cy = r(0, H);
      for (let i = 0; i < 34; i++) {
        spores += `<circle cx="${f(cx + (rnd() - .5) * 90)}" cy="${f(cy + (rnd() - .5) * 60)}" r="${f(r(.8, 3.2))}" fill="${rnd() < .5 ? '#7d7a42' : '#1d170f'}" opacity="${r(.5, .9).toFixed(2)}"/>`;
      }
    }
    svg.innerHTML = `
      <defs>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0018 0.045" numOctaves="5" seed="3" result="t"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="2" seed="8" result="w"/>
          <feDisplacementMap in="t" in2="w" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feColorMatrix in="d" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="gr"/>
          <feComponentTransfer in="gr"><feFuncR type="table" tableValues="0.06 0.16 0.27 0.20 0.33"/><feFuncG type="table" tableValues="0.04 0.11 0.18 0.13 0.22"/><feFuncB type="table" tableValues="0.025 0.06 0.10 0.08 0.13"/><feFuncA type="discrete" tableValues="1"/></feComponentTransfer>
        </filter>
        <filter id="stain" x="-50%" y="-50%" width="200%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="2"/>
          <feDisplacementMap in="SourceGraphic" scale="60" xChannelSelector="R" yChannelSelector="G"/>
          <feGaussianBlur stdDeviation="6"/>
        </filter>
        <filter id="fuzz"><feGaussianBlur stdDeviation=".35"/></filter>
        <radialGradient id="wet" cx=".62" cy=".38" r=".5"><stop offset="0" stop-color="#fff2dc" stop-opacity=".12"/><stop offset="1" stop-color="#fff2dc" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" filter="url(#grain)"/>
      <g filter="url(#stain)">${stains}</g>
      <g fill="none" stroke-linecap="round" filter="url(#fuzz)">${cuts}</g>
      <g>${spores}</g>
      <rect width="${W}" height="${H}" fill="url(#wet)"/>`;
  }

  /* ---------- Microscopio: fibras abiertas con bacterias ---------- */
  {
    let cracks = '', bact = '';
    for (let i = 0; i < 8; i++) {
      let x = r(10, 390), y = -10, d = `M${f(x)} ${y}`;
      const pts = [];
      while (y < 410) { y += r(12, 26); x += r(-9, 9); d += `L${f(x)} ${f(y)}`; pts.push([x, y]); }
      const w = r(4, 12);
      cracks += `<path d="${d}" stroke="#070403" stroke-width="${f(w)}"/><path d="${d}" stroke="#a07a55" stroke-width="1" opacity=".35" transform="translate(${f(w / 2 + .5)} 0)"/>`;
      pts.forEach(([px, py], k) => {
        if (k % 2) return;
        for (let j = 0; j < 4; j++) {
          const col = rnd() < .6 ? '#b4cc55' : '#e0907e';
          bact += `<ellipse class="bac" cx="${f(px + r(-5, 5))}" cy="${f(py + r(-9, 9))}" rx="${f(r(2, 4.5))}" ry="${f(r(1.2, 2))}" fill="${col}" transform="rotate(${r(0, 180) | 0} ${f(px)} ${f(py)})" style="animation-delay:${r(0, 2).toFixed(2)}s"/>`;
        }
      });
    }
    $('microWood').innerHTML = `
      <defs><filter id="fib" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.11 0.007" numOctaves="4" seed="5"/>
        <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues="0.10 0.30 0.45 0.36"/><feFuncG type="table" tableValues="0.06 0.20 0.31 0.25"/><feFuncB type="table" tableValues="0.03 0.11 0.18 0.14"/><feFuncA type="discrete" tableValues="1"/></feComponentTransfer>
      </filter></defs>
      <rect width="400" height="400" filter="url(#fib)"/>
      <g fill="none" stroke-linejoin="round">${cracks}</g><g>${bact}</g>`;
    if (!reduce) {
      const st = document.createElement('style');
      st.textContent = '.bac{transform-box:fill-box;transform-origin:center;animation:wig 2.4s ease-in-out infinite alternate}@keyframes wig{to{translate:1.5px -1px;scale:1.15}}';
      document.head.append(st);
    }
  }

  const lens = $('lens'), range = $('splitRange');
  const setSplit = v => { range.value = v; lens.style.setProperty('--x', v + '%'); };
  range.addEventListener('input', () => setSplit(range.value));
  let dragging = false;
  const fromPointer = e => {
    const b = lens.getBoundingClientRect();
    setSplit(Math.round(Math.min(96, Math.max(4, (e.clientX - b.left) / b.width * 100))));
  };
  lens.addEventListener('pointerdown', e => { dragging = true; lens.setPointerCapture(e.pointerId); fromPointer(e); });
  lens.addEventListener('pointermove', e => { if (dragging || e.pointerType === 'mouse') fromPointer(e); });
  lens.addEventListener('pointerup', () => { dragging = false; });

  /* ---------- Ticker ---------- */
  {
    const items = ['No porosa', 'No absorbe olores', 'Acero AISI 304', 'Corte láser', 'Fabricación propia', 'Se lava en segundos'];
    const run = items.map(t => `<span>${t}</span>`).join('');
    $('ticker').innerHTML = run + run + run + run;
  }

  /* ---------- Comparativa ---------- */
  {
    const Y = '<span class="yes" aria-label="Sí">✓</span>', N = '<span class="no" aria-label="No">✕</span>';
    const M = t => `<span class="mid" aria-label="A medias">~</span><em>${t}</em>`;
    const rows = [
      ['Superficie no porosa', N, M('se raya y se abre'), Y],
      ['No retiene olores', N, N, Y],
      ['No absorbe jugos de carne cruda', N, M('en las rayas'), Y],
      ['No suelta astillas ni microplásticos', M('astillas'), N, Y],
      ['Se lava con agua caliente sin deformarse', N, M('se curva'), Y],
      ['Dura toda la vida', N, N, Y],
    ];
    $('cmpBody').innerHTML = rows.map(([t, a, b, c]) =>
      `<tr><td>${t}</td><td>${a}</td><td>${b}</td><td class="win">${c}</td></tr>`).join('');
  }

  /* ---------- Plano: puntos y especificaciones enlazados ---------- */
  {
    const specs = [
      ['A', 250, 200, 'Acero inoxidable AISI 304', 'El mismo acero de las mesadas de cocina profesional. Grado alimenticio, no se oxida.'],
      ['B', 451, 160, 'Manija calada', 'Para levantarla con una mano y colgarla en la pared.'],
      ['C', 438, 318, 'Logo grabado a láser', 'No es una etiqueta ni una pintura: está marcado en el acero.'],
      ['D', 88, 58, 'Corte láser de fibra', 'Bordes prolijos y esquinas redondeadas, sin cantos filosos.'],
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
        text: 'Manija calada y logo grabado. La medida para todos los días.', price: '$28.000', old: '$35.000', badge: 'Lanzamiento', featured: true },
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
      const edge = s * (vh + blade.offsetHeight + half + 40);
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
      nav.classList.toggle('on-steel', !past && edge > 90);
      waF.classList.toggle('show', p > .85 || past);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    frame();
  }
}
