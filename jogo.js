// História (capítulos, sessões, cenas), modo sessão e combate
import { html, useState, useEffect } from './preact.js';
import * as N from './core.js';
import { sistema, temValor } from './systems.js';
import { Ic, icDe, TIPOS, tipoDe, Bt, BtIc, Ir, Chip, Vazio, Topo, Abas, Campo, Escolha, menu, pergunta, pedeTexto, Ordena, reordena, entrega, nomeArq, useTelaAcesa, Estrela, Mini } from './ui.js';
import { espia, escolhe, novaFicha, abreBusca, Pistas, nomeStatus, STATUS, confirmaExclui, abreLigar } from './fichas.js';
import { apresentar, Miniatura } from './mapa.js';
import { pdfResumo } from './arquivos.js';
import { ResumoMesa, RelogioLinha, registraDiario, abreCondicao } from './mesa.js';

const cenasDe = (c, s) => N.lista('scene', c).filter((x) => x.session === s).sort(N.porOrdem);
const sessoesDe = (c, k) => N.lista('session', c).filter((x) => x.chapter === k).sort(N.porOrdem);
export const Losango = ({ s }) => html`<i class=${'los ' + s} role="img" aria-label=${nomeStatus(s)}></i>`;

/* ───────── História ───────── */
export function Historia({ c }) {
  const camp = N.pega(c), caps = N.lista('chapter', c).sort(N.porOrdem), soltas = cenasDe(c, ''), sessSoltas = sessoesDe(c, '');
  const vazia = !caps.length && !soltas.length && !sessSoltas.length;
  const novoCap = async () => { const t = await pedeTexto({ titulo: 'Novo capítulo', rotulo: 'Título' }); if (t) N.cria('chapter', { c, title: t, order: caps.length }); };
  return html`<${Topo} titulo="História" sub=${camp.name} volta=${`#/c/${c}`}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c)}>Buscar<//><//>
    <main><div class="linha"><${Bt} ic="mais" k="forte" onClick=${novoCap}>Novo capítulo<//><${Bt} onClick=${() => novaSessao(c, '')}>Sessão<//><${Bt} onClick=${() => novaCena(c, '')}>Cena avulsa<//></div>
      ${vazia ? html`<${Vazio}>A história se organiza em capítulos, sessões e cenas. Comece por um capítulo, ou crie uma cena avulsa e encaixe depois.<//>` : html`<div class="legenda">${STATUS.map(([k, l]) => html`<span><${Losango} s=${k}/>${l}</span>`)}</div>`}
      ${caps.length > 1 && html`<${Ordena} itens=${caps} rotulo=${(r) => r.title} move=${(a, b) => reordena(caps, a, b)} linha=${(k) => html`<a href=${`#cap-${k.id}`} onClick=${(e) => { e.preventDefault(); document.getElementById('cap-' + k.id).scrollIntoView({ block: 'start' }); }}><strong>${k.title}</strong></a>`}/>`}
      ${caps.map((k) => html`<section class="cap" id=${'cap-' + k.id} key=${k.id} style="scroll-margin-top:4rem"><div class="entre"><h2>${k.title}</h2><${BtIc} n="pontos" rot=${`Ações de ${k.title}`} onClick=${() => menuCap(k)}/></div>
        ${k.notes && html`<p class="txt sub">${k.notes}</p>`}
        <${Sessoes} c=${c} l=${sessoesDe(c, k.id)}/>
        <${Bt} ic="mais" k="liso" onClick=${() => novaSessao(c, k.id)}>Nova sessão neste capítulo<//></section>`)}
      ${sessSoltas.length > 0 && html`<section class="cap"><div class="entre"><h2>Sessões sem capítulo</h2></div><${Sessoes} c=${c} l=${sessSoltas}/></section>`}
      ${soltas.length > 0 && html`<section class="cap"><div class="entre"><h2>Cenas avulsas</h2></div><div class="ses"><${ListaCenas} l=${soltas}/></div></section>`}
    </main><${Abas} c=${c} atual="historia"/>`;
}
const Sessoes = ({ c, l }) => l.map((s) => html`<div class="ses" key=${s.id}><div class="ses-t"><div><strong>${s.title}</strong><small style="display:block">${[s.date && N.fmtData(s.date), s.done && 'encerrada'].filter(Boolean).join(', ') || 'Sem data'}</small></div>
    <${BtIc} n="pontos" rot=${`Ações de ${s.title}`} onClick=${() => menuSessao(s)}/></div>
    <${ListaCenas} l=${cenasDe(c, s.id)}/><${Bt} ic="mais" k="liso" onClick=${() => novaCena(c, s.id)}>Nova cena<//></div>`);
const ListaCenas = ({ l }) => html`<${Ordena} itens=${l} rotulo=${(r) => r.title} move=${(a, b) => reordena(l, a, b)} linha=${(r) => html`<${Ir} h=${N.rotaDe(r)}><${Losango} s=${r.status}/><span class="cresce">${r.title}${r.kind && html`<small style="display:block">${r.kind}</small>`}</span><//>`}/>`;
const novaCena = (c, s) => novaFicha(c, 'scene', { session: s, order: cenasDe(c, s).length });
async function novaSessao(c, k) { const t = await pedeTexto({ titulo: 'Nova sessão', rotulo: 'Título', valor: `Sessão ${N.lista('session', c).length + 1}` }); if (t) return N.cria('session', { c, title: t, chapter: k, order: sessoesDe(c, k).length }); return null; }
const menuCap = (k) => menu(k.title, [['lapis', 'Editar', () => N.abre(() => { const r = N.pega(k.id); return r && html`<${Campo} rotulo="Título" v=${r.title} set=${(v) => N.muda(k.id, { title: v })}/><${Campo} longo rotulo="Notas do capítulo" v=${r.notes} set=${(v) => N.muda(k.id, { notes: v })}/>`; }, { titulo: 'Capítulo' })],
  ['lixo', 'Excluir capítulo', async () => { if (await pergunta({ titulo: `Excluir “${k.title}”?`, texto: 'As sessões e cenas continuam, sem capítulo.', ok: 'Excluir', perigo: true })) N.exclui(k.id); }, true]]);
const menuSessao = (s) => menu(s.title, [['sessao', 'Conduzir esta sessão', () => comecaSessao(s)], ['lapis', 'Data, resumo e pendências', () => editaSessao(s.id)], ['baixa', 'Resumo em PDF', () => opcoesPdf(s.c, s.id)],
  ['lixo', 'Excluir sessão', async () => { if (await pergunta({ titulo: `Excluir “${s.title}”?`, texto: 'As cenas continuam, como cenas avulsas. O resumo e as anotações da sessão serão apagados.', ok: 'Excluir', perigo: true })) N.exclui(s.id); }, true]]);
export function editaSessao(id) {
  N.abre(() => {
    const s = N.pega(id); if (!s) return null; const set = (k) => (v) => N.muda(id, { [k]: v });
    return html`<${Campo} rotulo="Título" v=${s.title} set=${set('title')}/><${Campo} rotulo="Data" tipo="date" v=${s.date} set=${set('date')}/>
      <${Escolha} rotulo="Capítulo" v=${s.chapter} set=${(v) => N.muda(id, { chapter: v, order: sessoesDe(s.c, v).length })} vazio="Sem capítulo" ops=${N.lista('chapter', s.c).sort(N.porOrdem).map((k) => [k.id, k.title])}/>
      <${Campo} longo rotulo="O que aconteceu" v=${s.summary} set=${set('summary')}/><${Campo} longo rotulo="Pendências para a próxima" v=${s.pending} set=${set('pending')}/>
      ${s.log.length > 0 && html`<h3>Anotações feitas durante o jogo</h3><${Log} s=${s}/>`}`;
  }, { titulo: 'Sessão' });
}
const Log = ({ s }) => html`<div class="log">${s.log.map((l) => html`<div class="entre" key=${l.id}><p class="cresce">${l.t}</p><${BtIc} n="x" rot="Apagar anotação" onClick=${() => N.muda(s.id, (a) => ({ log: a.log.filter((x) => x.id !== l.id) }))}/></div>`)}</div>`;
export function opcoesPdf(c, s) {
  N.abre(function O() {
    const [seg, set] = useState(true);
    return html`<p>${s ? 'Reúne resumo, pendências, anotações e cenas da sessão.' : 'Reúne a história, as sessões e as fichas da campanha.'}</p>
      <label class="liga" style="margin-top:.6rem"><input type="checkbox" checked=${seg} onChange=${(e) => set(e.target.checked)}/><span>Incluir segredos do mestre</span></label>
      <div class="linha fim"><${Bt} k="forte" onClick=${() => entrega(pdfResumo(c, s, seg), `${nomeArq((s ? N.pega(s).title + ' ' : '') + N.pega(c).name)}.pdf`)}>Gerar PDF<//></div>`;
  }, { titulo: s ? 'Resumo da sessão' : 'Resumo da campanha' });
}

/* ───────── Modo sessão ───────── */
export function comecaSessao(s) {
  const l = cenasDe(s.c, s.id), prox = l.find((x) => x.status !== 'jogada' && x.status !== 'pulada') || l[0];
  N.muda(s.c, { live: { s: s.id, sc: prox ? prox.id : '' } });
  if (!s.date) N.muda(s.id, { date: N.hoje() });
  N.vai(`#/c/${s.c}/sessao`);
}
export function Sessao({ c }) {
  const camp = N.pega(c), s = camp.live && N.pega(camp.live.s);
  return s ? html`<${Conduz} camp=${camp} s=${s}/>` : html`<${EscolheSessao} c=${c} camp=${camp}/>`;
}
function EscolheSessao({ c, camp }) {
  const l = N.lista('session', c).sort((a, b) => a.done - b.done || a.order - b.order);
  return html`<${Topo} titulo="Sessão" sub=${camp.name} volta=${`#/c/${c}`}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c)}>Buscar<//><//><main><h1>Qual sessão vamos jogar?</h1><p class="sub">O modo sessão mostra só a cena atual e o que está ligado a ela.</p>
    <div style="margin:1rem 0">${l.map((s) => html`<button type="button" class="rel" onClick=${() => comecaSessao(s)}><${Ic} n="sessao"/><span class="cresce">${s.title}<small>${N.plural(cenasDe(c, s.id).length, 'cena', 'cenas')}${s.done ? ', encerrada' : ''}</small></span></button>`)}</div>
    <${Bt} ic="mais" k=${l.length ? '' : 'forte'} onClick=${async () => { const s = await novaSessao(c, ''); if (s) comecaSessao(s); }}>Nova sessão<//></main><${Abas} c=${c} atual="sessao"/>`;
}
function Conduz({ camp, s }) {
  const c = camp.id, cenas = cenasDe(c, s.id), sc = N.pega(camp.live.sc), i = cenas.findIndex((x) => x.id === camp.live.sc);
  const prox = cenas.slice(i + 1).find((x) => x.status !== 'pulada');
  const [nota, setNota] = useState(''), [verLog, setVerLog] = useState(false);
  useTelaAcesa();
  const vaiCena = (id) => { N.muda(c, { live: { ...camp.live, sc: id } }); scrollTo(0, 0); };
  const anota = (e) => { e.preventDefault(); if (!nota.trim()) return; N.muda(s.id, (a) => ({ log: [...a.log, { id: N.uid(), t: nota.trim(), sc: sc ? sc.id : '' }] })); setNota(''); N.avisar('Anotado.'); };
  const escolheCena = () => N.abre(() => {
    const av = N.lista('scene', c).filter((x) => x.session !== s.id).sort(N.porTitulo);
    const L = (x) => html`<button type="button" class="rel" onClick=${() => N.fecha(() => vaiCena(x.id))}><${Losango} s=${x.status}/><span class="cresce">${x.title}</span>${sc && x.id === sc.id && html`<${Ic} n="certo"/>`}</button>`;
    return html`${cenas.map(L)}${av.length > 0 && html`<p class="grupo">Outras cenas</p>${av.map(L)}`}${!cenas.length && !av.length && html`<${Vazio}>Nenhuma cena cadastrada.<//>`}`;
  }, { titulo: 'Ir para a cena' });
  const encerra = () => N.abre(function F() {
    const a = N.pega(s.id), [r, setR] = useState([a.summary, a.log.map((x) => x.t).join('\n')].filter(Boolean).join('\n')), [p, setP] = useState(a.pending), [d, setD] = useState(camp.next && camp.next > N.hoje() ? camp.next : '');
    return html`<${Campo} longo rotulo="O que aconteceu" v=${r} set=${setR} dica="Veio das suas anotações. Ajuste se quiser."/><${Campo} longo rotulo="Pendências para a próxima" v=${p} set=${setP}/><${Campo} tipo="date" rotulo="Próxima sessão" v=${d} set=${setD}/>
      <div class="linha fim"><${Bt} onClick=${() => N.fecha()}>Continuar jogando<//><${Bt} k="forte" onClick=${() => {
      N.muda(s.id, { summary: r, pending: p, done: true, date: a.date || N.hoje(), log: [] });
      registraDiario(c, 'Sessão', `${a.title} encerrada`, [r, p && `Pendências: ${p}`].filter(Boolean).join('\n'));
      p.split('\n').map((x) => x.trim()).filter(Boolean).forEach((x) => registraDiario(c, 'Pendência', x));
      const relogios = N.lista('clock', c).filter((x) => x.done < x.seg);
      const proxSes = N.lista('session', c).filter((x) => !x.done && x.id !== s.id).sort(N.porOrdem)[0];
      const prep = [p && `Pendências: ${p}`, relogios.length && `Relógios andando: ${relogios.map((x) => `${x.title} (${x.done}/${x.seg})`).join('; ')}`].filter(Boolean).join('\n');
      if (proxSes && prep) N.muda(proxSes.id, { pending: [proxSes.pending, prep].filter(Boolean).join('\n') });
      N.muda(c, { live: null, next: d }); N.vai(`#/c/${c}`);
      N.avisar(proxSes ? `Sessão encerrada. Resumo no diário e preparação guardada em ${proxSes.title}.` : 'Sessão encerrada. O resumo ficou no diário e na sessão.');
    }}>Encerrar sessão<//></div>`;
  }, { titulo: 'Encerrar sessão' });
  const regras = N.lista('rule', c).filter((r) => r.fav).sort(N.porTitulo);
  return html`<${Topo} titulo=${s.title} sub=${camp.name} volta=${`#/c/${c}`}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c, true)}>Buscar<//><${Bt} ic="classe" k="liso" onClick=${() => N.vai(`#/c/${c}/escudo`)}>Escudo<//><${Bt} k="liso" onClick=${encerra}>Encerrar<//><//>
    <main class="jogo">${sc ? html`<${CenaJogo} r=${sc} c=${c} trocar=${escolheCena}/>` : html`<div><h1>Sem cena aberta</h1><p class="sub">Dá para jogar só com anotações, ou abrir uma cena.</p><div class="linha" style="margin-top:.8rem"><${Bt} onClick=${escolheCena}>Escolher cena<//><${Bt} ic="mais" onClick=${async () => { const t = await pedeTexto({ titulo: 'Nova cena', rotulo: 'Título' }); if (t) vaiCena(N.cria('scene', { c, title: t, session: s.id, order: cenas.length, status: 'preparada' }).id); }}>Improvisar cena<//></div></div>`}
      <div class="linha"><${Bt} ic="poder" onClick=${() => N.vai(`#/c/${c}/geradores`)}>Geradores<//><${Bt} ic="ritual" onClick=${() => N.vai(`#/c/${c}/relogios`)}>Relógios<//><${Bt} ic="historia" onClick=${() => N.vai(`#/c/${c}/diario`)}>Diário<//></div>
      ${N.lista('clock', c).some((x) => x.done < x.seg) && html`<div><h3>Ameaças andando</h3>${N.lista('clock', c).filter((x) => x.done < x.seg).slice(0, 3).map((x) => html`<${RelogioLinha} r=${x}/>`)} </div>`}
      <${ResumoMesa} camp=${camp} compacto/>
      ${regras.length > 0 && html`<div><h3>Regras favoritas</h3><div class="chips" style="margin-top:.4rem">${regras.map((r) => html`<${Chip} onClick=${() => espia(r)}><${Mini} r=${r}/>${r.title}<//>`)}</div></div>`}
      ${s.log.length > 0 && html`<div><button type="button" class="rel" aria-expanded=${verLog} onClick=${() => setVerLog(!verLog)}><span class="cresce">${N.plural(s.log.length, 'anotação', 'anotações')} nesta sessão</span><${Ic} n=${verLog ? 'cima' : 'baixo'}/></button>${verLog && html`<${Log} s=${s}/>`}</div>`}
    </main>
    <div class="nota">${prox && html`<div class="prox"><${Bt} onClick=${() => { if (sc && sc.session === s.id) N.muda(sc.id, { status: 'jogada' }); vaiCena(prox.id); }}><span>Próxima cena: ${prox.title}</span><${Ic} n="dir"/><//></div>`}
      <form onSubmit=${anota}><input aria-label="Anotação rápida" placeholder="Anotar o que aconteceu" value=${nota} onInput=${(e) => setNota(e.target.value)} enterkeyhint="send"/><button class="bt forte" aria-label="Guardar anotação"><${Ic} n="envia"/></button></form></div>`;
}
function CenaJogo({ r, c, trocar }) {
  const rel = N.relacoes(r.id), locais = rel.filter((x) => x.r.t === 'place').map((x) => x.r);
  const mapas = [...new Map([...rel.filter((x) => x.r.t === 'map').map((x) => x.r), ...locais.flatMap((l) => N.ligadosDo(l.id, 'map'))].map((m) => [m.id, m])).values()];
  const enc = rel.filter((x) => x.r.t === 'encounter').map((x) => x.r), fichas = rel.filter((x) => ['npc', 'place', 'item', 'rule', 'scene'].includes(x.r.t)).map((x) => x.r);
  const ordem = ['npc', 'criatura', 'place', 'item', 'ritual', 'poder', 'classe', 'rule', 'scene'];
  return html`
    <div><button type="button" onClick=${trocar} style="text-align:left;display:flex;gap:.5rem;align-items:center;width:100%"><h1 class="cresce">${r.title}</h1><${Ic} n="baixo"/></button><p class="sub">${[r.kind, nomeStatus(r.status).toLowerCase()].filter(Boolean).join(', ')}</p></div>
    ${enc.map((e) => html`<${Bt} k="forte cheio" ic="encounter" onClick=${() => N.vai(`#/c/${c}/combate/${e.id}`)}>${e.combat ? 'Continuar' : 'Iniciar'}: ${e.title}<//>`)}
    ${r.readAloud && html`<div class="ler"><h3>Ler em voz alta</h3><p class="txt">${r.readAloud}</p></div>`}
    ${r.objective && html`<div><h3>Objetivo</h3><p class="txt">${r.objective}</p></div>`}
    ${r.counters.length > 0 && html`<div><h3>Contadores</h3>${r.counters.map((k) => { const m = (d) => N.muda(r.id, (a) => ({ counters: a.counters.map((x) => (x.id === k.id ? { ...x, n: Math.max(0, x.max ? Math.min(x.max, x.n + d) : x.n + d) } : x)) }));
    return html`<div class=${'cont' + (k.max && k.n >= k.max ? ' cheio' : '')} key=${k.id}><span class="cresce">${k.l || 'Contador'}</span><${Bt} rot=${`Diminuir ${k.l}`} onClick=${() => m(-1)}>−<//><b>${k.n}${k.max ? `/${k.max}` : ''}</b><${Bt} rot=${`Aumentar ${k.l}`} onClick=${() => m(1)}>+<//></div>`; })}</div>`}
    ${r.clues.some((x) => x.t) && html`<div><h3>Pistas</h3><${Pistas} r=${r}/></div>`}
    ${fichas.length > 0 && html`<div><h3>Nesta cena — toque para olhar sem sair da sessão</h3><div class="chips" style="margin-top:.4rem">${fichas.sort((a, b) => ordem.indexOf(icDe(a)) - ordem.indexOf(icDe(b))).map((x) => html`<${Chip} onClick=${() => espia(x)}><${Mini} r=${x}/>${x.title}<//>`)}</div></div>`}
    ${r.secrets && html`<div class="secreto-b"><details open><summary><${Ic} n="olhoN" t="18"/>Segredos do mestre</summary><p class="txt">${r.secrets}</p></details></div>`}
    ${r.description && html`<div><h3>Descrição</h3><p class="txt">${r.description}</p></div>`}
    ${r.outcomes && html`<div><h3>Desfechos possíveis</h3><p class="txt">${r.outcomes}</p></div>`}
    ${r.notes && html`<div><h3>Notas</h3><p class="txt">${r.notes}</p></div>`}
    ${mapas.map((m) => html`<div class="entre" key=${m.id}><span style="width:4.2rem;flex:none"><${Miniatura} m=${m}/></span><strong class="cresce">${m.title}</strong><${Bt} onClick=${() => N.vai(N.rotaDe(m))}>Abrir<//><${Bt} ic="tela" onClick=${() => apresentar(m.id)}>Mostrar<//></div>`)}
    <div class="linha"><${Bt} ic="lapis" onClick=${() => N.vai(`#/c/${c}/f/${r.id}/editar`)}>Editar cena<//><${Bt} ic="elo" onClick=${() => abreLigar(r)}>Ligar<//></div>`;
}

/* ───────── Combate ───────── */
const fila = (l) => l.map((p, i) => [p, i]).sort((a, b) => (Number(b[0].init) || 0) - (Number(a[0].init) || 0) || a[1] - b[1]).map((x) => x[0]);
function monta(e, camp, sis) {
  const l = [];
  for (const p of e.parts) {
    const n = N.pega(p.npc), nome = (n || p).title || p.name;
    for (let i = 1; i <= p.q; i++) l.push(lutador(n, p.q > 1 ? `${nome} ${i}` : nome, sis));
  }
  for (const j of camp.players) if ((j.ch || j.name) && !j.absent) l.push({ id: N.uid(), name: j.ch || j.name, lado: 'jogador', init: '', res: structuredClone(j.res || {}), conds: String(j.conds || '').split(',').map((x) => x.trim()).filter(Boolean) });
  return { on: false, round: 1, cur: '', list: l };
}
const lutador = (n, name, sis) => ({ id: N.uid(), npc: n ? n.id : '', name, lado: 'mestre', init: '', conds: [], res: Object.fromEntries(sis.res.map((r) => [r.k, n && Number(n.stats[r.k])]).filter(([k, v], i) => v || i === 0).map(([k, v]) => [k, [v || 1, v || 1]])) });
/** Cura ou dano nunca passa do máximo nem de zero. Quem chega a zero sai da ordem de turnos. */
export function aplica(p, k, d, vital) { const [a, m] = p.res[k], n = Math.max(0, Math.min(m, a + d)); return { ...p, res: { ...p.res, [k]: [n, m] }, ...(k === vital ? { fora: n === 0 } : {}) }; }
export function avanca(cb, sentido) {
  const l = fila(cb.list), n = l.length; if (!n || l.every((p) => p.fora)) return cb;
  let i = Math.max(0, l.findIndex((p) => p.id === cb.cur)), r = cb.round;
  do { i += sentido; if (i >= n) { i = 0; r++; } if (i < 0) { if (r <= 1) return cb; i = n - 1; r--; } } while (l[i].fora);
  return { ...cb, cur: l[i].id, round: r };
}
export function Combate({ c, id }) {
  const e = N.pega(id), camp = N.pega(c), sis = sistema(camp.system);
  const volta = camp && camp.live ? `#/c/${c}/sessao` : `#/c/${c}/f/${id}`;
  useTelaAcesa();
  useEffect(() => { const a = N.pega(id); if (a && a.t === 'encounter' && a.c === c && !a.combat && camp) N.muda(id, { combat: monta(a, camp, sis) }); }, [id]);
  if (!e || e.t !== 'encounter' || e.c !== c) return html`<${Topo} titulo="Combate" volta=${`#/c/${c}`}/><main><${Vazio}>Este encontro não existe mais.<//></main>`;
  const cb = e.combat, vital = sis.res[0].k;
  const m = (f) => N.muda(id, (a) => ({ combat: f(a.combat) }));
  const mp = (pid, f) => m((k) => ({ ...k, list: k.list.map((p) => (p.id === pid ? f(p) : p)) }));
  const topo = html`<${Topo} titulo=${cb && cb.on ? `Rodada ${cb.round}` : 'Combate'} sub=${e.title} volta=${volta}><${Bt} ic="busca" k="liso" onClick=${() => abreBusca(c, true)}>Buscar<//><${Bt} ic="classe" k="liso" onClick=${() => N.vai(`#/c/${c}/escudo`)}>Escudo<//>${cb && html`<${BtIc} n="pontos" rot="Mais ações" onClick=${() => menu(e.title, [['mais', 'Adicionar participante', () => adiciona()], cb.on && ['ajustes', 'Corrigir iniciativas', () => m((k) => ({ ...k, on: false }))], ['lixo', 'Descartar combate', async () => { if (await pergunta({ titulo: 'Descartar o combate?', texto: 'Iniciativas, PV e condições deste combate serão apagados, sem registrar resultado.', ok: 'Descartar', perigo: true })) N.muda(id, { combat: null }); }, true]])}/>`}<//>`;
  const adiciona = () => N.abre(function A() {
    const [nome, setNome] = useState(''), [ini, setIni] = useState(''), [pv, setPv] = useState(''), npcs = N.lista('npc', c).sort((a, b) => b.fav - a.fav || N.porTitulo(a, b)).slice(0, 12);
    const poe = (p) => N.fecha(() => m((k) => { const usados = new Set(k.list.map((x) => x.name)); let nm = p.name, i = 2; while (usados.has(nm)) nm = `${p.name} ${i++}`; return { ...k, list: [...k.list, { ...p, name: nm, init: ini }] }; }));
    return html`<${Campo} num rotulo="Iniciativa" v=${ini} set=${setIni}/>${npcs.length > 0 && html`<div class="rot">Da campanha</div><div class="chips" style="margin-bottom:1rem">${npcs.map((n) => html`<${Chip} onClick=${() => poe(lutador(n, n.title, sis))}><${Mini} r=${n}/>${n.title}<//>`)}</div>`}
      <div style="margin-bottom:1.1rem"><${Bt} ic="livro" onClick=${() => escolhe({ c, titulo: 'Quem entra no combate?', tipos: ['npc'], fechaAoTocar: true, toca: (x) => poe(lutador(x, x.title, sis)) })}>Escolher na lista ou no livro<//></div>
      <${Campo} rotulo="Ou improvisar: nome" v=${nome} set=${setNome}/><${Campo} num rotulo=${sis.res[0].l} v=${pv} set=${setPv}/>
      <div class="linha fim"><${Bt} disabled=${!nome.trim()} k="forte" onClick=${() => poe({ ...lutador(null, nome.trim(), sis), res: { [vital]: [Number(pv) || 1, Number(pv) || 1] } })}>Adicionar<//></div>`;
  }, { titulo: 'Adicionar participante' });
  if (!cb) return html`${topo}<main class="solta"><h1>${e.title}</h1>${e.objective && html`<p class="txt" style="margin-top:.7rem">${e.objective}</p>`}
    <p style="margin:.9rem 0">${e.parts.length ? e.parts.map((p) => `${p.q}× ${(N.pega(p.npc) || p).title || p.name}`).join(', ') : 'Nenhuma criatura neste encontro ainda. Dá para adicionar durante o combate.'}</p>
    <p class="sub">Preparando o combate…</p></main>`;
  if (!cb.on) return html`${topo}<main class="jogo"><div><h1>Iniciativa</h1><p class="sub">Cada um rola o dado físico. Digite os resultados.</p></div>
    <div>${cb.list.map((p) => html`<label class="inis" key=${p.id}>${N.pega(p.npc) && html`<${Mini} r=${N.pega(p.npc)}/>`}<span class="cresce">${p.name}${p.lado === 'jogador' && html`<small style="display:block">Jogador</small>`}</span><input type="number" inputmode="numeric" aria-label=${`Iniciativa de ${p.name}`} value=${p.init} onInput=${(x) => mp(p.id, (k) => ({ ...k, init: x.target.value }))}/><${BtIc} n="x" rot=${`Tirar ${p.name}`} onClick=${(x) => { x.preventDefault(); m((k) => ({ ...k, list: k.list.filter((y) => y.id !== p.id) })); }}/></label>`)}</div>
    <${Bt} ic="mais" onClick=${adiciona}>Adicionar participante<//></main>
    <div class="rodape"><${Bt} k="forte" disabled=${!cb.list.length} onClick=${() => m((k) => { const l = fila(k.list); return { ...k, on: true, cur: l.some((p) => p.id === k.cur) ? k.cur : (l.find((p) => !p.fora) || l[0]).id }; })}>Ordenar e começar<//></div>`;
  const l = fila(cb.list), vivo = l.filter((p) => p.lado === 'mestre' && !p.fora).length;
  const encerra = () => N.abre(function F() {
    const fora = cb.list.filter((p) => p.lado === 'mestre' && p.fora).map((p) => p.name), rest = cb.list.filter((p) => p.lado === 'mestre' && !p.fora).map((p) => `${p.name} (${p.res[vital] ? `${p.res[vital][0]}/${p.res[vital][1]} ${sis.res[0].l}` : 'sem dano'})`);
    const [t, setT] = useState(`${e.title}: ${N.plural(cb.round, 'rodada', 'rodadas')}.${fora.length ? ` Derrotados: ${fora.join(', ')}.` : ''}${rest.length ? ` De pé: ${rest.join(', ')}.` : ''}`);
    const ses = N.lista('session', c).sort(N.porOrdem), [s, setS] = useState(camp.live ? camp.live.s : (ses.filter((x) => !x.done)[0] || {}).id || '');
    return html`<${Campo} longo rotulo="Resultado" v=${t} set=${setT}/>${ses.length > 0 && html`<${Escolha} rotulo="Guardar também na sessão" v=${s} set=${setS} vazio="Nenhuma, só no encontro" ops=${ses.map((x) => [x.id, x.title])}/>`}
      <div class="linha fim"><${Bt} onClick=${() => N.fecha()}>Voltar ao combate<//><${Bt} k="forte" onClick=${() => {
      N.muda(id, (a) => ({ combat: null, results: [...a.results, { d: N.hoje(), t }] }));
      const S = N.pega(s); if (S) N.muda(s, S.done ? { summary: [S.summary, t].filter(Boolean).join('\n') } : { log: [...S.log, { id: N.uid(), t, sc: '' }] });
      registraDiario(c, 'Combate', e.title, t, id);
      const jogs = cb.list.filter((p) => p.lado === 'jogador');
      if (jogs.length) N.muda(c, (a) => ({ players: a.players.map((j) => { const p = jogs.find((x) => x.name === (j.ch || j.name)); return p ? { ...j, res: { ...(j.res || {}), ...p.res }, conds: p.conds.join(', ') } : j; }) }));
      N.vai(volta); N.avisar(S ? 'Resultado guardado na sessão.' : 'Resultado guardado no encontro.');
    }}>Encerrar combate<//></div>`;
  }, { titulo: 'Encerrar combate' });
  return html`${topo}<main class="jogo" style="padding-bottom:7rem">
    ${vivo === 0 && cb.list.some((p) => p.lado === 'mestre') && html`<div class="aviso"><p>Todos os inimigos caíram.</p><${Bt} k="forte" onClick=${encerra}>Encerrar combate<//></div>`}
    <div>${l.map((p) => html`<${Lutador} key=${p.id} p=${p} vez=${p.id === cb.cur} sis=${sis} mp=${(f) => mp(p.id, f)} tira=${() => m((k) => { const a = k.cur === p.id && k.list.length > 1 ? avanca(k, 1) : k; return { ...a, list: a.list.filter((x) => x.id !== p.id) }; })}/>`)}</div>
    <${Bt} onClick=${encerra}>Encerrar combate<//></main>
    <div class="rodape">${camp.live && html`<${Bt} ic="scene" onClick=${() => N.vai(volta)}>Cena<//>`}<${Bt} ic="volta" rot="Turno anterior" onClick=${() => m((k) => avanca(k, -1))}/><${Bt} k="forte" onClick=${() => { m((k) => avanca(k, 1)); setTimeout(() => { const v = document.querySelector('.turno.vez'); if (v) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }}>Próximo turno<//></div>`;
}
function Lutador({ p, vez, sis, mp, tira }) {
  const vital = sis.res[0].k, pv = p.res[vital], n = N.pega(p.npc);
  const valor = (k, l) => N.abre(function V() {
    const [v, set] = useState(''), q = Math.abs(Number(v)) || 0, faz = (d) => N.fecha(() => mp((x) => aplica(x, k, d, vital)));
    return html`<${Campo} num rotulo=${`${l} de ${p.name}: ${p.res[k][0]} de ${p.res[k][1]}`} v=${v} set=${set} data-foco ph="Quanto?"/><div class="linha fim"><${Bt} disabled=${!q} onClick=${() => faz(q)}>${k === vital ? 'Curar' : 'Recuperar'}<//><${Bt} k="forte" disabled=${!q} onClick=${() => faz(-q)}>${k === vital ? 'Causar dano' : 'Gastar'}<//></div>`;
  }, { titulo: p.name });
  const conds = () => N.abre(function C() {
    const [outra, set] = useState(''); let at = p;
    for (const e of N.todos()) if (e.combat) { const x = e.combat.list.find((y) => y.id === p.id); if (x) at = x; }
    const vira = (t) => mp((x) => ({ ...x, conds: x.conds.includes(t) ? x.conds.filter((y) => y !== t) : [...x.conds, t] }));
    return html`<form class="linha" style="margin-bottom:1rem" onSubmit=${(e) => { e.preventDefault(); if (outra.trim()) { vira(outra.trim()); set(''); } }}><input class="cresce" aria-label="Outra condição" placeholder="Outra condição" value=${outra} onInput=${(e) => set(e.target.value)}/><button class="bt" disabled=${!outra.trim()}>Incluir</button></form>
      <div class="chips">${[...new Set([...at.conds, ...sis.conds])].map((t) => html`<${Chip} on=${at.conds.includes(t)} onClick=${() => vira(t)}>${t}<//>`)}</div>`;
  }, { titulo: `Condições de ${p.name}` });
  const def = n && n.stats.defesa, metade = pv && pv[0] > 0 && pv[0] <= pv[1] / 2;
  const mais = () => menu(p.name, [n && ['npc', 'Ver ficha', () => espia(n)], ['certo', 'Condições', conds], ['olhoN', p.fora ? 'Voltar à ordem de turnos' : 'Tirar da ordem (caído, fugiu)', () => mp((x) => ({ ...x, fora: !x.fora }))], ['lixo', 'Remover do combate', tira, true]]);
  return html`<div class=${'turno' + (vez ? ' vez' : '') + (p.fora ? ' fora' : '')} aria-current=${vez ? 'true' : null}><div class="linha" style="flex-wrap:nowrap"><span class="ini" aria-label="Iniciativa">${p.init === '' ? '–' : p.init}</span>
    ${n ? html`<button type="button" class="mini-bt" aria-label=${`Ver ficha de ${p.name}`} onClick=${() => espia(n)}><${Mini} r=${n}/></button>` : html`<span class="semimg"><${Ic} n="npc"/></span>`}
    <button type="button" class="nm" onClick=${() => (n ? espia(n) : mais())}>${p.name}<small>${[p.lado === 'jogador' && 'Jogador', temValor(def) && `${(sis.npc.find((f) => f.k === 'defesa') || {}).l} ${def}`, p.fora && 'fora de combate', !p.fora && metade && (sis.metade || 'metade ou menos')].filter(Boolean).join(', ')}</small></button>
    ${n && html`<${Bt} k="liso" ic="fichas" onClick=${() => espia(n)}>Ficha<//>`}<${BtIc} n="pontos" rot=${`Ações de ${p.name}`} onClick=${mais}/></div>
    ${pv && html`<div class=${'barra' + (pv[0] <= pv[1] / 4 ? ' fim' : metade ? ' metade' : '')}><i style=${`width:${(100 * pv[0]) / pv[1]}%`}></i></div>
      <div class="dano">${[-5, -1].map((d) => html`<${Bt} k="menos" rot=${`Dano ${-d} em ${p.name}`} onClick=${() => mp((x) => aplica(x, vital, d, vital))}>−${-d}<//>`)}<${Bt} rot=${`${sis.res[0].l} de ${p.name}: ${pv[0]} de ${pv[1]}. Digitar dano ou cura`} onClick=${() => valor(vital, sis.res[0].l)}><span>${pv[0]}<small>/${pv[1]}</small></span><//>${[1, 5].map((d) => html`<${Bt} k="mais" rot=${`Cura ${d} em ${p.name}`} onClick=${() => mp((x) => aplica(x, vital, d, vital))}>+${d}<//>`)}</div>`}
    ${sis.res.slice(1).filter((r) => p.res[r.k]).map((r) => html`<div class="recurso"><span>${r.l}</span><${Bt} onClick=${() => valor(r.k, r.l)}>${p.res[r.k][0]}/${p.res[r.k][1]}<//></div>`)}
    <div class="chips" style="margin-top:.5rem">${p.conds.map((t) => html`<${Chip} on k="cd" onClick=${() => { const campId = (N.todos().find((e) => e.combat && e.combat.list.some((y) => y.id === p.id)) || {}).c; if (!campId || !abreCondicao(campId, t)) mp((x) => ({ ...x, conds: x.conds.filter((y) => y !== t) })); }}>${t}<${Ic} n="x" t="15"/><//>`)}<${Chip} onClick=${conds}><${Ic} n="mais" t="16"/>Condição<//></div>
    ${p.conds.length > 0 && html`<p class="sub" style="margin:.3rem 0 0">Toque numa condição para ler sua anotação (se houver); sem anotação, o toque remove.</p>`}</div>`;
}
