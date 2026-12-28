// Fichas: leitura, edição, ligações, busca e listas de cadastro
import { html, useState, useEffect, useRef } from './preact.js';
import * as N from './core.js';
import { sistema, camposNpc, temValor, camposRegra, TIPOS_REGRA, TIPOS_CENA, contadoresDa } from './systems.js';
import { NoLivro } from './livro-pdf.js';
import { Ic, Selo, Mini, Fig, Estrela, icDe, baseDe, TIPOS, tipoDe, Bt, BtIc, Ir, Chip, Vazio, Topo, Abas, Campo, Escolha, Liga, CampoImg, Foto, menu, pergunta, pedeTexto, escolheArquivo } from './ui.js';
import { Miniatura } from './mapa.js';
import { importa, FaltaLivro } from './telas.js';
import { guardaNaBiblioteca, mostraHandout, Calculadora, registraDiario } from './mesa.js';

/* Campos de texto por tipo. s = segredo do mestre; pub = os jogadores percebem */
const CAMPOS = {
  scene: [['objective', 'Objetivo da cena'], ['readAloud', 'Para ler em voz alta', 'ler'], ['description', 'Descrição'], ['outcomes', 'Desfechos possíveis'], ['secrets', 'Segredos do mestre', 's'], ['notes', 'Notas']],
  place: [['description', 'O que os jogadores percebem'], ['exits', 'Saídas'], ['traps', 'Armadilhas', 's'], ['secrets', 'Segredos do mestre', 's'], ['notes', 'Notas']],
  npc: [['description', 'Descrição'], ['personality', 'Personalidade'], ['goals', 'Objetivos'], ['quotes', 'Falas importantes'], ['rewards', 'Recompensas'], ['secrets', 'Segredos do mestre', 's'], ['notes', 'Notas']],
  item: [['description', 'Descrição'], ['effect', 'Efeito'], ['secrets', 'Segredos do mestre', 's'], ['notes', 'Notas']],
  rule: [['summary', 'Resumo com as suas palavras']],
  encounter: [['objective', 'Objetivo'], ['terrain', 'Terreno'], ['rewards', 'Recompensas'], ['notes', 'Notas táticas']],
};
export const STATUS = [['rascunho', 'Rascunho'], ['preparada', 'Preparada'], ['jogada', 'Jogada'], ['pulada', 'Pulada']];
export const nomeStatus = (s) => (STATUS.find((x) => x[0] === s) || STATUS[0])[1];

const camposDe = (r, sis) => (r.t === 'npc' ? camposNpc(sis, r.kind) : r.t === 'item' ? sis.item : r.t === 'rule' ? camposRegra(r.kind) : null);
export const nomeDono = (h) => (!h ? '' : h.id ? (N.pega(h.id) || {}).title || 'Removido' : h.player || h.nome || '');

function Stats({ campos, stats }) {
  const curtos = campos.filter((f) => f.t !== 'long' && temValor(stats[f.k])), longos = campos.filter((f) => f.t === 'long' && temValor(stats[f.k]));
  return html`${curtos.length > 0 && html`<div class="nums">${curtos.map((f) => html`<div class=${f.w || String(stats[f.k]).length > 16 ? 'larga' : ''}><span>${f.l}</span><b>${f.t === 'bool' ? 'Sim' : stats[f.k]}</b></div>`)}</div>`}
    ${longos.map((f) => html`<div class="bloco"><h3>${f.l}</h3><p class="txt">${stats[f.k]}</p></div>`)}`;
}
export const Pistas = ({ r }) => html`<div>${r.clues.map((p) => html`<button type="button" class=${'pista' + (p.ok ? ' ok' : '')} aria-pressed=${!!p.ok}
  onClick=${() => N.muda(r.id, (a) => ({ clues: a.clues.map((x) => (x.id === p.id ? { ...x, ok: !x.ok } : x)) }))}><span class="cx">${p.ok && html`<${Ic} n="certo" t="16"/>`}</span><span class="p">${p.t}</span></button>`)}</div>`;

