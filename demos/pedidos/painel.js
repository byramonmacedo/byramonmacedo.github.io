/* Painel administrativo · demonstração. No sistema real, cada ação passa por uma função do banco que confere a sessão. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const { iso, addDays, hoje, brl } = Loja;
  const IC = {
    store: '<path d="M4 10.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.500M2.500 8 5 3h14l2.500 5a3 3 0 0 1-6 0 3.500 3.500 0 0 1-7 0 3 3 0 0 1-6 0M9 21v-6h6v6"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 10h18M8 2v4M16 2v4"/>',
    tag: '<path d="M12.600 2.600A2 2 0 0 0 11.200 2H4a2 2 0 0 0-2 2v7.200a2 2 0 0 0 .6 1.400l8.700 8.700a2.400 2.400 0 0 0 3.400 0l6.600-6.600a2.400 2.400 0 0 0 0-3.400z"/><path d="M7.500 7.500h.01"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-4l-3.500-4.500H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  };
  $$('[data-ic]').forEach(e => { e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[e.dataset.ic]}</svg>`; });
  const PROD = [['Salgados', [['Coxinha', 750], ['Esfiha de carne', 600], ['Croissant de queijo', 900]]], ['Lanches', [['Sanduíche da casa', 2200], ['Hambúrguer', 1900], ['Salada completa', 1800]]], ['Doces', [['Torta de limão', 1200], ['Cookie', 800]]], ['Bebidas', [['Suco natural', 1000], ['Refrigerante', 650], ['Café', 500]]], ['Combos', [['Combo da tarde', 4400], ['Combo lanche', 3400]]]]
    .reduce((a, [g, l]) => a.concat(l.map(([nome, preco]) => ({ g, nome, preco }))), []).map((p, i) => ({ ...p, id: String(i) }));
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const SIT = { normal: 'Normal', sem_entrega: 'Sem entrega', fechado: 'Fechado' };
  const DISP = { pronta_entrega: 'Pronta entrega', sob_encomenda: 'Sob encomenda', indisponivel: 'Indisponível' };
  const fmt = (d, o) => d.toLocaleDateString('pt-BR', o);
  const doIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };

  const fimDoMes = new Date(hoje().getFullYear(), hoje().getMonth() + 1, 0).getDate() - hoje().getDate();
  let st = Loja.ler(), mes = fimDoMes < 7 ? 1 : 0, // no fim do mês, já abre no próximo
     sel = new Set(), prod = new Set(), sit = 'sem_entrega', dsp = 'pronta_entrega', filtro = '', atual = 'agenda', tt;
  const toast = t => { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 2600); };
  const salvar = (f, msg) => { st = Loja.ler(); f(st); Loja.gravar(st); tudo(); toast(msg); };

  /* ---- agenda ---- */
  function agenda() {
    const h = hoje(), m = new Date(h.getFullYear(), h.getMonth() + mes, 1), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    $('#mTit').textContent = fmt(m, { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
    $('#mPrev').disabled = mes === 0;
    let html = '';
    for (let i = 1; i <= n; i++) {
      const d = new Date(m.getFullYear(), m.getMonth(), i), k = iso(d), e = st.dias[k], c = e ? (e.s === 'fechado' ? 'f' : 'e') : '';
      html += `<button type="button" data-k="${k}" class="${c}${k === iso(h) ? ' hj' : ''}" aria-pressed="${sel.has(k)}" aria-label="${fmt(d, { day: 'numeric', month: 'long' })}, ${SIT[e ? e.s : 'normal']}"${d < h ? ' disabled' : ''}${i === 1 ? ` style="grid-column-start:${d.getDay() + 1}"` : ''}>${i}${e ? `<small>${SIT[e.s]}</small>` : ''}</button>`;
    }
    $('#cal').innerHTML = html;
    avisos(); barra();
  }
  // dias seguidos com a mesma situação e o mesmo motivo viram um aviso só
  function avisos() {
    const g = [];
    Object.keys(st.dias).filter(k => k >= iso(hoje())).sort().forEach(k => {
      const e = st.dias[k], u = g[g.length - 1];
      if (u && u.s === e.s && u.m === e.m && iso(addDays(doIso(u.d[u.d.length - 1]), 1)) === k) u.d.push(k); else g.push({ ...e, d: [k] });
    });
    const curto = k => fmt(doIso(k), { weekday: 'short', day: '2-digit', month: '2-digit' });
    const ul = $('#prox'); ul.replaceChildren();
    g.forEach(x => {
      const li = document.createElement('li'), i = document.createElement('i'), dv = document.createElement('div'), t = document.createElement('b'), r = document.createElement('button');
      i.className = x.s === 'fechado' ? 'f' : 'e'; i.textContent = SIT[x.s];
      t.textContent = curto(x.d[0]) + (x.d.length > 1 ? ' a ' + curto(x.d[x.d.length - 1]) : '');
      dv.append(t, x.m || 'Sem motivo');
      r.type = 'button'; r.className = 'mini'; r.textContent = 'Remover';
      r.addEventListener('click', () => { if (!r.dataset.ok) { r.dataset.ok = 1; r.textContent = 'Confirmar?'; setTimeout(() => { delete r.dataset.ok; r.textContent = 'Remover'; }, 3000); return; } salvar(s => x.d.forEach(k => delete s.dias[k]), 'Aviso removido.'); });
      li.append(i, dv, r); ul.append(li);
    });
    if (!g.length) ul.innerHTML = '<li>Nenhum dia sem entrega ou fechado. Tudo funcionando normal.</li>';
  }
  $('#cal').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (sel.has(k)) sel.delete(k); else sel.add(k);
    if (sel.size === 1 && sel.has(k) && st.dias[k]) { sit = st.dias[k].s; $('#mot').value = st.dias[k].m; }
    agenda();
    $(`#cal [data-k="${k}"]`).focus();
  });
  $('#mPrev').addEventListener('click', () => { mes--; agenda(); });
  $('#mNext').addEventListener('click', () => { mes++; agenda(); });
  $('#perDe').min = $('#perAte').min = iso(hoje());
  $('#perSel').addEventListener('click', () => {
    let a = $('#perDe').value, b = $('#perAte').value || a;
    if (!a) { toast('Escolha as datas do período.'); return; }
    if (b < a) [a, b] = [b, a];
    if (a < iso(hoje())) a = iso(hoje());
    for (let d = doIso(a), i = 0; iso(d) <= b && i < 400; d = addDays(d, 1), i++) sel.add(iso(d));
    const d = doIso(a), h = hoje(); mes = (d.getFullYear() - h.getFullYear()) * 12 + d.getMonth() - h.getMonth();
    agenda();
  });

  /* ---- produtos ---- */
  const situ = id => st.disp[id] || 'pronta_entrega';
  function disp() {
    const q = norm($('#buscaProd').value), l = PROD.filter(p => (!filtro || situ(p.id) === filtro) && norm(p.nome + ' ' + p.g).includes(q));
    $('#disp').innerHTML = [...new Set(l.map(p => p.g))].map(g => { const x = l.filter(p => p.g === g); return `<div class="pg"><h2>${g}<button type="button" data-g="${g}">${x.every(p => prod.has(p.id)) ? 'Desmarcar todos' : 'Selecionar todos'}</button></h2><div class="pl">${x.map(p => `<label class="${prod.has(p.id) ? 'on' : ''}"><input type="checkbox" data-i="${p.id}"${prod.has(p.id) ? ' checked' : ''}><span><b>${p.nome}</b><small>${brl(p.preco)}</small></span><i class="${situ(p.id)}">${DISP[situ(p.id)]}</i></label>`).join('')}</div></div>`; }).join('') || '<p class="vaz">Nenhum produto nesse filtro.</p>';
    barra();
  }
  $('#disp').addEventListener('change', e => {
    const i = e.target.dataset.i; if (!i) return;
    if (e.target.checked) prod.add(i); else prod.delete(i);
    if (prod.size === 1 && e.target.checked) dsp = situ(i);
    disp(); $(`#disp [data-i="${i}"]`).focus();
  });
  $('#disp').addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return;
    const l = [...b.closest('.pg').querySelectorAll('[data-i]')].map(x => x.dataset.i), t = l.every(i => prod.has(i));
    l.forEach(i => t ? prod.delete(i) : prod.add(i));
    disp(); $(`#disp [data-g="${b.dataset.g}"]`).focus();
  });
  $('#buscaProd').addEventListener('input', disp);
  $('#fil').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filtro = b.dataset.f; $$('#fil button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); disp();
  });

  /* ---- barra de baixo: aplica a situação ao que está marcado ---- */
  function barra() {
    const ag = atual === 'agenda', n = ag ? sel.size : atual === 'disp' ? prod.size : 0;
    $('#acao').hidden = !n; document.body.classList.toggle('combar', !!n);
    if (!n) return;
    $('#selTit').textContent = ag ? n === 1 ? '1 dia selecionado' : n + ' dias selecionados' : n === 1 ? '1 produto selecionado' : n + ' produtos selecionados';
    const v = ag ? sit : dsp;
    $('#seg').innerHTML = Object.entries(ag ? SIT : DISP).map(([k, t]) => `<button type="button" data-s="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${t}</button>`).join('');
    $('#mot').hidden = !ag; $('#mot').disabled = sit === 'normal';
  }
  $('#seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (atual === 'agenda') sit = b.dataset.s; else dsp = b.dataset.s;
    barra(); $(`#seg [data-s="${b.dataset.s}"]`).focus();
  });
  const solta = () => { (atual === 'agenda' ? sel : prod).clear(); $('#mot').value = ''; };
  $('#limpa').addEventListener('click', () => { solta(); tudo(); });
  $('#acao').addEventListener('submit', e => {
    e.preventDefault();
    if (atual === 'agenda') {
      const l = [...sel], m = $('#mot').value.replace(/[<>\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
      solta();
      salvar(s => l.forEach(k => { if (sit === 'normal') delete s.dias[k]; else s.dias[k] = { s: sit, m }; }), sit === 'normal' ? 'Dias de volta ao normal.' : `Salvo: ${SIT[sit].toLowerCase()} em ${l.length} ${l.length === 1 ? 'dia' : 'dias'}.`);
    } else {
      const l = [...prod]; solta();
      salvar(s => l.forEach(i => { if (dsp === 'pronta_entrega') delete s.disp[i]; else s.disp[i] = dsp; }), `${DISP[dsp]}: ${l.length} ${l.length === 1 ? 'produto' : 'produtos'}.`);
    }
  });

  /* ---- frete ---- */
  const emReais = c => (c / 100).toFixed(2).replace('.', ',');
  const emCent = t => /^\d{1,3}([.,]\d{1,2})?$/.test(t.trim()) ? Math.round(parseFloat(t.replace(',', '.')) * 100) : null;
  function frete() { $('#fPix').value = emReais(st.frete.pix); $('#fVolta').value = emReais(st.frete.volta); exemplo(); }
  function exemplo() { const p = emCent($('#fPix').value), v = emCent($('#fVolta').value); $('#fEx').textContent = p === null || v === null ? 'Digite valores como 10,00.' : `O cliente vai ver: Pix ${brl(p)} (só ida) · Cartão ou dinheiro ${brl(v)} (ida e volta). Fora da área continua "a combinar".`; }
  ['#fPix', '#fVolta'].forEach(i => $(i).addEventListener('input', exemplo));
  $('#fFrete').addEventListener('submit', e => {
    e.preventDefault();
    const p = emCent($('#fPix').value), v = emCent($('#fVolta').value), ok = p !== null && v !== null && p <= 20000 && v <= 20000;
    $('#fErr').textContent = ok ? '' : 'Use um valor entre R$ 0,00 e R$ 200,00.';
    if (ok) salvar(s => { s.frete = { pix: p, volta: v }; }, `Frete salvo: ${brl(p)} e ${brl(v)}.`);
  });

  const tudo = () => { agenda(); disp(); frete(); };
  function aba(t) {
    atual = t;
    $$('.tabs [data-t]').forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#p-' + b.dataset.t).hidden = !on; });
    barra();
  }
  $$('.tabs [data-t]').forEach((b, i, l) => {
    b.addEventListener('click', () => aba(b.dataset.t));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = l[(i + d + l.length) % l.length]; aba(n.dataset.t); n.focus(); } });
  });
  $('#zera').addEventListener('click', () => { Loja.limpar(); st = Loja.ler(); sel.clear(); prod.clear(); $('#fErr').textContent = ''; tudo(); toast('Exemplo inicial de volta.'); });

  /* ---- entrada: aqui é só uma encenação local; nada é enviado ---- */
  let falhas = 0;
  function entrar(on) { $('#login').hidden = on; $('#app').hidden = !on; sel.clear(); prod.clear(); if (on) { st = Loja.ler(); tudo(); } else barra(); }
  $('#fLogin').addEventListener('submit', e => {
    e.preventDefault();
    if (falhas >= 5) { $('#lErr').textContent = 'Muitas tentativas. Recarregue a página para tentar de novo.'; return; }
    if ($('#u').value.trim().toLowerCase() === 'teste' && $('#s').value === 'teste') { falhas = 0; $('#lErr').textContent = ''; entrar(true); }
    else { falhas++; $('#lErr').textContent = 'Usuário ou senha incorretos.'; }
  });
  $('#sair').addEventListener('click', () => { entrar(false); $('#u').focus(); });
  addEventListener('storage', e => { if (e.key === Loja.KEY && !$('#app').hidden) { st = Loja.ler(); tudo(); } });
  const foto = new URLSearchParams(location.search).get('foto');
  aba(['agenda', 'disp', 'frete'].includes(foto) ? foto : 'agenda');
  entrar(!!foto);
})();
