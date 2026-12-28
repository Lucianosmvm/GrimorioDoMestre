// Ponto de entrada: rotas e instalação
import { html, render, useEffect } from './preact.js';
import * as N from './core.js';
import { Paineis, Topo, Bt } from './ui.js';
import { Campanhas, NovaCampanha, EditaCampanha, PainelCampanha, LiberaLivros, Sistemas, EditaSistema, Ajustes } from './telas.js';
import { PaginaFicha, Fichas, Mapas } from './fichas.js';
import { Historia, Sessao, Combate } from './jogo.js';
import { EditorMapa } from './mapa.js';
import { Biblioteca, Geradores, Relogios, Diario, Escudo, CalculadoraTela } from './mesa.js';
import { exemplos } from './exemplo.js';

function Tela() {
  const [a, c, b, id, x] = N.useRota();
  const camp = a === 'c' && N.pega(c), ok = camp && camp.t === 'campaign';
  useEffect(() => { if (ok) { N.pref.poe('ultima', c); N.muda(c, { opened: Date.now() }); } }, [ok ? c : '']);
  if (a === 'nova') return html`<${NovaCampanha}/>`;
  if (a === 'biblioteca') return html`<${Biblioteca}/>`;
  if (a === 'geradores') return html`<${Geradores}/>`;
  if (a === 'ajustes') return html`<${Ajustes}/>`;
  if (a === 'livros') return html`<${LiberaLivros} key=${c} codigo=${c || ''}/>`;
  if (a === 'sistemas') return html`<${Sistemas}/>`;
  if (a === 'sistema') return html`<${EditaSistema} key=${c} id=${c}/>`;
  if (a !== 'c') return html`<${Campanhas}/>`;
  if (!ok) return html`<${Topo} titulo="Campanha" volta="#/campanhas"/><main class="solta"><p class="vazio">Esta campanha não existe mais neste aparelho.</p><${Bt} onClick=${() => N.vai('#/campanhas', true)}>Ver campanhas<//></main>`;
  if (b === 'editar') return html`<${EditaCampanha} c=${c}/>`;
  if (b === 'historia') return html`<${Historia} c=${c}/>`;
  if (b === 'fichas') return html`<${Fichas} key=${id + '/' + (x || '')} c=${c} aba=${id} fonte=${x}/>`;
  if (b === 'f') return html`<${PaginaFicha} key=${id} c=${c} id=${id} editar=${x === 'editar'}/>`;
  if (b === 'mapas') return html`<${Mapas} c=${c}/>`;
  if (b === 'mapa') return html`<${EditorMapa} c=${c} id=${id}/>`;
  if (b === 'sessao') return html`<${Sessao} c=${c}/>`;
  if (b === 'combate') return html`<${Combate} key=${id} c=${c} id=${id}/>`;
  if (b === 'biblioteca') return html`<${Biblioteca} c=${c}/>`;
  if (b === 'geradores') return html`<${Geradores} c=${c}/>`;
  if (b === 'relogios') return html`<${Relogios} c=${c}/>`;
  if (b === 'diario') return html`<${Diario} c=${c}/>`;
  if (b === 'escudo') return html`<${Escudo} c=${c}/>`;
  if (b === 'calculadora') return html`<${CalculadoraTela} c=${c}/>`;
  return html`<${PainelCampanha} c=${c}/>`;
}
function App() { N.useBanco(); return html`<${Tela}/><${Paineis}/>`; }

(async () => {
  N.aplicaTema();
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', N.aplicaTema);
  await N.abreBanco();
  if (!N.pref.le('inicio', '')) {
    N.pref.poe('inicio', Date.now());
    if (!N.todos().length) await N.gravaVarios(exemplos()).catch(() => {});
  }
  // abre direto na última campanha usada
  const u = N.pref.le('ultima', '');
  if (!location.hash && u && N.pega(u) && !N.pega(u).archived) { history.replaceState(null, '', '#/campanhas'); location.hash = `#/c/${u}`; }
  document.getElementById('app').textContent = '';
  render(html`<${App}/>`, document.getElementById('app'));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const tinha = !!navigator.serviceWorker.controller;
    const oferece = (w) => N.avisar('Há uma versão nova do app.', ['Atualizar', () => w.postMessage('troca')], 60000);
    navigator.serviceWorker.register('sw.js').then((r) => {
      if (r.waiting && tinha) oferece(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && tinha) oferece(w); }); });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha) location.reload(); });
  }
})();