/** Leitura de uma ficha. "abre" define o que acontece ao tocar numa ligação. */
export function Ficha({ r, abre }) {
  const camp = N.pega(r.c), sis = sistema(camp.system);
  const rel = N.relacoes(r.id);
  const campos = CAMPOS[r.t] || [];
  const stats = camposDe(r, sis);
  const nada = !campos.some(([k]) => r[k]) && !(stats && stats.some((f) => temValor(r.stats[f.k]))) && !r.img && !(r.clues || []).length && !(r.parts || []).length;
  return html`<div class="ficha">
    ${r.img && html`<${Foto} id=${r.img} k="foto" alt=${r.title}/>`}
    ${!r.img && N.figDe(r) && html`<${Fig} r=${r} k="foto"/>`}
    ${!r.img && !N.figDe(r) && 'img' in r && html`<button type="button" class="sem-imagem" onClick=${() => poeImagem(r)}><${Ic} n="camera" t="26"/><span><strong>Sem imagem</strong><small>Toque para colocar uma imagem da galeria.${r.livro ? ' Ou junte o PDF do livro abaixo para a imagem do livro aparecer aqui.' : ''}</small></span></button>`}
    <${NoLivro} r=${r}/>
    ${r.t === 'item' && (r.holder || r.key) && html`<p>${r.key && html`<strong>Item-chave. </strong>`}${r.holder && html`Está com <strong>${nomeDono(r.holder)}</strong>.`}</p>`}
    ${r.t === 'rule' && r.ref && html`<p class="sub">Referência: ${r.ref}</p>`}
    ${r.t === 'encounter' && r.parts.length > 0 && html`<p>${r.parts.map((p) => `${p.q}× ${(N.pega(p.npc) || p).title || p.name}`).join(', ')}</p>`}
    ${stats && html`<${Stats} campos=${stats} stats=${r.stats}/>`}
    ${campos.map(([k, l, m]) => r[k] && (m === 's' ? html`<div class="secreto-b"><h3><${Ic} n="olhoN" t="18"/>${l}</h3><p class="txt">${r[k]}</p></div>`
    : m === 'ler' ? html`<div class="ler"><h3>${l}</h3><p class="txt">${r[k]}</p></div>` : html`<div class="bloco"><h3>${k === 'summary' ? 'Resumo' : l}</h3><p class="txt">${r[k]}</p></div>`))}
    ${r.t === 'scene' && r.clues.length > 0 && html`<div class="bloco"><h3>Pistas</h3><${Pistas} r=${r}/></div>`}
    ${r.t === 'item' && r.history.length > 0 && html`<div class="bloco"><h3>Por onde passou</h3>${r.history.map((h) => html`<p>${N.fmtData(h.d)}: ${h.l}</p>`)}</div>`}
    ${r.t === 'encounter' && r.results.length > 0 && html`<div class="bloco"><h3>Resultados</h3>${r.results.map((h) => html`<p>${h.t}</p>`)}</div>`}
    ${nada && html`<p class="vazio">${r.livro ? 'Só a referência: os detalhes estão nessa página do livro.' : 'Ficha em branco. Toque em Editar para preencher.'}</p>`}
    ${r.tags && html`<div class="tags">${N.etiquetas(r).map((t) => html`<span>${t}</span>`)}</div>`}
    ${rel.length > 0 && html`<div class="bloco"><h3>Ligações</h3>${rel.map((x) => html`<${Rel} x=${x} abre=${abre}/>`)}</div>`}
  </div>`;
}
const Rel = ({ x, abre }) => html`<button type="button" class="rel" onClick=${() => abre(x.r)}><${Mini} r=${x.r}/><span class="cresce">${x.r.title}<small>${[tipoDe(x.r).um, x.porque].filter(Boolean).join(', ')}</small></span><${Ic} n="dir" t="18"/></button>`;

/** Coloca uma imagem da galeria direto na ficha, sem abrir a edição inteira. */
export function poeImagem(r) {
  escolheArquivo('image/*', async (a) => {
    try {
      const im = await N.guardaImg(a);
      const alvo = r.livro ? N.traz(r) : N.pega(r.id);
      if (!alvo) return;
      N.muda(alvo.id, { img: im.id });
      N.avisar(`${alvo.title}: imagem colocada.`, ['Abrir ficha', () => N.vai(N.rotaDe(alvo))]);
    } catch { N.avisar('Não consegui abrir essa imagem. Tente um arquivo JPG ou PNG.'); }
  });
}

/** Olhada rápida: abre por cima da tela atual, sem sair da sessão. */
export function espia(r) {
  if (r.t === 'map') { N.vai(N.rotaDe(r)); return; }
  N.abre(function E() {
    const a = N.pega(r.id);
    if (!a) return html`<${Vazio}>Esta ficha foi excluída.<//>`;
    return html`<${Ficha} r=${a} abre=${espia}/><div class="linha fim">${'img' in a && html`<${Bt} ic="camera" onClick=${() => poeImagem(a)}>${a.img ? 'Trocar imagem' : 'Colocar imagem'}<//>`}<${Bt} ic="tela" onClick=${() => mostraHandout(a)}>Mostrar aos jogadores<//><${Bt} ic="livro" onClick=${() => guardaNaBiblioteca(a)}>Guardar na biblioteca<//><${Bt} k="forte" onClick=${() => N.vai(N.rotaDe(a))}>Abrir ficha completa<//></div>`;
  }, { titulo: r.title });
}

/** Olhada numa ficha do livro, com a opção de levar para a campanha. */
export function previa(x) {
  N.abre(function L() {
    const ja = N.presentes(x.c)(x);
    return html`<${Ficha} r=${x} abre=${espia}/><p class="sub">${x.livro}${N.figDe(x) ? ' · imagem tirada do seu PDF, neste aparelho' : ''}</p>
      <div class="linha fim">${'img' in x && html`<${Bt} ic="camera" onClick=${() => poeImagem(x)}>Colocar imagem minha<//>`}${ja ? html`<${Bt} ic="certo" k="forte" onClick=${() => N.vai(N.rotaDe(ja))}>Já na campanha: abrir<//>` : html`<${Bt} k="forte" ic="mais" onClick=${() => N.fecha(() => poeNaCampanha(x))}>Usar na campanha<//>`}</div>`;
  }, { titulo: x.title });
}
function poeNaCampanha(x) { const r = N.traz(x); N.avisar(`${r.title}: na campanha.`, ['Abrir', () => N.vai(N.rotaDe(r))]); return r; }

/* ───────── Criar ───────── */
const kindDe = (aba) => { const k = { npc: 'npc', criatura: 'criatura', ritual: 'Ritual', poder: 'Poder', classe: 'Trilha' }[aba]; return k ? { kind: k } : {}; };
export async function novaFicha(c, tipo, dados = {}, aoCriar) {
  const t = baseDe(tipo);
  const nome = await pedeTexto({ titulo: TIPOS[tipo].nova, rotulo: tipo === 'scene' || tipo === 'rule' || tipo === 'encounter' ? 'Título' : 'Nome' });
  if (!nome) return null;
  const r = N.cria(t, { c, title: nome, ...kindDe(tipo), ...dados });
  if (aoCriar) aoCriar(r); else N.vai(t === 'map' ? N.rotaDe(r) : `#/c/${c}/f/${r.id}/editar`);
  return r;
}

