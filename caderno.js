// Caderno do mestre: notas livres em seções que abrem e fecham
import { html, useState } from './preact.js';
import * as N from './core.js';
import { Ic, Bt, BtIc, Vazio, Topo, Abas, Campo, menu, pergunta, pedeTexto } from './ui.js';

const filhos = (c, pai) => N.lista('note', c).filter((n) => n.parent === pai).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
export const temNota = (c) => N.lista('note', c).filter((n) => !n.folder).length;

export function abreNota(id) {
  N.abre(() => {
    const n = N.pega(id); if (!n) return null;
    return html`<${Campo} rotulo="Título" v=${n.title} set=${(v) => N.muda(id, { title: v })}/><${Campo} longo rotulo="Nota" v=${n.text} set=${(v) => N.muda(id, { text: v })} ph="Ideias, segredos, o que os jogadores teorizaram…"/>
      <p class="sub">Tudo é salvo enquanto você digita.</p>`;
  }, { titulo: 'Nota' });
}
async function nova(c, pai, folder) {
  const t = await pedeTexto({ titulo: folder ? 'Nova seção' : 'Nova nota', rotulo: 'Título', ph: folder ? 'Missões, pistas, teorias…' : '' });
  if (!t) return;
  const n = N.cria('note', { c, title: t, parent: pai, folder, order: Math.max(-1, ...filhos(c, pai).map((x) => x.order)) + 1 });
  if (!folder) abreNota(n.id);
}
const junta = (c, pai) => menu(pai ? N.pega(pai).title : 'Caderno', [['rule', 'Nova nota', () => nova(c, pai, false)], ['fichas', 'Nova seção', () => nova(c, pai, true)]]);
function anda(n, d) {
  const l = filhos(n.c, n.parent), i = l.findIndex((x) => x.id === n.id), j = i + d;
  if (j < 0 || j >= l.length) return;
  l.splice(j, 0, l.splice(i, 1)[0]);
  l.forEach((x, k) => { if (x.order !== k) N.muda(x.id, { order: k }); });
}
function dentroDe(x, id) { for (let p = x, i = 0; p && i < 50; p = N.pega(p.parent), i++) if (p.id === id) return true; return false; }
function moveNota(n) {
  const l = N.lista('note', n.c).filter((x) => x.folder && x.id !== n.parent && !dentroDe(x, n.id)).sort(N.porTitulo);
  const poe = (p) => () => { N.muda(n.id, { parent: p, order: filhos(n.c, p).length }); if (p) N.muda(p, { closed: false }); };
  menu('Mover para', [n.parent && ['cima', 'Fora de qualquer seção', poe('')], ...l.map((x) => ['fichas', x.title, poe(x.id)])]);
}
const acoes = (n) => menu(n.title, [
  ['lapis', 'Renomear', async () => { const t = await pedeTexto({ titulo: 'Renomear', valor: n.title, ok: 'Guardar' }); if (t) N.muda(n.id, { title: t }); }],
  ['cima', 'Mover para cima', () => anda(n, -1)], ['baixo', 'Mover para baixo', () => anda(n, 1)],
  N.lista('note', n.c).some((x) => x.folder && x.id !== n.id) && ['envia', 'Mover para outra seção', () => moveNota(n)],
  ['lixo', n.folder ? 'Excluir seção' : 'Excluir nota', async () => {
    if (await pergunta({ titulo: `Excluir “${n.title}”?`, texto: n.folder ? 'As notas de dentro continuam, um nível acima.' : 'Não dá para desfazer.', ok: 'Excluir', perigo: true })) N.exclui(n.id);
  }, true]]);

export function Caderno({ c }) {
  const camp = N.pega(c), [q, setQ] = useState(''), todas = N.lista('note', c), b = N.semAcento(q.trim());
  const Nota = (n) => html`<div class="nt" key=${n.id}><button type="button" onClick=${() => abreNota(n.id)}><${Ic} n="rule" t="20"/><span class="cresce">${n.title}${n.text && html`<small>${n.text.slice(0, 120)}</small>`}</span></button><${BtIc} n="pontos" rot=${`Ações de ${n.title}`} onClick=${() => acoes(n)}/></div>`;
  const ramo = (pai, prof = 0) => (prof > 12 ? null : html`${filhos(c, pai).map((n) => (!n.folder ? Nota(n) : html`<section key=${n.id}><div class="nt sec"><button type="button" aria-expanded=${!n.closed} onClick=${() => N.muda(n.id, { closed: !n.closed })}><${Ic} n=${n.closed ? 'dir' : 'baixo'} t="20"/><span class="cresce">${n.title}</span></button><${BtIc} n="pontos" rot=${`Ações de ${n.title}`} onClick=${() => acoes(n)}/></div>
      ${!n.closed && html`<div class="nivel">${ramo(n.id, prof + 1)}</div>`}</section>`))}
    <button type="button" class="nt mais" onClick=${() => junta(c, pai)}><${Ic} n="mais" t="20"/>Adicionar nota ou seção</button>`);
  const achou = b && todas.filter((n) => !n.folder && N.semAcento(`${n.title} ${n.text}`).includes(b)).sort(N.porTitulo);
  return html`<${Topo} titulo="Caderno" sub=${camp.name} volta=${camp.live ? `#/c/${c}/sessao` : `#/c/${c}`}/>
    <main>${todas.length > 4 && html`<div class="buscabox"><${Ic} n="busca" t="21"/><input type="search" aria-label="Buscar nas notas" placeholder="Buscar nas notas" value=${q} onInput=${(e) => setQ(e.target.value)}/></div>`}
      ${!todas.length && html`<p class="sub" style="margin-bottom:.6rem">Só você vê. Separe por seções como Missões, Pistas ou Teorias dos jogadores.</p>
        <div class="linha" style="margin-bottom:.8rem"><${Bt} ic="mais" k="forte" onClick=${() => ['Missões', 'Pistas e enigmas', 'Observações'].forEach((title, order) => N.cria('note', { c, title, folder: true, order }))}>Criar seções prontas<//></div>`}
      ${achou ? (achou.length ? achou.map(Nota) : html`<${Vazio}>Nada nas notas com esse texto.<//>`) : ramo('')}
    </main><${Abas} c=${c} atual="painel"/>`;
}
