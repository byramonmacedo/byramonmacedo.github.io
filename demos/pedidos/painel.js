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
  const PROD = [['Salgados', ['Coxinha', 'Esfiha de carne', 'Croissant de queijo']], ['Lanches', ['Sanduíche da casa', 'Hambúrguer', 'Salada completa']], ['Doces', ['Torta de limão', 'Cookie']], ['Bebidas', ['Suco natural', 'Refrigerante', 'Café']], ['Combos', ['Combo da tarde', 'Combo lanche']]];
  const SIT = { normal: 'Normal', sem_entrega: 'Sem entrega', fechado: 'Fechado' };
  const DISP = { pronta_entrega: 'Pronta entrega', sob_encomenda: 'Sob encomenda', indisponivel: 'Indisponível' };
  const fmt = (d, o) => d.toLocaleDateString('pt-BR', o);
  const doIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };

  const fimDoMes = new Date(hoje().getFullYear(), hoje().getMonth() + 1, 0).getDate() - hoje().getDate();
  let st = Loja.ler(), mes = fimDoMes < 7 ? 1 : 0, // no fim do mês, já abre no próximo
     sel = new Set(), sit = 'fechado', tt;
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
    const l = [...sel].sort();
    $('#selTit').textContent = !l.length ? 'Toque nos dias do calendário' : l.length === 1 ? fmt(doIso(l[0]), { weekday: 'long', day: 'numeric', month: 'long' }) : `${l.length} dias marcados`;
    $('#salvaDia').disabled = !l.length;
    $$('#fDia [data-s]').forEach(b => { b.classList.toggle('on', b.dataset.s === sit); b.setAttribute('aria-pressed', b.dataset.s === sit); });
    $('#mot').disabled = sit === 'normal';
    const ul = $('#prox'); ul.replaceChildren();
    Object.keys(st.dias).filter(k => k >= iso(h)).sort().slice(0, 5).forEach(k => {
      const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = `${fmt(doIso(k), { weekday: 'short', day: '2-digit', month: '2-digit' })} · ${SIT[st.dias[k].s]}`;
      li.append(b, st.dias[k].m || 'Sem motivo informado'); ul.append(li);
    });
    if (!ul.children.length) ul.innerHTML = '<li>Nenhum. A loja funciona normalmente.</li>';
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
  $$('#fDia [data-s]').forEach(b => b.addEventListener('click', () => { sit = b.dataset.s; agenda(); }));
  $('#fDia').addEventListener('submit', e => {
    e.preventDefault(); if (!sel.size) return;
    const l = [...sel], m = $('#mot').value.replace(/[<>\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    sel.clear(); $('#mot').value = '';
    salvar(s => l.forEach(k => { if (sit === 'normal') delete s.dias[k]; else s.dias[k] = { s: sit, m }; }), l.length === 1 ? 'Dia salvo. O site já mostra a mudança.' : `${l.length} dias salvos. O site já mostra a mudança.`);
  });

  /* ---- disponibilidade ---- */
  function disp() {
    let id = 0;
    $('#disp').innerHTML = PROD.map(([c, l]) => `<div class="box"><h2>${c}</h2><ul>${l.map(n => { const i = id++, a = st.disp[i] || 'pronta_entrega'; return `<li><div>${n}</div><div class="st3" role="group" aria-label="${n}">${Object.entries(DISP).map(([k, t]) => `<button type="button" data-i="${i}" data-s="${k}" class="${a === k ? 'on' : ''}" aria-pressed="${a === k}">${t}</button>`).join('')}</div></li>`; }).join('')}</ul></div>`).join('');
  }
  $('#disp').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { i, s } = b.dataset;
    salvar(v => { if (s === 'pronta_entrega') delete v.disp[i]; else v.disp[i] = s; }, `Item marcado como ${DISP[s].toLowerCase()}.`);
    $(`#disp [data-i="${i}"][data-s="${s}"]`).focus();
  });

  /* ---- frete ---- */
  const emReais = c => (c / 100).toFixed(2).replace('.', ',');
  const emCent = t => /^\d{1,3}([.,]\d{1,2})?$/.test(t.trim()) ? Math.round(parseFloat(t.replace(',', '.')) * 100) : null;
  function frete() { $('#fPix').value = emReais(st.frete.pix); $('#fVolta').value = emReais(st.frete.volta); }
  $('#fFrete').addEventListener('submit', e => {
    e.preventDefault();
    const p = emCent($('#fPix').value), v = emCent($('#fVolta').value), ok = p !== null && v !== null && p <= 20000 && v <= 20000;
    $('#fErr').textContent = ok ? '' : 'Use um valor entre R$ 0,00 e R$ 200,00.';
    if (ok) salvar(s => { s.frete = { pix: p, volta: v }; }, `Frete salvo: ${brl(p)} e ${brl(v)}.`);
  });

  const tudo = () => { agenda(); disp(); frete(); };
  function aba(t) {
    $$('.tabs [data-t]').forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#p-' + b.dataset.t).hidden = !on; });
  }
  $$('.tabs [data-t]').forEach((b, i, l) => {
    b.addEventListener('click', () => aba(b.dataset.t));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = l[(i + d + l.length) % l.length]; aba(n.dataset.t); n.focus(); } });
  });
  $('#zera').addEventListener('click', () => { Loja.limpar(); st = Loja.ler(); sel.clear(); $('#fErr').textContent = ''; tudo(); toast('Exemplo inicial de volta.'); });

  /* ---- entrada: aqui é só uma encenação local; nada é enviado ---- */
  let falhas = 0;
  function entrar(on) { $('#login').hidden = on; $('#app').hidden = !on; if (on) { st = Loja.ler(); tudo(); } }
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