/* ───────── Escolher fichas: as da campanha primeiro, depois as do livro ───────── */
const LIMITE = 60;
export function escolhe({ c, titulo, tipos, marcado, toca, exceto, fechaAoTocar }) {
  N.abre(function S() {
    const ks = Object.keys(TIPOS).filter((k) => tipos.includes(baseDe(k)));
    const [q, setQ] = useState(''), [tp, setTp] = useState('');
    const aba = tp || (ks.length === 1 ? ks[0] : ''), serve = (r) => r.id !== exceto && (!aba || icDe(r) === aba);
    const l = (q.trim() ? N.busca(c, q, tipos) : N.todos().filter((r) => r.c === c && tipos.includes(r.t)).sort(N.porTitulo)).filter(serve);
    const tem = N.presentes(c), cat = N.catalogo(c);
    // sem busca nem tipo escolhido, a lista do livro seria longa demais
    const todosLv = (q.trim() ? N.buscaEm(cat, q, tipos) : cat.filter((r) => tipos.includes(r.t)).sort(N.porTitulo)).filter((r) => serve(r) && !tem(r));
    const curta = aba || q.trim() || todosLv.length <= LIMITE, lv = curta ? todosLv : [];
    const faz = (r) => { if (fechaAoTocar) N.fecha(() => toca(r)); else toca(r); };
    const novo = async () => { const nome = q.trim() || await pedeTexto({ titulo: TIPOS[aba].nova }); if (nome) { const r = N.cria(baseDe(aba), { c, title: nome, ...kindDe(aba) }); setQ(''); faz(r); } };
    return html`<${Busca} v=${q} set=${setQ} ph="Buscar pelo nome"/>
      ${ks.length > 1 && html`<div class="rola">${ks.map((k) => html`<${Chip} on=${tp === k} onClick=${() => setTp(tp === k ? '' : k)}>${TIPOS[k].varios}<//>`)}</div>`}
      ${aba && html`<${Bt} ic="mais" onClick=${novo}>${q.trim() ? `${TIPOS[aba].nova}: “${q.trim()}”` : TIPOS[aba].nova}<//>`}
      ${l.length > 0 && html`<p class="grupo">Na campanha</p>`}
      ${l.map((r) => { const on = marcado && marcado(r); return html`<button type="button" class="rel" key=${r.id} aria-pressed=${marcado ? !!on : null} onClick=${() => faz(r)}><${Mini} r=${r}/><span class="cresce">${r.title}<small>${tipoDe(r).um}</small></span>${on && html`<${Ic} n="certo"/>`}</button>`; })}
      ${lv.length > 0 && html`<p class="grupo">Do livro — tocar traz uma cópia editável para a campanha</p>`}
      ${lv.slice(0, LIMITE).map((r) => html`<button type="button" class="rel" key=${r.id} onClick=${() => faz(N.traz(r))}><${Mini} r=${r}/><span class="cresce">${r.title}<small>${resumo(r, sistema(N.pega(c).system)) || tipoDe(r).um}</small></span><span class="usar">Usar</span></button>`)}
      ${lv.length > LIMITE && html`<p class="sub">Mostrando ${LIMITE} de ${lv.length}. Busque pelo nome para achar as outras.</p>`}
      ${!l.length && !lv.length && html`<${Vazio}>${q ? 'Nada com esse nome.' : 'Nada cadastrado aqui ainda.'}<//>`}
      ${!curta && html`<p class="sub">Escolha um tipo acima ou busque pelo nome para ver também as fichas do livro.</p>`}`;
  }, { titulo });
}
export const abreLigar = (r) => escolhe({
  c: r.c, titulo: 'Ligar a…', tipos: ['npc', 'place', 'item', 'rule', 'encounter', 'map', 'scene'], exceto: r.id,
  marcado: (x) => N.relacoes(r.id).some((y) => y.r.id === x.id),
  toca: (x) => {
    const y = N.relacoes(r.id).find((z) => z.r.id === x.id);
    if (!y) N.liga(r.id, x.id);
    else if (y.link) N.desliga(r.id, x.id);
    else N.avisar(`Esta ligação vem de outro campo (${y.porque}). Altere por lá.`);
  },
});

export const Busca = ({ v, set, ph, foco }) => html`<div class="buscabox"><${Ic} n="busca" t="21"/><input type="search" data-foco=${foco} aria-label=${ph} placeholder=${ph} value=${v} onInput=${(e) => set(e.target.value)} enterkeyhint="search"/></div>`;

/** Busca global. Durante a sessão, o resultado abre em olhada rápida. */
export function abreBusca(c, rapida) {
  N.abre(function B() {
    const [q, set] = useState('');
    const l = N.busca(c, q).slice(0, LIMITE), tem = N.presentes(c), lv = N.buscaEm(N.catalogo(c), q).filter((r) => !tem(r)).slice(0, LIMITE);
    const bib = q.trim() ? N.buscaEm(N.lista('lib'), q).slice(0, 10) : [];
    const rotaExtra = (r) => (r.t === 'clock' ? `#/c/${c}/relogios` : r.t === 'diary' ? `#/c/${c}/diario` : N.rotaDe(r));
    const rotuloExtra = (r) => (r.t === 'clock' ? `Relógio · ${r.done}/${r.seg}` : r.t === 'diary' ? `Diário · ${r.kind}` : tipoDe(r).um);
    const daCampanha = N.todos().filter((r) => r.c === c && ['scene', 'place', 'npc', 'item', 'rule', 'encounter', 'map'].includes(r.t));
    const favs = daCampanha.filter((r) => r.fav || r.key).sort(N.porTitulo).slice(0, 8);
    const recentes = [...daCampanha].sort((a, b) => (b.u || 0) - (a.u || 0)).slice(0, 8);
    const linha = (r) => html`<button type="button" class="rel" key=${r.id} onClick=${() => (rapida && !['clock', 'diary'].includes(r.t) ? espia(r) : N.vai(rotaExtra(r)))}><${Mini} r=${r}/><span class="cresce">${r.title}<small>${rotuloExtra(r)}${r.tags ? `: ${r.tags}` : ''}</small></span></button>`;
    return html`<${Busca} v=${q} set=${set} ph="Criatura, item, regra, local, mapa…" foco/>
      ${q.trim() ? html`${l.length > 0 && html`<p class="grupo">Na campanha</p>`}${l.map(linha)}
        ${lv.length > 0 && html`<p class="grupo">Do livro</p>${lv.map((r) => html`<button type="button" class="rel" key=${r.id} onClick=${() => previa(r)}><${Mini} r=${r}/><span class="cresce">${r.title}<small>${tipoDe(r).um} · ${r.livro}</small></span><${Ic} n="livro" t="18"/></button>`)}`}
        ${bib.length > 0 && html`<p class="grupo">Na biblioteca do mestre</p>${bib.map((r) => html`<button type="button" class="rel" key=${r.id} onClick=${() => N.vai(`#/c/${c}/biblioteca`)}><span class="semimg"><${Ic} n="livro"/></span><span class="cresce">${r.title}<small>Biblioteca · copiar para a campanha</small></span></button>`)}`}
        ${!l.length && !lv.length && !bib.length && html`<${Vazio}>Nada encontrado para “${q}”. Tente parte do nome ou uma etiqueta.<//>`}`
      : html`<p class="sub">Procura em tudo desta campanha e nas fichas do livro.</p>
        ${favs.length > 0 && html`<p class="grupo">Favoritos e itens-chave</p>${favs.map(linha)}`}
        ${recentes.length > 0 && html`<p class="grupo">Mexidos por último</p>${recentes.map(linha)}`}`}`;
  }, { titulo: 'Buscar qualquer coisa' });
}

