// Ferramentas do mestre (v7): biblioteca reutilizável, geradores, relógios,
// diário, escudo, calculadora de encontro, resumo da mesa e handouts.
import { html, useState, useEffect } from './preact.js';
import * as N from './core.js';
import { sistema } from './systems.js';
import { Ic, Bt, BtIc, Chip, Vazio, Topo, Abas, Campo, Escolha, Liga, Mini, Foto, menu, pergunta, pedeTexto, escolheArquivo, entrega, nomeArq, TIPOS } from './ui.js';
import { GENEROS, ROTULO_GENERO, TIPOS_GERADOR, gera, calculaEncontro, rotuloNivel } from './ferramentas.js';
import * as A from './arquivos.js';

const ROTULO_TIPO = { npc: 'NPC', criatura: 'Criatura', place: 'Local', item: 'Item', rule: 'Regra', encounter: 'Encontro', map: 'Mapa', scene: 'Cena' };
const rotuloDe = (d) => (d.t === 'npc' && d.kind === 'criatura' ? 'Criatura' : ROTULO_TIPO[d.t] || d.t);

/* ───────── Biblioteca do mestre ───────── */
export function guardaNaBiblioteca(r) {
  const { id, u, c, livro, ...data } = structuredClone(r);
  if (data.t === 'encounter') { data.combat = null; data.results = []; }
  if (data.t === 'item') { data.holder = null; data.history = []; }
  const camp = N.pega(c);
  const lib = N.cria('lib', { c: '', title: r.title, kind: data.t, system: camp ? camp.system : '', data, tags: r.tags || '' });
  N.avisar(`“${r.title}” guardado na biblioteca do mestre.`, ['Abrir biblioteca', () => N.vai('#/biblioteca')]);
  return lib;
}
export function copiaDaBiblioteca(lib, c) {
  const data = structuredClone(lib.data || {});
  delete data.id; delete data.u; delete data.cat;
  if (data.t === 'place') data.parent = '';
  if (data.t === 'item') { data.holder = null; data.history = []; }
  if (data.t === 'encounter') { data.combat = null; data.results = []; data.place = ''; data.parts = (data.parts || []).map((p) => ({ ...p, npc: '' })); }
  if (data.t === 'map') data.els = (data.els || []).map((e) => ({ ...e, ref: '' }));
  if (data.t === 'scene') data.session = '';
  const novo = N.cria(data.t, { ...data, c, title: data.title || lib.title });
  return novo;
}
const resumoLib = (lib) => {
  const d = lib.data || {};
  return [rotuloDe(d), lib.system && sistema(lib.system).name, d.description || d.summary || d.objective || ''].filter(Boolean).join(' · ');
};
export function Biblioteca({ c }) {
  const [q, setQ] = useState(''), [tp, setTp] = useState('');
  const todas = N.lista('lib').sort(N.porTitulo);
  const tipos = [...new Set(todas.map((x) => x.kind))];
  let l = q.trim() ? N.buscaEm(todas, q) : todas;
  if (tp) l = l.filter((x) => x.kind === tp);
  const copiaPara = (lib) => {
    const camps = N.lista('campaign').filter((x) => !x.archived).sort(N.porTitulo);
    if (c && N.pega(c)) { const n = copiaDaBiblioteca(lib, c); N.avisar(`“${n.title}” copiado para ${N.pega(c).name}.`, ['Abrir', () => N.vai(N.rotaDe(n))]); return; }
    if (!camps.length) { N.avisar('Crie uma campanha primeiro para copiar para ela.'); return; }
    N.abre(() => html`<div class="menu">${camps.map((x) => html`<button type="button" onClick=${() => N.fecha(() => { const n = copiaDaBiblioteca(lib, x.id); N.avisar(`“${n.title}” copiado para ${x.name}.`, ['Abrir', () => N.vai(N.rotaDe(n))]); })}><${Ic} n="copia"/>${x.name}<small style="display:block">${sistema(x.system).name}</small></button>`)}</div>`, { titulo: `Copiar “${lib.title}” para…` });
  };
  const importaPacote = () => escolheArquivo('', async (arq) => {
    let d; try { d = A.confere(await arq.text()); } catch (e) { N.avisar(e.message); return; }
    if (d.kind !== 'biblioteca' && d.kind !== 'backup') { N.avisar('Este arquivo não é um pacote de biblioteca.'); return; }
    const regs = d.regs.filter((r) => r.t === 'lib' || r.t === 'gen');
    if (!regs.length) { N.avisar('O pacote não tem itens de biblioteca.'); return; }
    try { await A.junta({ regs, imgs: d.imgs }); N.avisar(`Biblioteca importada: ${regs.length} item(ns), sem apagar o que já tinha.`); }
    catch { N.avisar('Não foi possível gravar. Seus dados não foram alterados.'); }
  });
  return html`<${Topo} titulo="Biblioteca do mestre" sub=${c && N.pega(c) ? N.pega(c).name : 'Fora das campanhas'} volta=${c ? `#/c/${c}` : '#/campanhas'}><//>
    <main class=${c ? '' : 'solta'}>
      <p class="sub" style="margin-top:0">NPCs, locais, itens, mapas, encontros e regras guardados fora de qualquer campanha. Copie para a campanha que quiser, quantas vezes quiser. Para guardar algo aqui: abra a ficha e use o menu ⋮ › “Guardar na biblioteca”.</p>
      <div class="buscabox"><${Ic} n="busca" t="21"/><input type="search" aria-label="Buscar na biblioteca" placeholder="Buscar na biblioteca" value=${q} onInput=${(e) => setQ(e.target.value)}/></div>
      ${tipos.length > 1 && html`<div class="chips" style="margin-bottom:.8rem"><${Chip} on=${!tp} onClick=${() => setTp('')}>Tudo<//>${tipos.map((t) => html`<${Chip} on=${tp === t} onClick=${() => setTp(tp === t ? '' : t)}>${ROTULO_TIPO[t] || t}<//>`)}</div>`}
      ${l.map((lib) => html`<div class="reg" key=${lib.id}><button type="button" onClick=${() => previaLib(lib)}>${lib.data && lib.data.img ? html`<${Foto} id=${lib.data.img} k="mini"/>` : html`<span class="semimg"><${Ic} n=${lib.kind === 'map' ? 'mapa' : lib.kind}/></span>`}
        <span class="t"><strong>${lib.title}</strong><small>${resumoLib(lib)}</small></span></button>
        <${Bt} k="forte" ic="copia" onClick=${() => copiaPara(lib)}>${c ? 'Usar aqui' : 'Copiar'}<//>
        <${BtIc} n="pontos" rot=${`Ações de ${lib.title}`} onClick=${() => menu(lib.title, [
          ['lapis', 'Renomear', async () => { const t = await pedeTexto({ titulo: 'Renomear', valor: lib.title, ok: 'Guardar' }); if (t) N.muda(lib.id, { title: t }); }],
          ['lixo', 'Tirar da biblioteca', async () => { if (await pergunta({ titulo: `Tirar “${lib.title}”?`, texto: 'Só sai da biblioteca. As cópias nas campanhas continuam.', ok: 'Tirar', perigo: true })) N.exclui(lib.id); }, true]])}/></div>`)}
      ${!l.length && html`<${Vazio}>${q ? 'Nada com esse nome na biblioteca.' : 'Biblioteca vazia. Abra um NPC, local, item, mapa, encontro ou regra e use ⋮ › “Guardar na biblioteca”.'}<//>`}
      <h2>Pacote da biblioteca</h2>
      <p class="sub" style="margin:0 0 .7rem">Exporte para outro mestre ou para guardar. Importar mescla sem apagar o que já existe.</p>
      <div class="linha"><${Bt} ic="envia" onClick=${async () => entrega(await A.exportaBiblioteca(), 'grimorio-biblioteca.json', 'Leva a biblioteca e suas entradas de gerador.')}>Exportar biblioteca<//>
      <${Bt} ic="baixa" onClick=${importaPacote}>Importar pacote<//></div>
    </main>${c && html`<${Abas} c=${c} atual="painel"/>`}`;
}
function previaLib(lib) {
  const d = lib.data || {};
  const campos = [['description', 'Descrição'], ['personality', 'Personalidade'], ['goals', 'Objetivos'], ['objective', 'Objetivo'], ['effect', 'Efeito'], ['summary', 'Resumo'], ['rewards', 'Recompensas'], ['secrets', 'Segredos'], ['notes', 'Notas']].filter(([k]) => d[k]);
  N.abre(() => html`${d.img && html`<${Foto} id=${d.img} k="foto" alt=${lib.title}/>`}
    <p class="sub" style="margin-top:0">${resumoLib(lib)}</p>
    ${d.stats && Object.entries(d.stats).filter(([, v]) => v !== '' && v != null).length > 0 && html`<div class="nums">${Object.entries(d.stats).filter(([, v]) => v !== '' && v != null).slice(0, 12).map(([k, v]) => html`<div><span>${k}</span><b>${String(v)}</b></div>`)}</div>`}
    ${campos.map(([k, l]) => html`<div class="bloco"><h3>${l}</h3><p class="txt">${d[k]}</p></div>`)}
    ${!campos.length && html`<p class="vazio">Sem descrição. Copie para uma campanha para editar a ficha completa.</p>`}`, { titulo: lib.title });
}

/* ───────── Geradores de improviso ───────── */
const SALVA_COMO = { nome: 'npc', npc: 'npc', local: 'place', pista: 'rule', rumor: 'rule', complicacao: 'rule', clima: 'rule', tesouro: 'item', encontro: 'encounter' };
export function Geradores({ c }) {
  const camp = c && N.pega(c);
  const generoPadrao = camp ? ({ ordem: 'horror', cthulhu: 'horror', dnd: 'fantasia', tormenta: 'fantasia' }[N.baseDoSistema(camp.system)] || 'geral') : 'geral';
  const [tipo, setTipo] = useState('npc'), [genero, setGenero] = useState(generoPadrao), [res, setRes] = useState(null), [nova, setNova] = useState('');
  const extras = N.lista('gen').filter((x) => x.kind === tipo && (x.genre === genero || x.genre === 'geral')).map((x) => x.text);
  const gerar = (t = tipo, g = genero) => setRes({ ...gera(t, g, N.lista('gen').filter((x) => x.kind === t && (x.genre === g || x.genre === 'geral')).map((x) => x.text)), tipo: t });
  useEffect(() => { gerar(); }, []);
  const salvaCampanha = () => {
    if (!camp || !res) return;
    const t = SALVA_COMO[res.tipo] || 'rule';
    const dados = { c, title: res.titulo.slice(0, 90), tags: 'gerador' };
    if (t === 'npc') Object.assign(dados, { kind: 'npc', description: res.texto });
    else if (t === 'place') dados.description = res.texto;
    else if (t === 'item') dados.description = res.texto;
    else if (t === 'encounter') dados.objective = res.texto;
    else Object.assign(dados, { kind: 'Regra', summary: [res.titulo, res.texto].filter(Boolean).join('\n') });
    const n = N.cria(t, dados);
    N.avisar(`Guardado na campanha: ${n.title}`, ['Abrir', () => N.vai(N.rotaDe(n))]);
  };
  const salvaBiblioteca = () => {
    if (!res) return;
    const t = SALVA_COMO[res.tipo] || 'rule';
    const data = { t, title: res.titulo.slice(0, 90), tags: 'gerador', description: res.texto, summary: res.texto, objective: res.texto, kind: t === 'npc' ? 'npc' : 'Regra', stats: {}, img: '', fav: false, key: false, holder: null, history: [], parts: [], combat: null, results: [], parent: '', exits: '', traps: '', personality: '', goals: '', quotes: '', rewards: '', secrets: '', notes: '', effect: '', terrain: '', ref: '' };
    N.cria('lib', { c: '', title: data.title, kind: t, system: camp ? camp.system : '', data, tags: 'gerador' });
    N.avisar('Guardado na biblioteca do mestre.', ['Abrir biblioteca', () => N.vai('#/biblioteca')]);
  };
  const copiaTexto = async () => {
    const txt = [res.titulo, res.texto].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(txt); N.avisar('Copiado.'); }
    catch { N.avisar('Não consegui copiar automaticamente. Selecione o texto na tela.'); }
  };
  return html`<${Topo} titulo="Geradores de improviso" sub=${camp ? camp.name : 'Para qualquer campanha'} volta=${camp ? `#/c/${c}` : '#/campanhas'}><//>
    <main class=${camp ? '' : 'solta'}>
      <p class="sub" style="margin-top:0">Para quando os jogadores fazem o inesperado. Gere, ajuste com suas palavras e guarde onde quiser.</p>
      <div class="categorias" role="group" aria-label="Tipo de gerador">${TIPOS_GERADOR.map(([k, l]) => html`<${Chip} on=${tipo === k} onClick=${() => { setTipo(k); gerar(k); }}>${l}<//>`)}</div>
      <div class="chips" style="margin:.7rem 0 1rem" role="group" aria-label="Gênero">${GENEROS.map((g) => html`<${Chip} on=${genero === g} onClick=${() => { setGenero(g); gerar(tipo, g); }}>${ROTULO_GENERO[g]}<//>`)}</div>
      ${res && html`<section class="mesa-agora" aria-live="polite"><h2 style="margin-top:0">${res.titulo}</h2>${res.texto && html`<p class="txt">${res.texto}</p>`}
        <div class="linha" style="margin-top:.9rem"><${Bt} k="forte" ic="refaz" onClick=${() => gerar()}>Gerar de novo<//><${Bt} ic="copia" onClick=${copiaTexto}>Copiar<//>
        ${camp && html`<${Bt} ic="mais" onClick=${salvaCampanha}>Salvar na campanha<//>`}<${Bt} ic="livro" onClick=${salvaBiblioteca}>Salvar na biblioteca<//></div></section>`}
      <h2>Suas entradas</h2>
      <p class="sub" style="margin:0 0 .7rem">Adicione nomes, lugares e ideias suas às tabelas de “${(TIPOS_GERADOR.find((x) => x[0] === tipo) || [])[1]}” (${ROTULO_GENERO[genero]}). Elas entram no sorteio e vão no backup e no pacote da biblioteca.</p>
      <form class="linha" onSubmit=${(e) => { e.preventDefault(); if (!nova.trim()) return; N.cria('gen', { c: '', title: nova.trim().slice(0, 90), kind: tipo, genre: genero, text: nova.trim() }); setNova(''); N.avisar('Entrada adicionada ao gerador.'); }}>
        <input class="cresce" aria-label="Nova entrada do gerador" placeholder="Sua entrada…" value=${nova} onInput=${(e) => setNova(e.target.value)}/>
        <button class="bt forte">Adicionar</button></form>
      <div style="margin-top:.6rem">${N.lista('gen').filter((x) => x.kind === tipo).map((x) => html`<div class="reg" key=${x.id}><span class="t" style="flex:1;padding:.6rem 0"><strong>${x.text}</strong><small>${ROTULO_GENERO[x.genre] || x.genre}</small></span>
        <${BtIc} n="lixo" rot=${`Apagar entrada ${x.text}`} onClick=${() => N.exclui(x.id)}/></div>`)}
      ${!N.lista('gen').some((x) => x.kind === tipo) && html`<p class="vazio">Nenhuma entrada sua neste gerador ainda.</p>`}</div>
    </main>${camp && html`<${Abas} c=${c} atual="painel"/>`}`;
}

/* ───────── Relógios: ameaças e facções ───────── */
export function avancaRelogio(r, d) {
  const done = Math.max(0, Math.min(r.seg, r.done + d));
  N.muda(r.id, { done });
  if (done >= r.seg && d > 0) {
    registraDiario(r.c, 'Ameaça', `Relógio completo: ${r.title}`, r.consequence || 'A consequência chegou.', r.ref);
    N.avisar(`“${r.title}” completou.${r.consequence ? ' ' + r.consequence : ''}`);
  }
}
export function RelogioLinha({ r }) {
  return html`<div class="relogio" key=${r.id}>
    <div class="entre"><strong class="cresce">${r.title}</strong><small>${r.kind}${r.deadline ? ` · até ${N.fmtData(r.deadline)}` : ''}</small></div>
    <div class="segmentos" role="img" aria-label=${`${r.done} de ${r.seg} segmentos`}>${Array.from({ length: r.seg }, (_, i) => html`<i class=${i < r.done ? 'on' : ''}></i>`)}</div>
    ${r.consequence && html`<p class="sub" style="margin:.3rem 0">Ao completar: ${r.consequence}</p>`}
    <div class="linha"><${Bt} rot=${`Recuar ${r.title}`} disabled=${r.done <= 0} onClick=${() => avancaRelogio(r, -1)}>−<//>
      <b>${r.done}/${r.seg}</b>
      <${Bt} k="forte" rot=${`Avançar ${r.title}`} disabled=${r.done >= r.seg} onClick=${() => avancaRelogio(r, 1)}>Avançar +<//>
      ${r.done >= r.seg && html`<span class="sub">Completo</span>`}</div>
  </div>`;
}
export function Relogios({ c }) {
  const camp = N.pega(c), l = N.lista('clock', c).sort((a, b) => (a.done >= a.seg) - (b.done >= b.seg) || N.porTitulo(a, b));
  const edita = (r) => N.abre(function E() {
    const a = N.pega(r.id); if (!a) return null;
    const set = (k) => (v) => N.muda(r.id, { [k]: v });
    const alvos = N.todos().filter((x) => x.c === c && ['npc', 'place', 'scene'].includes(x.t)).sort(N.porTitulo);
    return html`<${Campo} rotulo="Nome" v=${a.title} set=${set('title')}/>
      <div class="grade"><${Escolha} rotulo="Tipo" v=${a.kind} set=${set('kind')} ops=${['Ameaça', 'Facção', 'Prazo', 'Mistério', 'Outro']}/>
      <${Campo} num rotulo="Segmentos" v=${a.seg} set=${(v) => N.muda(r.id, { seg: Math.max(2, Math.min(12, Math.round(v) || 6)), done: Math.min(a.done, Math.max(2, Math.min(12, Math.round(v) || 6))) })} min="2" max="12"/>
      <${Campo} tipo="date" rotulo="Prazo (opcional)" v=${a.deadline} set=${set('deadline')}/></div>
      <${Campo} longo rotulo="Consequência ao completar" v=${a.consequence} set=${set('consequence')} ph="O que acontece se ninguém impedir?"/>
      <${Escolha} rotulo="Ligado a (opcional)" v=${a.ref} set=${set('ref')} vazio="Nada" ops=${alvos.map((x) => [x.id, x.title])}/>
      <${Campo} longo rotulo="Notas" v=${a.notes} set=${set('notes')}/>`;
  }, { titulo: 'Relógio' });
  const novo = async () => {
    const t = await pedeTexto({ titulo: 'Novo relógio', rotulo: 'Ameaça, facção ou prazo', ph: 'Ex.: O ritual termina' });
    if (t) edita(N.cria('clock', { c, title: t }));
  };
  return html`<${Topo} titulo="Ameaças e relógios" sub=${camp.name} volta=${`#/c/${c}`}><//>
    <main><p class="sub" style="margin-top:0">O mundo anda mesmo quando o grupo ignora. Avance um segmento quando a ameaça age, o prazo aperta ou a facção ganha terreno.</p>
      <div style="margin-bottom:1rem"><${Bt} ic="mais" k="forte" onClick=${novo}>Novo relógio<//></div>
      ${l.map((r) => html`<div key=${r.id} style="border-bottom:1px solid var(--line);padding:.4rem 0 .8rem"><${RelogioLinha} r=${r}/>
        <div class="linha" style="margin-top:.4rem"><${Bt} ic="lapis" k="liso" onClick=${() => edita(r)}>Editar<//>
        ${r.ref && N.pega(r.ref) && html`<${Bt} ic="elo" k="liso" onClick=${() => N.vai(N.rotaDe(N.pega(r.ref)))}>${N.pega(r.ref).title}<//>`}
        <${Bt} ic="lixo" k="liso" onClick=${async () => { if (await pergunta({ titulo: `Excluir “${r.title}”?`, texto: 'O relógio sai da campanha. O diário mantém o registro.', ok: 'Excluir', perigo: true })) N.exclui(r.id); }}>Excluir<//></div></div>`)}
      ${!l.length && html`<${Vazio}>Nenhum relógio ainda. Crie um para o plano do vilão, uma facção ou um prazo — e avance quando o grupo deixar passar.<//>`}
    </main><${Abas} c=${c} atual="painel"/>`;
}

/* ───────── Diário e continuidade ───────── */
export const KINDS_DIARIO = ['Decisão', 'Promessa', 'NPC', 'Local visitado', 'Item entregue', 'Pendência', 'Sessão', 'Combate', 'Ameaça', 'Nota'];
export function registraDiario(c, kind, title, text = '', ref = '') {
  if (!c || !N.pega(c)) return null;
  return N.cria('diary', { c, kind, title, text, ref: ref || '', date: N.hoje(), done: false });
}
export function Diario({ c }) {
  const camp = N.pega(c), [filtro, setFiltro] = useState(''), [kind, setKind] = useState('Decisão'), [texto, setTexto] = useState('');
  const todos = N.lista('diary', c).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.u || 0) - (a.u || 0));
  const l = filtro === 'pendencias' ? todos.filter((x) => x.kind === 'Pendência' && !x.done) : filtro ? todos.filter((x) => x.kind === filtro) : todos;
  const adiciona = (e) => {
    e.preventDefault(); if (!texto.trim()) return;
    registraDiario(c, kind, texto.trim().slice(0, 120), texto.trim().length > 120 ? texto.trim() : '');
    setTexto(''); N.avisar('Registrado no diário.');
  };
  const edita = (r) => N.abre(function E() {
    const a = N.pega(r.id); if (!a) return null;
    const set = (k) => (v) => N.muda(r.id, { [k]: v });
    const alvos = N.todos().filter((x) => x.c === c && ['npc', 'place', 'item', 'scene'].includes(x.t)).sort(N.porTitulo);
    return html`<${Campo} rotulo="Título" v=${a.title} set=${set('title')}/>
      <div class="grade"><${Escolha} rotulo="Tipo" v=${a.kind} set=${set('kind')} ops=${KINDS_DIARIO}/><${Campo} tipo="date" rotulo="Data" v=${a.date} set=${set('date')}/></div>
      <${Campo} longo rotulo="Detalhes" v=${a.text} set=${set('text')}/>
      <${Escolha} rotulo="Ligado a (opcional)" v=${a.ref} set=${set('ref')} vazio="Nada" ops=${alvos.map((x) => [x.id, x.title])}/>
      ${a.kind === 'Pendência' && html`<${Liga} rotulo="Resolvida" v=${a.done} set=${set('done')}/>`}`;
  }, { titulo: 'Registro do diário' });
  return html`<${Topo} titulo="Diário da campanha" sub=${camp.name} volta=${`#/c/${c}`}><//>
    <main><p class="sub" style="margin-top:0">Decisões, promessas, quem morreu, o que foi entregue e o que ficou pendente. Sessões e combates encerrados entram sozinhos.</p>
      <form onSubmit=${adiciona} class="mesa-agora"><div class="rot">Registro rápido</div>
        <div class="grade"><${Escolha} rotulo="Tipo" v=${kind} set=${setKind} ops=${KINDS_DIARIO}/></div>
        <div class="linha"><input class="cresce" aria-label="O que registrar" placeholder="O que aconteceu ou ficou pendente?" value=${texto} onInput=${(e) => setTexto(e.target.value)}/><button class="bt forte" disabled=${!texto.trim()}>Registrar</button></div></form>
      <div class="chips" style="margin:1rem 0 .6rem"><${Chip} on=${!filtro} onClick=${() => setFiltro('')}>Tudo<//>
        <${Chip} on=${filtro === 'pendencias'} onClick=${() => setFiltro('pendencias')}>Pendências abertas (${todos.filter((x) => x.kind === 'Pendência' && !x.done).length})<//>
        ${KINDS_DIARIO.filter((k) => todos.some((x) => x.kind === k)).map((k) => html`<${Chip} on=${filtro === k} onClick=${() => setFiltro(filtro === k ? '' : k)}>${k}<//>`)}</div>
      ${l.map((r) => html`<div class="reg" key=${r.id}><button type="button" onClick=${() => edita(r)}><span class="semimg"><${Ic} n=${r.kind === 'Pendência' ? 'chave' : r.kind === 'Combate' ? 'encounter' : 'historia'}/></span>
        <span class="t"><strong>${r.done ? '✓ ' : ''}${r.title}</strong><small>${[r.kind, r.date && N.fmtData(r.date), r.ref && N.pega(r.ref) && N.pega(r.ref).title].filter(Boolean).join(' · ')}</small></span></button>
        ${r.kind === 'Pendência' && html`<${Bt} onClick=${() => N.muda(r.id, { done: !r.done })}>${r.done ? 'Reabrir' : 'Resolver'}<//>`}
        <${BtIc} n="lixo" rot=${`Apagar registro ${r.title}`} onClick=${async () => { if (await pergunta({ titulo: 'Apagar este registro?', texto: r.title, ok: 'Apagar', perigo: true })) N.exclui(r.id); }}/></div>`)}
      ${!l.length && html`<${Vazio}>Nada aqui ainda. Registre a primeira decisão do grupo.<//>`}
    </main><${Abas} c=${c} atual="painel"/>`;
}

/* ───────── Escudo do mestre ───────── */
export function regraDaCondicao(c, cond) {
  const q = N.semAcento(cond);
  return N.lista('rule', c).find((r) => N.semAcento(r.title) === q || N.semAcento(r.title).includes(q));
}
export function abreCondicao(c, cond) {
  const r = regraDaCondicao(c, cond);
  if (!r) return false;
  N.abre(() => html`<p class="txt">${r.summary || 'Sem resumo. Edite a regra para anotar o efeito com suas palavras.'}</p>${r.ref && html`<p class="sub">Referência: ${r.ref}</p>`}
    <div class="linha fim"><${Bt} k="forte" onClick=${() => N.vai(N.rotaDe(r))}>Abrir ficha<//></div>`, { titulo: cond });
  return true;
}
export function Escudo({ c }) {
  const camp = N.pega(c), sis = sistema(camp.system);
  const favs = N.lista('rule', c).filter((r) => r.fav).sort(N.porTitulo);
  const notas = N.lista('rule', c).filter((r) => (r.tags || '').includes('escudo')).sort(N.porTitulo);
  const novaNota = async () => {
    const t = await pedeTexto({ titulo: 'Anotação do escudo', rotulo: 'Título', ph: 'Ex.: Dano de queda, DTs rápidas' });
    if (!t) return;
    const n = N.cria('rule', { c, title: t, kind: 'Regra', tags: 'escudo', fav: true });
    N.vai(`#/c/${c}/f/${n.id}/editar`);
  };
  const cond = (nome) => { if (!abreCondicao(c, nome)) N.abre(() => html`<p>Sem anotação para “${nome}” ainda.</p><p class="sub">Crie uma com suas palavras e ela passa a abrir ao tocar na condição, inclusive no combate.</p>
    <div class="linha fim"><${Bt} k="forte" onClick=${() => { const n = N.cria('rule', { c, title: nome, kind: 'Condição', tags: 'escudo', fav: true }); N.vai(`#/c/${c}/f/${n.id}/editar`); }}>Criar anotação<//></div>`, { titulo: nome }); };
  const linha = (r) => html`<div class="reg" key=${r.id}><button type="button" onClick=${() => N.abre(() => html`<p class="txt">${r.summary || 'Sem resumo ainda.'}</p>${r.ref && html`<p class="sub">Referência: ${r.ref}</p>`}
    <div class="linha fim"><${Bt} onClick=${() => N.vai(`#/c/${c}/f/${r.id}/editar`)}>Editar<//><${Bt} k="forte" onClick=${() => N.vai(N.rotaDe(r))}>Abrir ficha<//></div>`, { titulo: r.title })}>
    <${Mini} r=${r}/><span class="t"><strong>${r.title}</strong><small>${r.summary || r.kind}</small></span></button></div>`;
  return html`<${Topo} titulo="Escudo do mestre" sub=${`${camp.name} · ${sis.name}`} volta=${`#/c/${c}`}><//>
    <main><p class="sub" style="margin-top:0">Consulta rápida sem sair da mesa: regras favoritas, condições do sistema e suas anotações.</p>
      <div class="linha" style="margin-bottom:.6rem"><${Bt} ic="mais" k="forte" onClick=${novaNota}>Nova anotação<//>
      <${Bt} ic="encounter" onClick=${() => N.vai(`#/c/${c}/calculadora`)}>Calculadora de encontro<//></div>
      <h2>Condições de ${sis.name}</h2>
      <div class="chips">${sis.conds.map((x) => html`<${Chip} onClick=${() => cond(x)}>${x}${regraDaCondicao(c, x) ? ' ●' : ''}<//>`)}</div>
      <p class="sub">● = já tem anotação sua. Toque para ler ou criar.</p>
      <h2>Regras favoritas</h2>
      ${favs.length ? favs.map(linha) : html`<${Vazio}>Nenhuma regra favoritada. Favorite regras e rituais nas Fichas e elas aparecem aqui e na sessão.<//>`}
      <h2>Suas anotações do escudo</h2>
      ${notas.length ? notas.map(linha) : html`<${Vazio}>Nenhuma anotação ainda. Anote DTs, danos e tabelas suas com suas palavras.<//>`}
    </main><${Abas} c=${c} atual="painel"/>`;
}

/* ───────── Calculadora de encontro ───────── */
export function Calculadora({ c, encontro }) {
  const camp = N.pega(c), sis = sistema(camp.system), base = N.baseDoSistema(camp.system);
  const jogadores = camp.players.filter((p) => (p.ch || p.name) && !p.absent).length;
  const [qtd, setQtd] = useState(jogadores || 4);
  const [nivel, setNivel] = useState(camp.partyLevel || (base === 'ordem' ? 25 : 3));
  const inicial = encontro ? encontro.parts.map((p) => {
    const n = N.pega(p.npc), st = (n && n.stats) || {};
    return { nome: (n || p).title || p.name, q: p.q, nd: st.nd ?? st.vd ?? '', xp: st.xp ?? '', elemento: st.elemento || '', alerta: base === 'cthulhu' ? (st.psan || '') : (st.presenca || '') };
  }) : [{ nome: 'Criatura', q: 1, nd: base === 'ordem' ? 20 : 1, xp: '', elemento: '', alerta: '' }];
  const [partes, setPartes] = useState(inicial.length ? inicial : [{ nome: 'Criatura', q: 1, nd: 1, xp: '', elemento: '', alerta: '' }]);
  const r = calculaEncontro(base, { grupoQtd: qtd, grupoNivel: nivel, partes });
  const m = (i, k, v) => setPartes((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const rotND = base === 'ordem' ? 'VD' : base === 'cthulhu' ? 'Perigo (0–10)' : 'ND';
  return html`<section class="mesa-agora" aria-label="Calculadora de encontro">
    <div class="entre"><h2 style="margin:0">Calculadora de encontro</h2><small>${sis.name} · estimativa</small></div>
    <p class="sub" style="margin:.3rem 0 .8rem">Heurística para calibrar, não é tabela oficial. Ajuste os números à sua mesa.</p>
    <div class="grade"><${Campo} num rotulo="Jogadores" v=${qtd} set=${setQtd} min="1" max="12"/>
      <${Campo} num rotulo=${rotuloNivel(base)} v=${nivel} set=${setNivel}/></div>
    ${partes.map((p, i) => html`<div key=${i} style="border-top:1px solid var(--line);padding-top:.6rem">
      <div class="edl"><label class="campo"><input aria-label="Nome da criatura" value=${p.nome} onInput=${(e) => m(i, 'nome', e.target.value)}/></label>
      <${BtIc} n="x" rot="Tirar criatura" disabled=${partes.length < 2} onClick=${() => setPartes((l) => l.filter((_, j) => j !== i))}/></div>
      <div class="grade"><${Campo} num rotulo="Quantidade" v=${p.q} set=${(v) => m(i, 'q', v)} min="1"/>
        <${Campo} rotulo=${rotND} v=${p.nd} set=${(v) => m(i, 'nd', v)} ph=${base === 'dnd' ? 'Ex.: 1/4, 2, 5' : ''}/>
        ${(base === 'dnd' || base === 'tormenta') && html`<${Campo} num rotulo="XP (opcional)" v=${p.xp} set=${(v) => m(i, 'xp', v)}/>`}
        ${base === 'ordem' && html`<${Escolha} rotulo="Elemento" v=${p.elemento} set=${(v) => m(i, 'elemento', v)} vazio="—" ops=${['Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo', 'Realidade']}/>`}
        ${base === 'cthulhu' && html`<${Campo} rotulo="Perda de Sanidade (pior caso)" v=${p.alerta} set=${(v) => m(i, 'alerta', v)}/>`}
      </div>
      ${base === 'ordem' && html`<${Liga} rotulo="Tem Presença Perturbadora / dano mental" v=${!!p.alerta} set=${(v) => m(i, 'alerta', v ? 'presença' : '')}/>`}
    </div>`)}
    <div class="linha" style="margin:.4rem 0 .9rem"><${Bt} ic="mais" onClick=${() => setPartes((l) => [...l, { nome: 'Criatura', q: 1, nd: 1, xp: '', elemento: '', alerta: '' }])}>Adicionar criatura<//>
    ${encontro && html`<${Bt} ic="lapis" onClick=${() => N.muda(encontro.id, { notes: [encontro.notes, `Calculadora: ${r.rotulo}. ${r.detalhe} ${r.recompensa}`].filter(Boolean).join('\n') })}>Guardar estimativa no encontro<//>`}</div>
    <div class="aviso" style="margin:0"><p><strong>Dificuldade estimada: ${r.rotulo}</strong> (${r.totalQ} criatura(s))</p>
      <p class="txt" style="margin-top:.35rem">${r.detalhe}</p><p class="txt" style="margin-top:.35rem">${r.recompensa}</p>
      ${r.avisos.map((a) => html`<p class="txt" style="margin-top:.35rem">⚠ ${a}</p>`)}</div>
  </section>`;
}
export function CalculadoraTela({ c }) {
  const camp = N.pega(c);
  return html`<${Topo} titulo="Calculadora de encontro" sub=${camp.name} volta=${`#/c/${c}`}><//>
    <main><${Calculadora} c=${c}/></main><${Abas} c=${c} atual="painel"/>`;
}

/* ───────── Resumo da mesa (jogadores, sem ficha digital) ───────── */
export function ResumoMesa({ camp, compacto }) {
  const sis = sistema(camp.system);
  const jogadores = camp.players.filter((p) => p.name || p.ch);
  if (!jogadores.length) return null;
  const itens = N.lista('item', camp.id).filter((x) => x.key && x.holder);
  const mP = (id, f) => N.muda(camp.id, (a) => ({ players: a.players.map((p) => (p.id === id ? f(p) : p)) }));
  return html`<section aria-label="Resumo da mesa"><h2>Resumo da mesa</h2>
    <div class="mesa-jogadores">${jogadores.map((p) => {
      const nome = p.ch || p.name, res = p.res || {};
      const comEle = itens.filter((x) => x.holder.player === nome || x.holder.player === p.name || x.holder.nome === nome);
      return html`<article class=${'jogador' + (p.absent ? ' ausente' : '')} key=${p.id || nome}>
        <div class="entre"><strong class="cresce">${nome}${p.ch && p.name ? html`<small style="display:block">${p.name}</small>` : ''}</strong>
          <${Chip} on=${!!p.absent} onClick=${() => mP(p.id, (x) => ({ ...x, absent: !x.absent }))}>${p.absent ? 'Ausente' : 'Presente'}<//></div>
        <div class="linha" style="margin-top:.45rem">
          ${sis.res.map((r) => { const v = res[r.k]; return v ? html`<span class="resumo-res"><small>${r.l}</small>
            <${Bt} rot=${`Menos ${r.l} de ${nome}`} onClick=${() => mP(p.id, (x) => ({ ...x, res: { ...x.res, [r.k]: [Math.max(0, v[0] - 1), v[1]] } }))}>−<//>
            <b>${v[0]}/${v[1]}</b>
            <${Bt} rot=${`Mais ${r.l} de ${nome}`} onClick=${() => mP(p.id, (x) => ({ ...x, res: { ...x.res, [r.k]: [Math.min(v[1], v[0] + 1), v[1]] } }))}>+<//></span>` : null; })}
          ${p.def && html`<span class="resumo-res"><small>${N.baseDoSistema(camp.system) === 'dnd' ? 'CA' : 'Defesa'}</small><b>${p.def}</b></span>`}
          ${p.perc && html`<span class="resumo-res"><small>Percepção</small><b>${p.perc}</b></span>`}
        </div>
        ${p.conds && html`<p style="margin-top:.4rem"><small>Condições:</small> ${p.conds}</p>`}
        ${comEle.length > 0 && html`<p style="margin-top:.3rem"><small>Itens-chave:</small> ${comEle.map((x) => x.title).join(', ')}</p>`}
        ${!compacto && p.hook && html`<p class="txt" style="margin-top:.3rem"><small>Gancho:</small> ${p.hook}</p>`}
      </article>`;
    })}</div>
    <p class="sub">Recursos, defesa, condições e ganchos editam em Editar campanha › Quem joga. A ficha continua no papel.</p>
  </section>`;
}

/* ───────── Handout em tela cheia ───────── */
export function mostraHandout(r) {
  const texto = r.t === 'scene' ? r.readAloud || r.description : r.description || r.summary || r.effect || '';
  N.abre(function H() {
    const d = N.useImg(r.img), [fig, setFig] = useState('');
    useEffect(() => { const k = N.figDe(r); if (k) N.urlFig(k).then(setFig); }, []);
    const src = d || fig;
    useEffect(() => {
      const el = document.querySelector('.handout');
      const p = el && el.requestFullscreen && el.requestFullscreen();
      if (p) p.catch(() => {});
      return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    }, []);
    return html`<div class="handout">
      ${src ? html`<img src=${src} alt=${r.title}/>` : html`<div class="handout-txt"><h1>${r.title}</h1>${texto && html`<p class="txt">${texto}</p>`}</div>`}
      ${src && texto && html`<div class="handout-legenda"><strong>${r.title}</strong><p class="txt">${texto}</p></div>`}
      <${BtIc} n="x" rot="Fechar handout" onClick=${() => N.fecha()}/></div>`;
  }, { titulo: r.title, cru: true });
}

/* ───────── Atalhos das ferramentas (painel) ───────── */
export function AtalhosMesa({ c }) {
  const relogios = N.lista('clock', c).filter((r) => r.done < r.seg).length;
  const pend = N.lista('diary', c).filter((x) => x.kind === 'Pendência' && !x.done).length;
  const itens = [
    ['livro', 'Biblioteca', `#/c/${c}/biblioteca`, `${N.lista('lib').length} guardado(s)`],
    ['poder', 'Geradores', `#/c/${c}/geradores`, 'Improviso em segundos'],
    ['ritual', 'Ameaças e relógios', `#/c/${c}/relogios`, relogios ? `${relogios} andando` : 'Nenhum andando'],
    ['historia', 'Diário', `#/c/${c}/diario`, pend ? `${pend} pendência(s)` : 'Continuidade'],
    ['classe', 'Escudo do mestre', `#/c/${c}/escudo`, 'Regras e condições'],
    ['encounter', 'Calculadora', `#/c/${c}/calculadora`, 'Dificuldade do encontro'],
  ];
  return html`<h2>Ferramentas do mestre</h2><nav class="contas" aria-label="Ferramentas do mestre">
    ${itens.map(([ic, l, h, s]) => html`<a href=${h} onClick=${(e) => { e.preventDefault(); N.vai(h); }}><${Ic} n=${ic}/><span>${l}<small style="display:block">${s}</small></span></a>`)}
  </nav>`;
}
export { nomeArq };
