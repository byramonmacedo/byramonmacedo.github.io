(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const content = $('#content');
  // a roda do mouse rola o painel também sobre o menu lateral e o topo; no fim, a página segue
  let rAlvo = 0, rId = 0;
  const rolaPainel = window.rolaPainel = e => {
    if (e.ctrlKey || !e.deltaY || getComputedStyle(content).overflowY === 'visible') return false;
    const max = content.scrollHeight - content.clientHeight, de = rId ? rAlvo : content.scrollTop;
    const para = Math.max(0, Math.min(max, de + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? content.clientHeight : 1)));
    if (Math.abs(para - de) < 1) return !!rId;
    rAlvo = para;
    const passo = () => {
      const f = rAlvo - content.scrollTop;
      if (Math.abs(f) < 1.5) { content.scrollTop = rAlvo; rId = 0; return; }
      const antes = content.scrollTop; content.scrollTop = antes + (Math.abs(f * .24) < 1 ? Math.sign(f) : f * .24);
      rId = content.scrollTop === antes ? 0 : requestAnimationFrame(passo);
    };
    if (!rId) rId = requestAnimationFrame(passo);
    return true;
  };
  app.addEventListener('wheel', e => { if (!content.contains(e.target) && rolaPainel(e)) e.preventDefault(); }, { passive: false });
  const DEMO = new URLSearchParams(location.search).has('demo');
  const REDUCE = (matchMedia('(prefers-reduced-motion: reduce)').matches && !/Android/i.test(navigator.userAgent));
  const NS = 'http://www.w3.org/2000/svg';
  const fmt = (n, dec = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const ease = t => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ------------------------------------------------------------------ data (fictícios) */
  const SCHOOLS = ['EMEF Jardim Aurora', 'EM Vale do Sol', 'EMEI Pequenos Passos', 'CEI Arco-Íris', 'EM Bosque Azul', 'EMEF Novo Horizonte', 'Escola Estadual Monte Claro', 'Colégio Ponte Nova'];
  const MEDIA = [3.54, 3.41, 3.32, 3.18, 3.05, 2.94, 2.81, 2.63];
  const DATA = {
    anual: {
      adesao: 72, ativos: 180, inativos: 70, faltam: 20,
      title: 'Adesão ao AVA mês a mês', sub: '% de professores com ao menos um lançamento no diário · 2026',
      labels: ['Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set'], tipSuffix: ' · 2026',
      values: [41, 48, 55, 58, 61, 66, 69, 72],
      planos: 128, planosPct: 71, materias: 151, materiasPct: 84, conceitos: 142, conceitosPct: 79, freq: 180,
      rank: [[91, 22, 24], [84, 21, 25], [88, 15, 17], [76, 13, 17], [69, 18, 26], [72, 21, 29], [64, 16, 25], [58, 14, 24]],
      rankLabel: 'ano letivo 2026'
    },
    mensal: {
      adesao: 66, ativos: 164, inativos: 86, faltam: 36,
      title: 'Adesão ao AVA no mês', sub: '% de professores com lançamento no diário · setembro/2026, acumulado',
      labels: ['01/09', '04/09', '08/09', '11/09', '15/09', '18/09', '22/09', '24/09'], tipSuffix: ' · setembro',
      values: [18, 29, 38, 45, 52, 58, 63, 66],
      planos: 97, planosPct: 59, materias: 132, materiasPct: 80, conceitos: 58, conceitosPct: 35, freq: 164,
      rank: [[86, 21, 24], [79, 20, 25], [83, 14, 17], [70, 12, 17], [61, 16, 26], [66, 19, 29], [57, 14, 25], [52, 12, 24]],
      rankLabel: 'setembro/2026'
    },
    personalizado: {
      adesao: 69, ativos: 172, inativos: 78, faltam: 28,
      title: 'Adesão ao AVA por semana', sub: '% acumulado por semana · 01/08 a 24/09/2026',
      labels: ['1ª ago', '2ª ago', '3ª ago', '4ª ago', '1ª set', '2ª set', '3ª set', '4ª set'], tipSuffix: ' · 2026',
      values: [22, 34, 43, 51, 57, 62, 66, 69],
      planos: 115, planosPct: 67, materias: 144, materiasPct: 84, conceitos: 121, conceitosPct: 70, freq: 172,
      rank: [[89, 21, 24], [81, 20, 25], [86, 15, 17], [73, 12, 17], [65, 17, 26], [70, 20, 29], [60, 15, 25], [55, 13, 24]],
      rankLabel: '01/08 a 24/09/2026'
    }
  };
  const SEGMENTS = [
    ['Ensino Fundamental I', 96, 38, '#1f5fd9'], ['Educação Infantil', 64, 26, '#f47b20'], ['Ensino Fundamental II', 58, 23, '#1baf7a'],
    ['EJA', 14, 6, '#eda100'], ['AEE', 11, 4, '#e87ba4'], ['Auxiliar mediador', 7, 3, '#4a3aa7']
  ];
  const AFAST = [['LP – Licença Prêmio', 18], ['AF – INSS', 9], ['LG – Licença Gestante', 6], ['LM – Licença Médica', 5], ['Readaptação de função', 3], ['ACT – Acidente de trabalho', 1]];
  const RACA = [['Parda', 1512, '42%', 42, '#1f5fd9'], ['Branca', 1304, '36%', 36, '#f47b20'], ['Preta', 402, '11%', 11, '#1baf7a'], ['Não declarada', 320, '9%', 9, '#eda100'], ['Amarela', 38, '1%', 1, '#e87ba4'], ['Indígena', 12, '0,3%', 0.3, '#4a3aa7']];
  const YEARS = [['2024', 3.05], ['2025', 3.09], ['2026', 3.12]];

  let period = 'anual';
  /* filtros: tudo o que aparece na tela sai de cur(), que combina período, ano, mês, datas e unidade */
  const F = { ano: '2026', mes: 'Setembro', de: 0, ate: 7, unidade: -1 };
  const PESO = { '2026': 1, '2025': .9, '2024': .78 }, MES = { Setembro: [1, '09'], Agosto: [.94, '08'], Julho: [.88, '07'], Junho: [.83, '06'] };
  const reparte = (lista, total) => { // divide o total na proporção da lista, sem perder ninguém no arredondamento
    const soma = lista.reduce((a, b) => a + b, 0), q = lista.map(v => v * total / soma), r = q.map(Math.floor);
    let falta = total - r.reduce((a, b) => a + b, 0);
    q.map((v, i) => [v - r[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { r[i]++; falta--; } });
    return r;
  };
  function cur() {
    const b = DATA[period], ano = period === 'personalizado' ? '2026' : F.ano;
    let k = PESO[ano]; if (period === 'mensal') k *= MES[F.mes][0];
    const txt = t => { t = t.replace('2026', ano); return period === 'mensal' ? t.replace('setembro', F.mes.toLowerCase()).replace('/09', '/' + MES[F.mes][1]) : t; };
    let labels = b.labels.map(txt), values = b.values;
    if (period === 'personalizado') { labels = labels.slice(F.de, F.ate + 1); values = values.slice(F.de, F.ate + 1); k = values[values.length - 1] / b.adesao; }
    const rank = b.rank.map(([p, at, tot]) => k === 1 ? [p, at, tot] : [Math.round(p * k), Math.round(at * k), tot]);
    const u = F.unidade, total = u < 0 ? 250 : rank[u][2];
    const adesao = u < 0 ? Math.round(b.adesao * k) : rank[u][0];
    const ativos = u < 0 ? (k === 1 ? b.ativos : Math.round(total * adesao / 100)) : rank[u][1];
    const base = values[values.length - 1];
    const D = { adesao, ativos, total, inativos: total - ativos, faltam: Math.max(0, Math.ceil(total * .8) - ativos), title: b.title, sub: txt(b.sub), labels,
      tipSuffix: txt(b.tipSuffix), values: values.map(v => Math.round(v * adesao / base)), freq: ativos, rank, rankLabel: txt(b.rankLabel) };
    if (period === 'personalizado') { D.sub = `% acumulado por semana · ${$('#de').value.split('-').reverse().join('/')} a ${$('#ate').value.split('-').reverse().join('/')}`; D.rankLabel = D.sub.split('· ')[1]; }
    ['planos', 'materias', 'conceitos'].forEach(c => { D[c + 'Pct'] = b[c + 'Pct']; D[c] = ativos === b.ativos ? b[c] : Math.round(ativos * b[c + 'Pct'] / 100); });
    return D;
  }
  const shown = {}; // current numbers on screen

  /* ------------------------------------------------------------------ helpers */
  function tween(dur, step, done) {
    if (REDUCE || dur <= 0) { step(1); done && done(); return; }
    const t0 = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - t0) / dur);
      step(ease(t));
      if (t < 1) requestAnimationFrame(tick); else done && done();
    };
    requestAnimationFrame(tick);
  }
  function setNum(key, to, dur = 1000) {
    const els = $$(`[data-k="${key}"]`);
    const from = shown[key] ?? 0;
    shown[key] = to;
    tween(dur, p => {
      const v = Math.round(lerp(from, to, p));
      els.forEach(el => { el.textContent = fmt(v) + (el.dataset.suffix || ''); });
    });
  }
  // número certo já escrito antes da animação: nunca fica zerado enquanto o bloco não aparece
  const poe = ks => ks.forEach(k => $$('[data-k="' + k + '"]').forEach(el => { el.textContent = fmt(cur()[k]) + (el.dataset.suffix || ''); }));
  function countOnce(el, dur = 1100) {
    const to = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const suf = el.dataset.suffix || '';
    tween(dur, p => { el.textContent = fmt(lerp(0, to, p), dec) + suf; });
  }
  function svg(tag, attrs = {}, parent) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function showTip(tip, wrap, x, y, title, sub) {
    tip.hidden = false;
    tip.querySelector('b').textContent = title;
    tip.querySelector('span').textContent = sub;
    const w = wrap.clientWidth;
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half + 4, Math.min(w - half - 4, x)) + 'px';
    tip.style.top = y + 'px';
  }

  /* ------------------------------------------------------------------ toast */
  const toast = $('#toast');
  let toastTimer;
  function notify(title, sub, kind = 'ok') {
    if (DEMO) return;
    $('#toastTitle').textContent = title;
    $('#toastSub').textContent = sub;
    toast.classList.toggle('is-info', kind === 'info');
    toast.hidden = false;
    toast.style.animation = 'none'; void toast.offsetWidth; toast.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3400);
  }

  /* ------------------------------------------------------------------ line chart */
  const lineSvg = $('#line'), lineWrap = $('#lineWrap'), lineTip = $('#lineTip');
  const line = { values: DATA.anual.values.map(() => 0), labels: DATA.anual.labels, reveal: 0, hot: -1 };
  function lineGeom(w) {
    const pad = { l: 46, r: 34, t: 34, b: 34 };
    const h = lineWrap.clientHeight || 290;
    const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const X = i => pad.l + pw * i / (line.values.length - 1);
    const Y = v => pad.t + ph * (1 - v / 100);
    return { pad, h, pw, ph, X, Y };
  }
  function drawLine() {
    const w = lineWrap.clientWidth || 700;
    const g = lineGeom(w);
    lineSvg.setAttribute('viewBox', `0 0 ${w} ${g.h}`);
    lineSvg.textContent = '';
    const defs = svg('defs', {}, lineSvg);
    const grad = svg('linearGradient', { id: 'areaGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svg('stop', { offset: '0%', 'stop-color': '#1f5fd9', 'stop-opacity': '.16' }, grad);
    svg('stop', { offset: '100%', 'stop-color': '#1f5fd9', 'stop-opacity': '.03' }, grad);
    const clip = svg('clipPath', { id: 'lineClip' }, defs);
    svg('rect', { x: 0, y: 0, width: g.pad.l + (w - g.pad.l) * line.reveal + 8, height: g.h }, clip);

    [0, 25, 50, 75, 100].forEach(v => {
      svg('line', { class: 'grid', x1: g.pad.l, x2: w - g.pad.r + 10, y1: g.Y(v), y2: g.Y(v) }, lineSvg);
      const t = svg('text', { x: g.pad.l - 10, y: g.Y(v) + 4, 'text-anchor': 'end' }, lineSvg); t.textContent = v + '%';
    });
    const pulo = g.pw / line.labels.length < 44 && line.labels[0].length > 4 ? 2 : 1, fim = line.labels.length - 1;
    line.labels.forEach((l, i) => {
      if ((fim - i) % pulo) return; // rótulo longo em tela estreita: mostra um sim, um não
      const t = svg('text', { x: g.X(i), y: g.h - 8, 'text-anchor': 'middle' }, lineSvg); t.textContent = l;
    });
    // meta 80%
    svg('line', { class: 'goal-line', x1: g.pad.l, x2: w - g.pad.r + 10, y1: g.Y(80), y2: g.Y(80) }, lineSvg);
    const tag = svg('g', { class: 'goal-tag', transform: `translate(${g.pad.l + 12},${g.Y(80) - 26})` }, lineSvg);
    svg('rect', { width: 72, height: 22, rx: 6 }, tag);
    const tt = svg('text', { x: 36, y: 15, 'text-anchor': 'middle' }, tag); tt.textContent = 'Meta 80%';

    const pts = line.values.map((v, i) => [g.X(i), g.Y(v)]);
    const grp = svg('g', { 'clip-path': 'url(#lineClip)' }, lineSvg);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    svg('path', { class: 'area', d: `${d} L${pts[pts.length - 1][0]} ${g.Y(0)} L${pts[0][0]} ${g.Y(0)} Z` }, grp);
    svg('path', { class: 'path', d }, grp);
    if (line.hot >= 0) svg('line', { class: 'hover-line', x1: pts[line.hot][0], x2: pts[line.hot][0], y1: g.pad.t - 6, y2: g.Y(0) }, grp);
    pts.forEach((p, i) => {
      const last = i === pts.length - 1;
      svg('circle', { class: (last ? 'end-pt ' : '') + 'pt' + (i === line.hot ? ' is-hot' : ''), cx: p[0], cy: p[1], r: last ? 6.5 : 4.2 }, grp);
    });
    if (line.reveal > .98) {
      const lp = pts[pts.length - 1];
      const val = Math.round(line.values[line.values.length - 1]);
      const b = svg('g', { class: 'badge', transform: `translate(${lp[0] - 23},${lp[1] - 36})` }, lineSvg);
      svg('rect', { width: 46, height: 24, rx: 7 }, b);
      const bt = svg('text', { x: 23, y: 16.5, 'text-anchor': 'middle' }, b); bt.textContent = val + '%';
    }
  }
  function animateLineIn() {
    line.values = cur().values.slice();
    line.labels = cur().labels;
    tween(1300, p => { line.reveal = p; drawLine(); });
  }
  function morphLine(to) {
    const from = line.values.slice();
    line.labels = cur().labels; line.hot = -1; lineTip.hidden = true;
    tween(750, p => { line.values = to.map((v, i) => lerp(from[i] ?? from[from.length - 1], v, p)); drawLine(); });
  }
  const passaLinha = e => {
    if (line.reveal < 1) return;
    const r = lineWrap.getBoundingClientRect();
    const g = lineGeom(r.width);
    const x = e.clientX - r.left;
    let best = 0, bd = 1e9;
    line.values.forEach((v, i) => { const dd = Math.abs(g.X(i) - x); if (dd < bd) { bd = dd; best = i; } });
    if (line.hot !== best) { line.hot = best; drawLine(); }
    const D = cur();
    showTip(lineTip, lineWrap, g.X(best), g.Y(line.values[best]), D.labels[best] + D.tipSuffix, Math.round(D.values[best]) + '% de adesão');
  };
  ['pointermove', 'pointerdown'].forEach(t => lineWrap.addEventListener(t, passaLinha));
  lineWrap.addEventListener('mouseleave', () => { line.hot = -1; lineTip.hidden = true; drawLine(); });

  /* ------------------------------------------------------------------ donut */
  const donut = $('#donut'), donutTip = $('#donutTip'), legend = $('#dLegend');
  const R = 72, C = 2 * Math.PI * R, GAP = 2.2;
  let segs = SEGMENTS.map(x => x.slice());
  const arcs = SEGMENTS.map(([name, n, pct, color], i) => {
    const c = svg('circle', { cx: 100, cy: 100, r: R, stroke: color, 'stroke-dasharray': `0 ${C}` }, donut);
    c.dataset.i = i;
    const li = document.createElement('li');
    li.dataset.i = i;
    li.innerHTML = `<i style="background:${color}"></i><span>${name}</span><b>${n}</b><em>${pct}%</em>`;
    legend.appendChild(li);
    return c;
  });
  function drawDonut(p) {
    let off = 0;
    const total = segs.reduce((a, s) => a + s[1], 0);
    segs.forEach((s, i) => {
      const len = Math.max(0, (s[1] / total) * C * p - GAP);
      arcs[i].setAttribute('stroke-dasharray', `${len} ${C}`);
      arcs[i].setAttribute('stroke-dashoffset', -off);
      off += (s[1] / total) * C * p;
    });
  }
  drawDonut(0);
  function hotSeg(i, ev) {
    arcs.forEach((a, j) => { a.classList.toggle('is-hot', j === i); a.classList.toggle('is-dim', i >= 0 && j !== i); });
    $$('li', legend).forEach((li, j) => li.classList.toggle('is-hot', j === i));
    const s = segs[i];
    if (i >= 0) {
      $('#donutNum').textContent = s[1];
      $('#donutLbl').textContent = s[0];
      if (ev) {
        const box = $('.donut-box').getBoundingClientRect();
        showTip(donutTip, $('.donut-box'), ev.clientX - box.left, ev.clientY - box.top, s[0], `${s[1]} professores · ${s[2]}%`);
      }
    } else {
      $('#donutNum').textContent = segs.reduce((a, x) => a + x[1], 0);
      $('#donutLbl').textContent = 'professores';
      donutTip.hidden = true;
    }
  }
  arcs.forEach((a, i) => {
    ['pointermove', 'pointerdown'].forEach(t => a.addEventListener(t, e => hotSeg(i, e)));
    a.addEventListener('mouseleave', () => hotSeg(-1));
  });
  $$('li', legend).forEach((li, i) => {
    li.addEventListener('mouseenter', () => hotSeg(i)); li.addEventListener('click', () => hotSeg(i));
    li.addEventListener('mouseleave', () => hotSeg(-1));
  });

  /* ------------------------------------------------------------------ vertical bars */
  const vSvg = $('#vbars'), vTip = $('#vTip');
  const vb = { keys: ['freq', 'materias', 'conceitos', 'planos'], labels: ['Frequência', 'Matérias lecionadas', 'Conceitos', 'Planos de aula'], vals: [0, 0, 0, 0] };
  function drawBars() {
    const wrap = vSvg.parentElement;
    const w = wrap.clientWidth || 600, h = 270;
    const pad = { l: 44, r: 10, t: 22, b: 34 };
    vSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    vSvg.style.height = h + 'px';
    vSvg.textContent = '';
    const ph = h - pad.t - pad.b, pw = w - pad.l - pad.r;
    const teto = F.unidade < 0 ? 250 : 30, Y = v => pad.t + ph * (1 - v / teto);
    [0, 1, 2, 3, 4, 5].map(q => q * teto / 5).forEach(v => {
      svg('line', { class: 'grid', x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v) }, vSvg);
      const t = svg('text', { x: pad.l - 12, y: Y(v) + 4, 'text-anchor': 'end' }, vSvg); t.textContent = v;
    });
    const slot = pw / 4, bw = Math.min(26, slot * .32);
    vb.vals.forEach((v, i) => {
      const cx = pad.l + slot * i + slot / 2;
      const r = svg('rect', { class: 'b', x: cx - bw / 2, y: Y(v), width: bw, height: Math.max(0, Y(0) - Y(v)), rx: 3 }, vSvg);
      ['pointermove', 'pointerdown'].forEach(t => r.addEventListener(t, e => {
        const box = wrap.getBoundingClientRect();
        showTip(vTip, wrap, e.clientX - box.left, Y(v) * (box.height / h) - 4, vb.labels[i], `${Math.round(cur()[vb.keys[i]])} professores`);
      }));
      r.addEventListener('mouseleave', () => { vTip.hidden = true; });
      if (v > 0) { const t = svg('text', { class: 'val', x: cx, y: Y(v) - 8, 'text-anchor': 'middle' }, vSvg); t.textContent = Math.round(v); }
      const l = svg('text', { class: 'lbl', x: cx, y: h - 8, 'text-anchor': 'middle' }, vSvg); l.textContent = w < 290 ? ['Freq.', 'Matérias', 'Conc.', 'Planos'][i] : w < 420 ? ['Frequência', 'Matérias', 'Conceitos', 'Planos'][i] : vb.labels[i];
    });
  }
  function morphBars(dur = 900) {
    const from = vb.vals.slice();
    const to = vb.keys.map(k => cur()[k]);
    tween(dur, p => { vb.vals = from.map((v, i) => lerp(v, to[i], p)); drawBars(); });
  }

  /* ------------------------------------------------------------------ afastamentos, raça/cor, anos */
  const hb = $('#hbars');
  AFAST.forEach(([name, n]) => {
    const row = document.createElement('div');
    row.className = 'hb';
    row.innerHTML = `<span>${name}</span><div class="hb-track"><i class="hb-fill" data-w="${n / 20 * 100}" title="${n} ${n === 1 ? 'professor' : 'professores'}"></i><b class="hb-val" data-l="${n / 20 * 100}">${n}</b></div>`;
    hb.appendChild(row);
  });
  const stack = $('#stack'), sLeg = $('#sLegend'), sTip = $('#sTip');
  RACA.forEach(([name, n, pctTxt, pct, color]) => {
    const seg = document.createElement('i');
    seg.style.background = color;
    seg.dataset.w = Math.max(pct, .6);
    ['pointermove', 'pointerdown'].forEach(t => seg.addEventListener(t, e => {
      const card = stack.closest('.card').getBoundingClientRect();
      showTip(sTip, stack.closest('.card'), e.clientX - card.left, stack.getBoundingClientRect().top - card.top - 2, name, `${seg.dataset.n || fmt(n)} alunos · ${pctTxt}`);
    }));
    seg.addEventListener('mouseleave', () => { sTip.hidden = true; });
    stack.appendChild(seg);
    const li = document.createElement('li');
    li.innerHTML = `<i style="background:${color}"></i><span>${name}</span><b>${fmt(n)}</b><em>${pctTxt}</em>`;
    sLeg.appendChild(li);
  });
  // legend order like the prototype: 3 columns, row-major
  const years = $('#years');
  YEARS.forEach(([y, v], i) => {
    const d = document.createElement('div');
    d.className = 'yr' + (i === YEARS.length - 1 ? ' is-now' : '');
    d.innerHTML = `<b>${fmt(v, 2)}</b><i data-h="${Math.round((v - 2.68) * 150)}"></i><small>${y}</small>`;
    years.appendChild(d);
  });

  /* ------------------------------------------------------------------ ranking */
  const body = $('#rankBody');
  const starSvg = '<svg viewBox="0 0 24 24"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z"/></svg>';
  SCHOOLS.forEach((name, i) => {
    const tr = document.createElement('tr');
    const medal = i < 3 ? `<span class="medal m${i + 1}">${starSvg}<sup><span>${i + 1}</span></sup></span>` : `<span class="medal">${i + 1}</span>`;
    tr.innerHTML = `<td>${medal}</td><td class="school">${name}</td>
      <td><div class="cell-bar c-blue"><div class="tr"><i data-w="${MEDIA[i] / 4 * 100}"></i></div><b>${fmt(MEDIA[i], 2)}</b></div></td>
      <td><div class="cell-bar c-green"><div class="tr"><i class="ad"></i></div><b class="adv">0%</b></div></td>
      <td class="act">0 de 0</td>`;
    body.appendChild(tr);
  });
  const rankShown = SCHOOLS.map(() => [0, 0]);
  function updateRank(animate = true) {
    const D = cur();
    $('#rankPeriod').textContent = D.rankLabel;
    $$('tr', body).forEach((tr, i) => {
      const [pct, at, tot] = D.rank[i];
      tr.querySelector('.ad').style.width = pct + '%';
      const from = rankShown[i].slice();
      rankShown[i] = [pct, at];
      const b = tr.querySelector('.adv'), act = tr.querySelector('.act');
      tween(animate ? 900 : 0, p => {
        b.textContent = Math.round(lerp(from[0], pct, p)) + '%';
        act.textContent = `${Math.round(lerp(from[1], at, p))} de ${tot}`;
      });
    });
  }

  /* ------------------------------------------------------------------ reveal on view */
  const started = new Set();
  function start(block) {
    if (started.has(block)) return;
    started.add(block);
    switch (block) {
      case 'top':
        app.classList.add('is-live');
        ['adesao', 'ativos', 'inativos', 'faltam', 'total'].forEach(k => setNum(k, cur()[k], 1200));
        setTimeout(() => { $('#ring').style.strokeDasharray = `${cur().adesao} 100`; }, 60);
        break;
      case 'line': animateLineIn(); break;
      case 'donut': tween(1100, drawDonut); break;
      case 'lanc': ['planos', 'planosPct', 'materias', 'materiasPct', 'conceitos', 'conceitosPct', 'freq'].forEach(k => setNum(k, cur()[k], 1100)); break;
      case 'bars': morphBars(1100); break;
      case 'afast':
        $$('.hb-fill', hb).forEach((f, i) => setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 90));
        $$('.hb-val', hb).forEach((v, i) => setTimeout(() => { v.style.left = v.dataset.l + '%'; }, i * 90));
        break;
      case 'raca': $$('i', stack).forEach((s, i) => setTimeout(() => { s.style.width = s.dataset.w + '%'; }, i * 110)); break;
      case 'avg':
        countOnce($('.avg [data-count]'), 1200);
        $$('.yr i', years).forEach((y, i) => setTimeout(() => { y.style.height = y.dataset.h + 'px'; }, i * 140));
        break;
      case 'rank':
        $$('.c-blue i', body).forEach((b, i) => setTimeout(() => { b.style.width = b.dataset.w + '%'; }, i * 70));
        updateRank(true);
        break;
    }
  }
  const watch = [
    ['.mission', 'top'], ['.kpis', 'top'], ['#lineWrap', 'line'], ['.donut-box', 'donut'], ['.lanc', 'lanc'], ['#vbars', 'bars'],
    ['#hbars', 'afast'], ['#stack', 'raca'], ['.years', 'avg'], ['.rank table', 'rank']
  ];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { start(e.target.dataset.block); io.unobserve(e.target); } });
    }, { threshold: .08 });
    watch.forEach(([sel, name]) => { const el = $(sel); if (el) { el.dataset.block = name; io.observe(el); } });
  } else watch.forEach(([, n]) => start(n));

  /* ------------------------------------------------------------------ period switch */
  const NUMS = ['planos', 'planosPct', 'materias', 'materiasPct', 'conceitos', 'conceitosPct', 'freq'];
  function aplica() {
    const D = cur(), u = F.unidade, nome = u < 0 ? '' : SCHOOLS[u];
    $('#lineTitle').textContent = D.title;
    $('#lineSub').textContent = D.sub + (nome ? ' · ' + nome : '');
    $('#mTit').textContent = nome ? `${nome}: chegar a 80% de adesão` : 'Leve a adesão a 80% para acender a constelação “Rede conectada”';
    $('#mSub').textContent = `${D.ativos} de ${D.total} professores ativos no Diário de Classe · ${D.faltam ? `${D.faltam === 1 ? 'falta 1 professor' : `faltam ${D.faltam} professores`}` : 'meta alcançada'}${nome ? '' : ' · +500 XP para a rede'}`;
    $('#mBar').style.setProperty('--w', Math.min(100, D.adesao / 80 * 100) + '%');
    $('#barBase').textContent = `Base: ${D.total} professores ${nome ? 'da unidade' : 'com vínculo na rede'} · escala de 0 a ${u < 0 ? 250 : 30}`;
    if (started.has('top')) {
      ['adesao', 'ativos', 'inativos', 'faltam', 'total'].forEach(k => setNum(k, D[k], 800));
      $('#ring').style.strokeDasharray = `${D.adesao} 100`;
    } else poe(['adesao', 'ativos', 'inativos', 'faltam', 'total']);
    const n = reparte(SEGMENTS.map(x => x[1]), D.total);
    segs = SEGMENTS.map((x, i) => [x[0], n[i], u < 0 ? x[2] : Math.round(n[i] / D.total * 100), x[3]]);
    $$('li', legend).forEach((li, i) => { li.querySelector('b').textContent = segs[i][1]; li.querySelector('em').textContent = segs[i][2] + '%'; });
    if (started.has('donut')) drawDonut(1);
    hotSeg(-1);
    if (started.has('line')) morphLine(D.values); else line.labels = D.labels;
    if (started.has('lanc')) NUMS.forEach(k => setNum(k, D[k], 800)); else poe(NUMS);
    if (started.has('bars')) morphBars(800);
    $$('.hb', hb).forEach((r, i) => {
      const v = u < 0 ? AFAST[i][1] : Math.round(AFAST[i][1] * D.total / 250), f = r.querySelector('.hb-fill'), t = r.querySelector('.hb-val');
      r.hidden = !v; f.dataset.w = t.dataset.l = v / 20 * 100; t.textContent = v;
      if (started.has('afast')) { f.style.width = f.dataset.w + '%'; t.style.left = t.dataset.l + '%'; }
    });
    const al = u < 0 ? RACA.map(x => x[1]) : reparte(RACA.map(x => x[1]), Math.round(3588 * D.total / 250));
    $('#alunos').textContent = fmt(al.reduce((a, b) => a + b, 0));
    $$('li', sLeg).forEach((li, i) => { li.querySelector('b').textContent = fmt(al[i]); stack.children[i].dataset.n = fmt(al[i]); });
    if (started.has('rank')) updateRank(true); else $('#rankPeriod').textContent = D.rankLabel;
    $$('tr', body).forEach((tr, i) => tr.classList.toggle('is-sel', i === u));
  }
  if (!started.has('top')) poe(['adesao', 'ativos', 'inativos', 'faltam', 'total']);
  if (!started.has('lanc')) poe(NUMS);
  function setPeriod(p) {
    if (p === period) return;
    period = p;
    $$('.seg button').forEach(b => { const on = b.dataset.period === p; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    $$('.f-dyn').forEach(el => { el.hidden = el.dataset.show !== p; });
    aplica();
  }
  $$('.seg button').forEach(b => b.addEventListener('click', () => setPeriod(b.dataset.period)));
  const anos = $$('[data-ano]');
  anos.forEach(x => x.addEventListener('change', () => { F.ano = x.value; anos.forEach(o => { if ([...o.options].some(q => q.value === F.ano)) o.value = F.ano; }); aplica(); }));
  $('#mes').addEventListener('change', e => { F.mes = e.target.value; aplica(); });
  $('#unit').addEventListener('change', e => { F.unidade = e.target.selectedIndex - 1; aplica(); });
  const semana = v => Math.max(0, Math.min(7, Math.floor((new Date(v + 'T12:00') - new Date('2026-08-01T12:00')) / 6048e5)));
  const datas = () => {
    const a = $('#de'), b = $('#ate');
    if (!a.value) a.value = a.min; if (!b.value) b.value = b.max;
    if (a.value > b.value) { const t = a.value; a.value = b.value; b.value = t; }
    F.de = semana(a.value); F.ate = semana(b.value);
    if (F.ate === F.de) { if (F.de) F.de--; else F.ate++; }
    aplica();
  };
  $('#de').addEventListener('change', datas); $('#ate').addEventListener('change', datas);
  $('#limpa').addEventListener('click', () => {
    Object.assign(F, { ano: '2026', mes: 'Setembro', de: 0, ate: 7, unidade: -1 });
    anos.forEach(o => { o.value = '2026'; }); $('#mes').value = 'Setembro'; $('#unit').selectedIndex = 0; $('#de').value = $('#de').min; $('#ate').value = $('#ate').max;
    if (period === 'anual') aplica(); else setPeriod('anual');
    notify('Filtros limpos', 'Ano letivo 2026, todas as unidades.');
  });

  /* ------------------------------------------------------------------ actions */
  // no celular quem rola é a página; no computador, só a área do painel
  function rola(alvo) {
    const solto = getComputedStyle(content).overflowY === 'visible', b = REDUCE ? 'auto' : 'smooth', t = alvo ? alvo.getBoundingClientRect().top : 0;
    if (solto) scrollTo({ top: alvo ? t + scrollY - 80 : 0, behavior: b });
    else content.scrollTo({ top: alvo ? t - content.getBoundingClientRect().top + content.scrollTop - 16 : 0, behavior: b });
    if (alvo && alvo.classList.contains('card')) { alvo.classList.remove('flash'); void alvo.offsetWidth; alvo.classList.add('flash'); }
  }
  const lado = $$('.side-item');
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) {
      e.preventDefault();
      rola(a.dataset.go === 'topo' ? null : $(a.dataset.go));
      if (a.classList.contains('side-item')) { lado.forEach(l => l.classList.toggle('is-active', l === a)); app.classList.remove('is-open'); }
    }
    if (e.target.closest('[data-ajuda]')) { e.preventDefault(); app.classList.remove('is-open'); notify('Como usar', 'Escolha período e unidade nos filtros. Toque nos gráficos para ver os valores.', 'info'); }
    if (!e.target.closest('.line-wrap')) { line.hot = -1; if (!lineTip.hidden) { lineTip.hidden = true; drawLine(); } }
    if (!e.target.closest('.donut-wrap')) hotSeg(-1);
    if (!e.target.closest('.vbars-wrap')) vTip.hidden = true;
    if (!e.target.closest('.stack')) sTip.hidden = true;
  });
  $$('.kpi[data-go]').forEach(k => k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.click(); } }));
  $('.side-group').addEventListener('click', e => {
    const btn = e.currentTarget, open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', !open);
    $('.side-nav').classList.toggle('is-closed', open);
  });
  $('.collapse').addEventListener('click', () => {
    if (matchMedia('(max-width:820px)').matches) app.classList.toggle('is-open');
    else { app.classList.toggle('is-collapsed'); setTimeout(redraw, 380); }
  });
  document.addEventListener('click', e => {
    if (app.classList.contains('is-open') && !e.target.closest('.side') && !e.target.closest('.collapse')) app.classList.remove('is-open');
  });

  // Exportar: baixa o ranking do período em CSV (dados fictícios)
  $('.btn-export').addEventListener('click', () => {
    if (DEMO) return;
    const D = cur();
    const rows = [['Posição', 'Escola', 'Média de conceitos', 'Adesão ao AVA (%)', 'Ativos', 'Professores']];
    SCHOOLS.forEach((n, i) => rows.push([i + 1, n, fmt(MEDIA[i], 2), D.rank[i][0], D.rank[i][1], D.rank[i][2]]));
    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `ranking-escolas-${period}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    notify('Exportação iniciada', `ranking-escolas-${period}.csv · ${SCHOOLS.length} registros`);
  });

  // Busca: leva ao quadro ou à escola
  $('.search').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('.search input').value.trim().toLowerCase();
    if (!q) return;
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const nq = norm(q);
    let target = $$('[data-title]').find(el => norm(el.dataset.title).includes(nq));
    if (!target) target = $$('tr', body).find(tr => norm(tr.querySelector('.school').textContent).includes(nq));
    if (!target) { notify('Nada encontrado', 'Tente: ranking, segmento, afastados, conceitos ou o nome de uma escola.', 'info'); return; }
    $('.search input').blur();
    rola(target);
    target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
  });

  /* ------------------------------------------------------------------ resize */
  function redraw() { drawLine(); drawBars(); }
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(redraw, 120); });
  drawLine(); drawBars();
  aplica();

  /* ------------------------------------------------------------------ demo (prévia no card) */
  if (DEMO) {
    document.documentElement.classList.add('is-demo');
    app.classList.add('is-demo');
    const order = ['anual', 'mensal', 'personalizado'];
    let visible = true, running = false, idx = 0, cancel = false;
    const wait = ms => new Promise(r => {
      const t0 = performance.now();
      const loop = now => { if (cancel) return r(); if (!visible) { requestAnimationFrame(loop); return; } if (now - t0 >= ms) r(); else requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    });
    const scrollTo = (y, speed) => new Promise(r => {
      const y0 = content.scrollTop, dist = y - y0, dur = Math.max(600, Math.abs(dist) / speed * 1000);
      let t0 = null;
      const loop = now => {
        if (cancel) return r();
        if (!visible) { t0 = null; requestAnimationFrame(loop); return; }
        if (t0 === null) t0 = now - (content.scrollTop - y0) / (dist || 1) * dur;
        const t = Math.min(1, (now - t0) / dur);
        const k = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        content.scrollTop = y0 + dist * k;
        if (t < 1) requestAnimationFrame(loop); else r();
      };
      requestAnimationFrame(loop);
    });
    async function run() {
      if (running) return; running = true;
      while (!cancel) {
        await wait(2600);
        const max = content.scrollHeight - content.clientHeight;
        await scrollTo(Math.min(max, 560), 260);
        await wait(1400);
        await scrollTo(max, 170);
        await wait(1600);
        await scrollTo(0, 1400);
        idx = (idx + 1) % order.length;
        setPeriod(order[idx]);
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) run(); }, { threshold: .05 }).observe(app);
    } else run();
    addEventListener('message', e => {
      if (!e.data || e.data.bi === undefined) return;
      if (e.data.bi === 'pause') visible = false;
      if (e.data.bi === 'play') { visible = true; run(); }
    });
  }
})();