/* ───────── Página da ficha ───────── */
export async function confirmaExclui(r, depois) {
  const n = N.relacoes(r.id).length;
  const ok = await pergunta({ titulo: `Excluir “${r.title}”?`, ok: 'Excluir', perigo: true, texto: n ? `Está em ${N.plural(n, 'ligação', 'ligações')}. Só as ligações serão desfeitas; as outras fichas continuam.` : 'Não dá para desfazer.' });
  if (ok) { N.vai(depois, true); N.exclui(r.id); N.avisar('Excluído.'); }
}
export const casaDe = (r) => (r.t === 'scene' ? `#/c/${r.c}/historia` : r.t === 'map' ? `#/c/${r.c}/mapas` : `#/c/${r.c}/fichas/${icDe(r)}`);

export function PaginaFicha({ c, id, editar }) {
  const r = N.pega(id);
  if (!r || r.c !== c || !CAMPOS[r.t]) return html`<${Topo} titulo="Ficha" volta=${`#/c/${c}`}/><main><${Vazio}>Esta ficha não existe mais.<//></main>`;
  const fav = r.t === 'npc' || r.t === 'rule';
  const base = `#/c/${c}/f/${id}`;
  return html`<${Topo} titulo=${tipoDe(r).um} volta=${editar ? base : casaDe(r)}>
      ${fav && html`<button type="button" class="btic" aria-label=${r.fav ? 'Tirar dos favoritos' : 'Marcar como favorito'} aria-pressed=${r.fav} onClick=${() => N.muda(id, { fav: !r.fav })}><${Estrela} on=${r.fav}/></button>`}
      <${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c)}>Buscar<//>
      <${BtIc} n="pontos" rot="Mais ações" onClick=${() => menu(r.title, [
    ['elo', 'Ligar a outras fichas', () => abreLigar(r)], ['livro', 'Guardar na biblioteca do mestre', () => guardaNaBiblioteca(r)], ['tela', 'Mostrar aos jogadores (handout)', () => mostraHandout(r)], ['copia', 'Duplicar', () => { const n = N.duplica(id); N.vai(N.rotaDe(n)); N.avisar(`Criado: ${n.title}`); }],
    ['lixo', 'Excluir', () => confirmaExclui(r, casaDe(r)), true]])}/>
    <//>
    <main>
      ${editar ? html`<${Edicao} r=${r} base=${base}/>` : html`
        <h1>${r.title}</h1>${r.t === 'scene' && html`<p class="sub">${[r.kind, nomeStatus(r.status), (N.pega(r.session) || {}).title].filter(Boolean).join(', ')}</p>`}
        <div class="linha" style="margin:.9rem 0 1.2rem">${r.t === 'encounter' && html`<${Bt} ic="sessao" k="forte" onClick=${() => N.vai(`#/c/${c}/combate/${id}`)}>${r.combat ? 'Continuar combate' : 'Iniciar combate'}<//>`}<${Bt} ic="lapis" k=${r.t === 'encounter' ? '' : 'forte'} onClick=${() => N.vai(base + '/editar')}>Editar<//>${'img' in r && html`<${Bt} ic="camera" onClick=${() => poeImagem(r)}>${r.img ? 'Trocar imagem' : 'Colocar imagem'}<//>`}<${Bt} ic="elo" onClick=${() => abreLigar(r)}>Ligar<//><${Bt} ic="tela" onClick=${() => mostraHandout(r)}>Mostrar<//></div>
        <${Ficha} r=${r} abre=${(x) => N.vai(N.rotaDe(x))}/>
        ${r.t === 'encounter' && html`<div style="margin-top:1.2rem"><${Calculadora} c=${c} encontro=${r}/></div>`}` }
    </main>`;
}

function Edicao({ r, base }) {
  const camp = N.pega(r.c), sis = sistema(camp.system), set = (k) => (v) => N.muda(r.id, { [k]: v });
  const st = (k) => (v) => N.muda(r.id, (a) => ({ stats: { ...a.stats, [k]: v } }));
  const campos = camposDe(r, sis) || [];
  return html`
    <${Campo} rotulo=${['scene', 'rule', 'encounter'].includes(r.t) ? 'Título' : 'Nome'} v=${r.title} set=${set('title')}/>
    ${r.t === 'npc' && html`<div class="linha" style="margin-bottom:1rem"><${Chip} on=${r.kind === 'npc'} onClick=${() => set('kind')('npc')}>NPC<//><${Chip} on=${r.kind === 'criatura'} onClick=${() => set('kind')('criatura')}>Criatura<//></div>`}
    ${r.t === 'rule' && html`<${Escolha} rotulo="Tipo" v=${r.kind} set=${set('kind')} ops=${TIPOS_REGRA}/>`}
    ${r.t === 'scene' && html`<${EdCena} r=${r}/>`}
    ${r.t === 'item' && html`<${EdDono} r=${r} camp=${camp}/>`}
    ${r.t === 'place' && html`<${EdPai} r=${r}/>`}
    ${r.t === 'encounter' && html`<${EdPart} r=${r}/>`}
    ${campos.length > 0 && html`<h2>${r.t === 'npc' ? 'Estatísticas' : r.t === 'rule' ? `Dados: ${r.kind.toLowerCase()}` : 'Dados do item'}${r.t !== 'rule' && html` <small>(${sis.name})</small>`}</h2><div class="grade">${campos.map((f) => {
    const p = { rotulo: f.l, v: r.stats[f.k], set: st(f.k) };
    return f.t === 'long' ? html`<div class="larga"><${Campo} ...${p} longo/></div>` : f.t === 'bool' ? html`<div class="larga"><${Liga} ...${p}/></div>`
      : f.t === 'list' ? html`<${Escolha} ...${p} ops=${f.o || []} vazio="–"/>` : html`<div class=${f.w ? 'larga' : ''}><${Campo} ...${p} num=${f.t === 'num'}/></div>`;
  })}</div><h2>${r.t === 'npc' ? 'História' : r.t === 'rule' ? 'Resumo' : 'Descrição'}</h2>`}
    ${CAMPOS[r.t].map(([k, l, m]) => html`<${Campo} rotulo=${l} longo secreto=${m === 's'} v=${r[k]} set=${set(k)}/>`)}
    ${r.t === 'scene' && html`<${EdPistas} r=${r}/><${EdContadores} r=${r} camp=${camp}/>`}
    ${r.t === 'rule' && html`<${Campo} rotulo="Referência (livro e página)" v=${r.ref} set=${set('ref')}/>`}
    <${Campo} rotulo="Etiquetas" v=${r.tags} set=${set('tags')} ph="Separe por vírgula" dica="Ajudam a achar na busca."/>
    ${'img' in r && html`<${CampoImg} r=${r}/>`}
    <p class="sub">Tudo é salvo enquanto você digita.</p>
    <div class="linha" style="margin-top:.7rem"><${Bt} k="forte" ic="certo" onClick=${() => N.vai(base, true)}>Concluir<//><${Bt} ic="elo" onClick=${() => abreLigar(r)}>Ligar a outras fichas<//></div>`;
}
function EdCena({ r }) {
  const ses = N.lista('session', r.c).sort(N.porOrdem);
  return html`<div class="grade" style="grid-template-columns:1fr 1fr"><${Escolha} rotulo="Situação" v=${r.status} set=${(v) => N.muda(r.id, { status: v })} ops=${STATUS}/>
    <${Escolha} rotulo="Tipo de cena" v=${r.kind} set=${(v) => N.muda(r.id, { kind: v })} ops=${TIPOS_CENA} vazio="Sem tipo"/>
    <${Escolha} k="larga" rotulo="Sessão" v=${r.session} set=${(v) => N.muda(r.id, { session: v, order: N.lista('scene', r.c).filter((x) => x.session === v).length })} ops=${ses.map((s) => [s.id, s.title])} vazio="Cena avulsa"/></div>`;
}
function EdPistas({ r }) {
  const m = (f) => N.muda(r.id, (a) => ({ clues: f(a.clues) }));
  return html`<div class="rot">Pistas</div>${r.clues.map((p, i) => html`<div class="edl" key=${p.id}><label class="campo"><input aria-label=${`Pista ${i + 1}`} value=${p.t} onInput=${(e) => m((l) => l.map((x) => (x.id === p.id ? { ...x, t: e.target.value } : x)))}/></label><${BtIc} n="x" rot=${`Remover pista ${i + 1}`} onClick=${() => m((l) => l.filter((x) => x.id !== p.id))}/></div>`)}
    <${Bt} ic="mais" onClick=${() => m((l) => [...l, { id: N.uid(), t: '', ok: false }])}>Adicionar pista<//><div style="height:1rem"></div>`;
}
function EdContadores({ r, camp }) {
  const sug = contadoresDa(r.kind, camp.players.map((p) => p.ch || p.name).filter(Boolean));
  const m = (f) => N.muda(r.id, (a) => ({ counters: f(a.counters) }));
  return html`<div class="rot">Contadores da cena</div><p class="sub" style="margin:0 0 .5rem">Para marcar rodadas, sucessos, falhas ou visibilidade no modo sessão.</p>
    ${r.counters.map((k, i) => html`<div class="edl" key=${k.id}><label class="campo"><input aria-label=${`Nome do contador ${i + 1}`} value=${k.l} onInput=${(e) => m((l) => l.map((x) => (x.id === k.id ? { ...x, l: e.target.value } : x)))}/></label>
      <label class="campo" style="flex:0 0 5rem"><input type="number" inputmode="numeric" aria-label=${`Limite do contador ${i + 1}`} placeholder="limite" value=${k.max || ''} onInput=${(e) => m((l) => l.map((x) => (x.id === k.id ? { ...x, max: Math.max(0, Number(e.target.value) || 0) } : x)))}/></label>
      <${BtIc} n="x" rot=${`Remover contador ${i + 1}`} onClick=${() => m((l) => l.filter((x) => x.id !== k.id))}/></div>`)}
    <div class="linha" style="margin-bottom:1rem"><${Bt} ic="mais" onClick=${() => m((l) => [...l, { id: N.uid(), l: '', n: 0, max: 0 }])}>Adicionar contador<//>
    ${sug.length > 0 && html`<${Bt} onClick=${() => m((l) => [...l, ...sug.filter((s) => !l.some((x) => x.l === s.l)).map((s) => ({ ...s, id: N.uid() }))])}>Usar os de ${r.kind.toLowerCase()}<//>`}</div>`;
}
function EdDono({ r, camp }) {
  const poe = (h) => { const l = nomeDono(h) || 'Sem dono definido'; N.muda(r.id, (a) => ({ holder: h, history: [...a.history, { d: N.hoje(), l }] })); if (h) registraDiario(r.c, 'Item entregue', `${r.title} agora está com ${l}`, '', r.id); };
  const jog = camp.players.map((p) => p.ch || p.name).filter(Boolean);
  const abre = () => N.abre(() => html`<div class="menu">
      ${jog.map((j) => html`<button type="button" onClick=${() => N.fecha(() => poe({ player: j }))}><${Ic} n="npc"/>${j} (jogador)</button>`)}
      <button type="button" onClick=${() => N.fecha(() => escolhe({ c: r.c, titulo: 'Onde está o item?', tipos: ['place', 'npc'], fechaAoTocar: true, toca: (x) => poe({ id: x.id }) }))}><${Ic} n="place"/>Um local, NPC ou criatura</button>
      <button type="button" onClick=${() => N.fecha(async () => { const t = await pedeTexto({ titulo: 'Onde está o item?', rotulo: 'Descreva', ok: 'Usar' }); if (t) poe({ nome: t }); })}><${Ic} n="lapis"/>Outro lugar</button>
      ${r.holder && html`<button type="button" onClick=${() => N.fecha(() => poe(null))}><${Ic} n="x"/>Sem dono definido</button>`}</div>`, { titulo: 'Com quem está?' });
  return html`<${Liga} rotulo="Item-chave" dica="Importante para a trama" v=${r.key} set=${(v) => N.muda(r.id, { key: v })}/>
    <div class="campo"><span>Com quem ou onde está</span><${Bt} k="cheio" onClick=${abre}>${nomeDono(r.holder) || 'Definir'}<//></div>`;
}
function EdPai({ r }) {
  const dentro = (x) => { for (let p = x, i = 0; p && i < 50; p = N.pega(p.parent), i++) if (p.id === r.id) return true; return false; };
  return html`<${Escolha} rotulo="Fica dentro de" v=${r.parent} set=${(v) => N.muda(r.id, { parent: v })} vazio="Nenhum outro local" ops=${N.lista('place', r.c).filter((x) => !dentro(x)).sort(N.porTitulo).map((x) => [x.id, x.title])}/>`;
}
function EdPart({ r }) {
  const m = (f) => N.muda(r.id, (a) => ({ parts: f(a.parts) }));
  return html`<div class="campo"><span>Local</span><div class="linha"><${Bt} ic="place" onClick=${() => escolhe({ c: r.c, titulo: 'Onde acontece?', tipos: ['place'], fechaAoTocar: true, toca: (x) => N.muda(r.id, { place: x.id }) })}>${(N.pega(r.place) || {}).title || 'Escolher local'}<//>${r.place && html`<${Bt} k="liso" onClick=${() => N.muda(r.id, { place: '' })}>Tirar<//>`}</div></div>
    <div class="rot">Participantes</div>
    ${r.parts.map((p) => { const nome = (N.pega(p.npc) || p).title || p.name; const q = (d) => m((l) => l.map((x) => (x.id === p.id ? { ...x, q: Math.max(1, x.q + d) } : x)));
    return html`<div class="cont" key=${p.id}><span class="cresce">${nome}</span><${Bt} rot=${`Menos ${nome}`} onClick=${() => q(-1)}>−<//><b>${p.q}</b><${Bt} rot=${`Mais ${nome}`} onClick=${() => q(1)}>+<//><${BtIc} n="x" rot=${`Remover ${nome}`} onClick=${() => m((l) => l.filter((x) => x.id !== p.id))}/></div>`; })}
    <div style="margin:.6rem 0 1.1rem"><${Bt} ic="mais" onClick=${() => escolhe({ c: r.c, titulo: 'Quem participa?', tipos: ['npc'], marcado: (x) => r.parts && N.pega(r.id).parts.some((p) => p.npc === x.id), toca: (x) => m((l) => (l.some((p) => p.npc === x.id) ? l.filter((p) => p.npc !== x.id) : [...l, { id: N.uid(), npc: x.id, name: x.title, q: 1 }])) })}>Adicionar criaturas e NPCs<//></div>`;
}

/* ───────── Listas ───────── */
const ABAS = ['npc', 'criatura', 'place', 'item', 'ritual', 'poder', 'classe', 'rule', 'encounter'];
const maius = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Filtros de cada aba, em até dois grupos que se combinam (elemento e círculo, por exemplo). */
function grupos(r, aba) {
  const s = r.stats || {}, um = (v) => (v ? [String(v)] : []);
  if (aba === 'item') return [um(s.tipo), um(s.elemento)];
  if (aba === 'ritual') return [um(s.elemento), um(s.circulo)];
  if (aba === 'poder') return [um(s.classe).flatMap((x) => x.split(/, | ou /)).map(maius).filter((x) => x !== s.elemento), um(s.elemento)];
  if (aba === 'classe') return [[r.kind], um(s.classe)];
  if (aba === 'rule') return [[r.kind], []];
  if (aba === 'criatura') return [um(s.elemento), N.etiquetas(r).filter((x) => x === 'pessoa' || x === 'animal' || !r.livro && x !== 'ameaça' && x !== String(s.elemento).toLowerCase()).map(maius)];
  return [N.etiquetas(r).map(maius), []];
}
const memoria = {}; // lembra a visão e os filtros ao voltar de uma ficha
export function Fichas({ c, aba, fonte: fonteInicial }) {
  const tp = ABAS.includes(aba) ? aba : 'npc', t = baseDe(tp);
  const camp = N.pega(c), sis = sistema(camp.system), daAba = (r) => icDe(r) === tp;
  const minhas = N.lista(t, c).filter(daAba), cat = N.DE_LIVRO.includes(t) ? N.catalogo(c).filter(daAba) : [];
  const m = fonteInicial === 'livro' ? { onde: 'livro', f: ['', ''] } : memoria[c + tp] || { onde: !minhas.length && cat.length ? 'livro' : 'camp', f: ['', ''] };
  const [est, setEst] = useState(m), [q, setQ] = useState(''), [fav, setFav] = useState(false), [mais, setMais] = useState(LIMITE);
  const poe = (d) => { memoria[c + tp] = { ...est, ...d }; setEst(memoria[c + tp]); setMais(LIMITE); };
  const doLivro = est.onde === 'livro', fonte = doLivro ? cat : minhas;
  const ops = [0, 1].map((i) => [...new Set(fonte.flatMap((r) => grupos(r, tp)[i]))].sort((a, b) => a.localeCompare(b, 'pt-BR')).slice(0, 24));
  const f = est.f.map((v, i) => (ops[i].includes(v) ? v : ''));
  const temFav = !doLivro && (t === 'npc' || t === 'rule' || t === 'item'), eFav = (r) => (t === 'item' ? r.key : r.fav);
  let l = q.trim() ? N.buscaEm(fonte, q) : [...fonte].sort(N.porTitulo);
  l = l.filter((r) => { const g = grupos(r, tp); return f.every((v, i) => !v || g[i].includes(v)); });
  if (fav && temFav) l = l.filter(eFav);
  if (!q.trim() && temFav) l = [...l.filter(eFav), ...l.filter((r) => !eFav(r))];
  const outros = q.trim() && !l.length && !doLivro ? N.buscaEm(cat, q).length : 0;
  const arvore = tp === 'place' && !doLivro && !q.trim() && !f[0];
  const ramo = (pai, n = 0) => (n > 20 ? [] : l.filter((r) => (r.parent && l.some((x) => x.id === r.parent) ? r.parent : '') === pai).map((r) => html`<${Linha} key=${r.id} r=${r} sis=${sis}/>${(() => { const g = ramo(r.id, n + 1); return g.length ? html`<div class="nivel">${g}</div>` : null; })()}`));
  const tem = doLivro ? N.presentes(c) : null;
  const barra = useRef();
  useEffect(() => { const b = barra.current, a = b && b.querySelector('.on'); if (a) b.scrollLeft = a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2; }, [tp]);
  return html`<${Topo} titulo="Fichas" sub=${camp.name} volta=${`#/c/${c}`}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c)}>Buscar<//><//>
    <main><${Busca} v=${q} set=${(v) => { setQ(v); setMais(LIMITE); }} ph=${`Buscar em ${TIPOS[tp].varios.toLowerCase().replace('npcs', 'NPCs')}`}/>
      <div class="categorias" role="group" aria-label="Tipo de ficha">${ABAS.map((k) => html`<${Chip} on=${k === tp} onClick=${() => N.vai(`#/c/${c}/fichas/${k}`, true)}><${Ic} n=${k} t="18"/>${TIPOS[k].varios}<//>`)}</div>
      ${N.DE_LIVRO.includes(t) && html`<div class="visao" role="group" aria-label="De onde vêm as fichas"><button type="button" aria-pressed=${!doLivro} class=${doLivro ? '' : 'on'} onClick=${() => poe({ onde: 'camp' })}>Na campanha <small>${minhas.length}</small></button><button type="button" aria-pressed=${doLivro} class=${doLivro ? 'on' : ''} onClick=${() => poe({ onde: 'livro' })}>Do livro <small>${cat.length}</small></button></div>
      <p class="sub" style="margin:-.35rem 0 .9rem">${doLivro ? 'Catálogo do livro: toque numa ficha para ver, ou em “Usar” para trazer uma cópia editável.' : 'Suas fichas desta campanha, editáveis. Em “Do livro” ficam as do catálogo.'}</p>`}
      <div class="linha"><${Bt} ic="mais" k=${doLivro ? '' : 'forte'} onClick=${() => novaFicha(c, tp)}>${TIPOS[tp].nova}<//>${temFav && minhas.length > 0 && html`<${Chip} on=${fav} onClick=${() => setFav(!fav)}>${t === 'item' ? 'Só itens-chave' : 'Só favoritos'}<//>`}</div>
      ${ops[0].length + ops[1].length > 1 && html`<div class="rola" style="margin-top:.8rem;margin-bottom:.2rem" role="group" aria-label="Filtros">${ops.map((g, i) => html`${i === 1 && ops[0].length > 0 && g.length > 0 && html`<i class="sep"></i>`}${g.map((x) => html`<${Chip} on=${f[i] === x} onClick=${() => poe({ f: f.map((v, j) => (j === i ? (v === x ? '' : x) : v)) })}>${x}<//>`)}`)}</div>`}
      <div style="margin-top:.6rem">${arvore ? ramo('') : l.slice(0, doLivro ? mais : undefined).map((r) => (doLivro ? html`<${LinhaLivro} key=${r.id} r=${r} sis=${sis} ja=${tem(r)}/>` : html`<${Linha} key=${r.id} r=${r} sis=${sis}/>`))}</div>
      ${doLivro && l.length > mais && html`<div style="margin-top:.8rem"><${Bt} k="cheio" onClick=${() => setMais(mais + 100)}>Mostrar mais (${l.length - mais})<//></div>`}
      ${outros > 0 && html`<div class="aviso" style="margin-top:.8rem"><p>Não está na campanha, mas há ${N.plural(outros, 'ficha', 'fichas')} no livro.</p><${Bt} onClick=${() => poe({ onde: 'livro', f: ['', ''] })}>Ver no livro<//></div>`}
      ${!l.length && !outros && (doLivro && !cat.length ? N.baseDoSistema(camp.system) !== 'ordem' || N.livrosDe(camp.system).length ? html`<${SemLivro} c=${c} nome=${sis.name} aba=${tp}/>` : html`<${FaltaLivro} c=${c}/>`
        : q || fav || f[0] || f[1] ? html`<${Vazio}>Nada com esse filtro. Limpe a busca ou toque de novo no filtro para tirar.<//>`
        : html`<div class="aviso"><p><strong>Nada na campanha ainda.</strong></p><p>${cat.length ? 'Escolha uma ficha pronta em “Do livro” ou crie a sua do zero.' : 'Crie a primeira ficha do zero. Se liberar os livros do sistema, as fichas prontas aparecem em “Do livro”.'}</p><div class="linha" style="margin-top:.6rem">${cat.length > 0 && html`<${Bt} ic="livro" k="forte" onClick=${() => poe({ onde: 'livro', f: ['', ''] })}>Ver do livro<//>`}<${Bt} ic="mais" onClick=${() => novaFicha(c, tp)}>${TIPOS[tp].nova}<//></div></div>`)}
    </main><${Abas} c=${c} atual="fichas"/>`;
}
function SemLivro({ c, nome, aba }) {
  const tem = N.livrosDe(N.pega(c).system).length > 0;
  return tem ? html`<${Vazio}>Os livros de ${nome} neste aparelho não trazem ${TIPOS[aba].varios.toLowerCase().replace('npcs', 'NPCs')}.<//>`
    : html`<div class="aviso" style="margin-top:.8rem"><p>Nenhum livro de ${nome} neste aparelho. Importe um arquivo de livro para as fichas aparecerem aqui.</p><${Bt} onClick=${() => importa()}>Importar arquivo de livro<//></div>`;
}
function LinhaLivro({ r, sis, ja }) {
  return html`<div class="reg"><button type="button" onClick=${() => previa(r)}><${Mini} r=${r}/><span class="t"><strong>${r.title}</strong><small>${resumo(r, sis)}</small></span></button>
    ${ja ? html`<${Bt} ic="certo" rot=${`${r.title} já está na campanha. Abrir`} onClick=${() => N.vai(N.rotaDe(ja))}>Abrir<//>` : html`<${Bt} ic="mais" k="forte" rot=${`Usar ${r.title} na campanha`} onClick=${() => poeNaCampanha(r)}>Usar<//>`}</div>`;
}
function resumo(r, sis) {
  if (r.t === 'npc') { const a = sis.linha.map((k) => { const f = sis.npc.find((x) => x.k === k); return f && temValor(r.stats[k]) ? `${f.l} ${r.stats[k]}` : ''; }).filter(Boolean); return a.join(', ') || r.description; }
  if (r.t === 'item') return [r.stats.tipo, r.stats.cat && `cat. ${r.stats.cat}`, r.stats.dano, r.holder && `com ${nomeDono(r.holder)}`, r.livro && !r.stats.dano && r.effect].filter(Boolean).join(', ') || r.description;
  if (r.t === 'rule') return [r.kind !== 'Regra' && (r.kind === 'Ritual' ? [r.stats.elemento, r.stats.circulo].filter(Boolean).join(' ') : [r.kind !== 'Poder' && r.kind, r.stats.classe].filter(Boolean).join(', ')), r.summary || r.ref].filter(Boolean).join(': ');
  if (r.t === 'encounter') return r.parts.map((p) => `${p.q}× ${(N.pega(p.npc) || p).title || p.name}`).join(', ') || r.objective;
  return r.description || '';
}
function Linha({ r, sis }) {
  return html`<div class="reg"><${Ir} h=${N.rotaDe(r)}><${Mini} r=${r}/>
    <span class="t"><strong>${r.title}${r.key ? html` <${Ic} n="chave" t="15"/>` : ''}</strong><small>${resumo(r, sis)}</small></span><//>
    ${(r.t === 'npc' || r.t === 'rule') && html`<button type="button" class="btic" aria-label=${r.fav ? `Tirar ${r.title} dos favoritos` : `Favoritar ${r.title}`} aria-pressed=${r.fav} onClick=${() => N.muda(r.id, { fav: !r.fav })}><${Estrela} on=${r.fav}/></button>`}</div>`;
}
export function Mapas({ c }) {
  const [q, setQ] = useState('');
  const todos = N.lista('map', c).sort(N.porTitulo), camp = N.pega(c);
  const l = q.trim() ? N.buscaEm(todos, q) : todos;
  return html`<${Topo} titulo="Mapas" sub=${camp.name} volta=${`#/c/${c}`}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c)}>Buscar<//><//>
    <main><${Busca} v=${q} set=${setQ} ph="Buscar mapa pelo nome ou etiqueta"/>
      <div style="margin-bottom:1.1rem"><${Bt} ic="mais" k="forte" onClick=${() => novaFicha(c, 'map')}>Novo mapa<//></div>
      <div class="mapas">${l.map((m) => html`<${Ir} h=${N.rotaDe(m)} key=${m.id}><${Miniatura} m=${m}/><strong>${m.title}</strong><small>${m.cols} × ${m.rows}</small><//>`)}</div>
      ${!todos.length && html`<div class="aviso"><p><strong>Nenhum mapa ainda.</strong></p><p>Crie um do zero ou desenhe por cima de uma foto. Depois ligue o mapa à cena ou ao local: na sessão, ele aparece com “Abrir” e “Mostrar”.</p></div>`}
      ${todos.length > 0 && !l.length && html`<${Vazio}>Nenhum mapa com “${q}”.<//>`}</main><${Abas} c=${c} atual="mapa"/>`;
}
