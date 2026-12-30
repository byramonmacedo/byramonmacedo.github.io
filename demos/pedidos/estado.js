/* Estado compartilhado entre o site e o painel nesta demonstração (só neste navegador). */
window.Loja = (() => {
  'use strict';
  const KEY = 'demo-site-de-pedidos';
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const hoje = () => addDays(new Date(), 0);
  // Exemplo inicial fictício: um dia fechado, um sem entrega e dois itens fora do padrão.
  const inicial = () => ({
    dias: {
      [iso(addDays(hoje(), 2))]: { s: 'fechado', m: 'Folga da equipe' },
      [iso(addDays(hoje(), 4))]: { s: 'sem_entrega', m: 'Entregador de folga' },
    },
    disp: { 5: 'sob_encomenda', 7: 'indisponivel' },
    frete: { pix: 500, volta: 800 },
  });
  let mem = null;
  function ler() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.dias && v.disp && v.frete) return v; } catch (e) { /* sem armazenamento */ }
    return mem || (mem = inicial());
  }
  function gravar(v) { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* fica só nesta página */ } }
  const limpar = () => { mem = null; try { localStorage.removeItem(KEY); } catch (e) { /* nada a limpar */ } };
  const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return { KEY, iso, addDays, hoje, ler, gravar, limpar, brl };
})();
