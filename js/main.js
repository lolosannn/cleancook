{
  const NS = 'http://www.w3.org/2000/svg';
  const WA = 'https://wa.me/5491169954180?text=';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aleatorio con semilla: la madera se dibuja igual en cada visita
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const r = (a, b) => a + rnd() * (b - a);

  /* ---------- Madera degradada (hero) ---------- */
  const wood = document.getElementById('woodSvg');
  {
    const W = 1600, H = 1000;
    wood.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let scratches = '';
    for (let i = 0; i < 420; i++) {
      const x = r(0, W), y = r(0, H), len = r(30, 280);
      const ang = (rnd() < .5 ? r(15, 60) : r(120, 165)) * Math.PI / 180;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const w = r(.6, 2.6).toFixed(1);
      scratches += `<path d="M${x|0} ${y|0}L${x2|0} ${y2|0}" stroke="#0e0906" stroke-width="${w}" opacity="${r(.35,.85).toFixed(2)}"/>`
                 + `<path d="M${(x+1.5)|0} ${(y+1.5)|0}L${(x2+1.5)|0} ${(y2+1.5)|0}" stroke="#9c7a58" stroke-width=".7" opacity="${r(.1,.3).toFixed(2)}"/>`;
    }
    let stains = '';
    const tones = ['#120b07', '#120b07', '#3a1410', '#4d4a2b', '#1c1710'];
    for (let i = 0; i < 34; i++) {
      stains += `<ellipse cx="${r(0,W)|0}" cy="${r(0,H)|0}" rx="${r(18,110)|0}" ry="${r(10,60)|0}" fill="${tones[i % tones.length]}" opacity="${r(.25,.6).toFixed(2)}" transform="rotate(${r(-30,30)|0})"/>`;
    }
    let spores = '';
    for (let c = 0; c < 9; c++) {
      const cx = r(0, W), cy = r(0, H);
      for (let i = 0; i < 26; i++) spores += `<circle cx="${(cx + r(-40,40))|0}" cy="${(cy + r(-28,28))|0}" r="${r(1,3.4).toFixed(1)}" fill="${rnd()<.5?'#6f6a3a':'#2a2418'}" opacity=".8"/>`;
    }
    wood.innerHTML = `
      <defs>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.06" numOctaves="4" seed="3"/>
          <feColorMatrix values="0.55 0 0 0 0.10  0.40 0 0 0 0.07  0.28 0 0 0 0.05  0 0 0 0 1"/>
        </filter>
        <filter id="soft"><feGaussianBlur stdDeviation="9"/></filter>
        <filter id="wet"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9"/>
          <feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.03  0 0 0 -1.2 0.9"/></filter>
      </defs>
      <rect width="${W}" height="${H}" filter="url(#grain)"/>
      <g filter="url(#soft)">${stains}</g>
      <rect width="${W}" height="${H}" filter="url(#wet)" opacity=".35"/>
      <g fill="none" stroke-linecap="round">${scratches}</g>
      <g>${spores}</g>`;
  }

  /* ---------- Microscopio: fibras con bacterias ---------- */
  const micro = document.getElementById('microWood');
  {
    let cracks = '', bact = '';
    for (let i = 0; i < 7; i++) {
      let x = r(20, 380), y = -10, d = `M${x|0} ${y}`;
      const pts = [];
      while (y < 410) { y += r(14, 30); x += r(-10, 10); d += `L${x|0} ${y|0}`; pts.push([x, y]); }
      cracks += `<path d="${d}" stroke="#0b0705" stroke-width="${r(4,11).toFixed(1)}" fill="none" stroke-linejoin="round"/>`;
      pts.forEach(([px, py], k) => {
        if (k % 2) return;
        for (let j = 0; j < 3; j++) {
          const col = rnd() < .6 ? '#a9bf4f' : '#d58a7a';
          bact += `<ellipse class="bac" cx="${(px + r(-6,6))|0}" cy="${(py + r(-8,8))|0}" rx="${r(2,4.5).toFixed(1)}" ry="${r(1.3,2.2).toFixed(1)}" fill="${col}" transform="rotate(${r(0,180)|0} ${px|0} ${py|0})" style="animation-delay:${r(0,2).toFixed(2)}s"/>`;
        }
      });
    }
    micro.innerHTML = `
      <defs><filter id="fib" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09 0.006" numOctaves="4" seed="5"/>
        <feColorMatrix values="0.6 0 0 0 0.12  0.45 0 0 0 0.08  0.3 0 0 0 0.05  0 0 0 0 1"/>
      </filter></defs>
      <rect width="400" height="400" filter="url(#fib)"/>
      <rect width="400" height="400" fill="#2a1a10" opacity=".25"/>
      ${cracks}<g>${bact}</g>`;
    if (!reduce) {
      const st = document.createElement('style');
      st.textContent = '.bac{transform-box:fill-box;transform-origin:center;animation:wig 2.4s ease-in-out infinite alternate}@keyframes wig{to{translate:1.5px -1px}}';
      document.head.append(st);
    }
  }

  const lens = document.getElementById('lens');
  const range = document.getElementById('splitRange');
  range.addEventListener('input', () => lens.style.setProperty('--x', range.value + '%'));
  lens.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || e.buttons) {
      const b = lens.getBoundingClientRect();
      const v = Math.round(Math.min(95, Math.max(5, (e.clientX - b.left) / b.width * 100)));
      range.value = v; lens.style.setProperty('--x', v + '%');
    }
  });

  /* ---------- Comparativa ---------- */
  const Y = '<span class="yes" aria-label="Sí">✓</span>', N = '<span class="no" aria-label="No">✕</span>', M = t => `<span class="mid" aria-label="A medias">~</span><em>${t}</em>`;
  const rows = [
    ['Superficie no porosa', N, M('se raya y se abre'), Y],
    ['No retiene olores', N, N, Y],
    ['No absorbe jugos de carne cruda', N, M('en las rayas'), Y],
    ['No suelta astillas ni microplásticos', M('astillas'), N, Y],
    ['Se lava con agua caliente sin deformarse', N, M('se curva'), Y],
    ['Dura toda la vida', N, N, Y],
  ];
  document.getElementById('cmpBody').innerHTML = rows.map(([t, a, b, c]) =>
    `<tr><td>${t}</td><td>${a}</td><td>${b}</td><td class="win">${c}</td></tr>`).join('');

  /* ---------- Modelos ---------- */
  const models = [
    { name: 'Clásica', size: '33 × 42,5 cm', img: 'assets/tabla-33x42.jpg', alt: 'Tabla clásica Clean Cook con manija calada',
      text: 'Manija calada y logo grabado. La medida para todos los días.', price: '$28.000', old: '$35.000', badge: 'Lanzamiento', featured: true },
    { name: 'XL', size: '50 × 37,5 cm', img: '', text: 'Para asados, pastas y cortes grandes. Más superficie, mismo acero.', price: '' },
    { name: 'Que no se mueve', size: 'Con pestaña de apoyo', img: 'assets/tabla-borde.jpg', alt: 'Tabla Clean Cook calzada en el borde de la mesada',
      text: 'Se calza en el borde de la mesada y no se desliza mientras cortás.', price: '' },
  ];
  document.getElementById('models').innerHTML = models.map(m => {
    const msg = encodeURIComponent(`¡Hola Clean Cook! Quiero la tabla ${m.name} (${m.size}).`);
    const ph = m.img ? `<img src="${m.img}" alt="${m.alt}">` : `<span class="slot"></span>`;
    const price = m.price ? `<b>${m.price}</b>${m.old ? `<s>${m.old}</s>` : ''}` : `<span>Precio por WhatsApp</span>`;
    return `<article class="card${m.featured ? ' featured' : ''}">
      <div class="ph">${ph}${m.badge ? `<span class="badge">${m.badge}</span>` : ''}</div>
      <div class="bd"><h4>${m.name}</h4><span class="size">${m.size}</span><p>${m.text}</p>
        <div class="price">${price}</div>
        <a class="btn${m.featured ? '' : ' btn-dark'}" style="${m.featured ? '' : 'border:1px solid #2b3038'}" href="${WA}${msg}" rel="noopener">Pedir por WhatsApp</a>
      </div></article>`;
  }).join('');

  /* ---------- Scroll: la guillotina ---------- */
  const hero = document.getElementById('hero');
  const clean = document.getElementById('clean');
  const blade = document.getElementById('blade');
  const nav = document.querySelector('.nav');
  const clamp = v => Math.min(1, Math.max(0, v));
  let ticking = false;

  const frame = () => {
    ticking = false;
    const vh = innerHeight, b = hero.getBoundingClientRect();
    const p = clamp(-b.top / (b.height - vh));
    const s = clamp((p - .04) / .64);
    const half = Math.tan(3 * Math.PI / 180) * innerWidth * .6;
    const edge = s * (vh * 1.46 + half + 40);
    blade.style.setProperty('--edge-px', edge + 'px');
    blade.style.setProperty('--debris', Math.min(1, s * 8, (1 - s) * 8));
    clean.style.clipPath = `polygon(0 0,100% 0,100% ${edge - half}px,0 ${edge + half}px)`;
    clean.style.setProperty('--reveal', clamp((p - .5) / .22));
    nav.classList.toggle('solid', b.bottom < 80);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();
}
