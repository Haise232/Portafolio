// ── IA Y AGENTES: diagrama radial del equipo de subagentes ──
(() => {
  const hub = document.getElementById('agentHub');
  if (!hub) return;
  const wrap   = hub.parentElement;
  const svg    = hub.querySelector('.hub-lines');
  const nodes  = [...hub.querySelectorAll('.hub-node')];
  const panels = [...wrap.querySelectorAll('.hub-panel')];
  const NS = 'http://www.w3.org/2000/svg';
  const radial = matchMedia('(min-width: 761px)');

  wrap.classList.add('hub-js');

  const select = (i) => {
    nodes.forEach((n, k) => n.setAttribute('aria-pressed', String(k === i)));
    panels.forEach((p, k) => { p.hidden = k !== i; });
    svg.querySelectorAll('path').forEach((l, k) => l.classList.toggle('on', k === i));
    // los nombres entran uno a uno
    const tags = panels[i].querySelectorAll('.agent-tag');
    tags.forEach((t, k) => { t.style.animationDelay = `${Math.min(k, 30) * 22}ms`; });
    panels[i].classList.remove('enter'); void panels[i].offsetWidth; panels[i].classList.add('enter');
  };

  const layout = () => {
    svg.innerHTML = '';
    if (!radial.matches) {
      nodes.forEach(n => { n.style.left = n.style.top = ''; });
      return;
    }
    const w = hub.offsetWidth, h = hub.offsetHeight;
    const cx = w / 2, cy = h / 2;
    const rx = Math.min(cx - 98, 380), ry = cy - 34;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const active = nodes.findIndex(n => n.getAttribute('aria-pressed') === 'true');
    nodes.forEach((n, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / nodes.length;
      const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      // en porcentaje: si cambia el ancho, los nodos siguen en su sitio
      n.style.left = `${(x / w) * 100}%`;
      n.style.top  = `${(y / h) * 100}%`;
      // conexión curva del núcleo a cada área
      const mx = cx + (x - cx) * 0.5 + (y - cy) * 0.12;
      const my = cy + (y - cy) * 0.5 - (x - cx) * 0.12;
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${cx} ${cy}Q${mx} ${my} ${x} ${y}`);
      p.style.setProperty('--h', n.style.getPropertyValue('--h'));
      if (i === active) p.classList.add('on');
      svg.append(p);
    });
  };

  nodes.forEach((n, i) => {
    n.addEventListener('click', () => select(i));
    n.addEventListener('pointerenter', () => {
      const l = svg.querySelectorAll('path')[i];
      if (l) l.classList.add('hover');
    });
    n.addEventListener('pointerleave', () => svg.querySelectorAll('path.hover').forEach(l => l.classList.remove('hover')));
  });

  // flechas para moverse entre áreas desde el teclado
  hub.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const cur = nodes.indexOf(document.activeElement);
    if (cur < 0) return;
    e.preventDefault();
    const next = (cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + nodes.length) % nodes.length;
    nodes[next].focus();
    select(next);
  });

  layout();
  select(0);
  new ResizeObserver(layout).observe(hub);
  radial.addEventListener('change', layout);
})();
