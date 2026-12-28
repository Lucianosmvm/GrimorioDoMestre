// Campanhas, painel, sistemas e ajustes
import { html, useState, useEffect } from './preact.js';
import * as N from './core.js';
import { sistemas, sistema, PRONTOS, temValor } from './systems.js';
import { Ic, icDe, TIPOS, Bt, BtIc, Ir, Chip, Vazio, Topo, Abas, Campo, Escolha, Liga, CampoImg, Foto, Mini, menu, pergunta, pedeTexto, escolheArquivo, entrega, nomeArq } from './ui.js';
import { abreBusca, espia, novaFicha } from './fichas.js';
import { opcoesPdf, Losango, comecaSessao } from './jogo.js';
import * as A from './arquivos.js';
import * as P from './livro-pdf.js';
import { exemplos } from './exemplo.js';
import { MODELOS, TONS, DURACOES, esqueleto, rotuloNivel } from './ferramentas.js';
import { AtalhosMesa, ResumoMesa, RelogioLinha } from './mesa.js';

const VERSAO_APP = 7; // igual ao número em sw.js
const ST = [['preparacao', 'Em preparação'], ['ativa', 'Ativa'], ['pausada', 'Pausada'], ['concluida', 'Concluída']];
const nomeSt = (s) => (ST.find((x) => x[0] === s) || ST[0])[1];

function diasSemBackup() {
  const ult = Number(N.pref.le('backup', 0)), mudou = Math.max(0, ...N.todos().map((r) => r.u || 0));
  if (!mudou || mudou <= ult) return 0;
  const desde = ult || Number(N.pref.le('inicio', Date.now()));
  return Math.floor((Date.now() - desde) / 864e5);
}
async function fazBackup() { const b = await A.exportaTudo(); N.pref.poe('backup', Date.now()); entrega(b, `grimorio-backup-${N.hoje()}.json`, 'Guarde este arquivo fora do celular: no Drive, no e-mail ou no computador.'); }

export function Campanhas() {
  const [q, setQ] = useState(''), [arq, setArq] = useState(false);
  const todas = N.lista('campaign').sort((a, b) => b.opened - a.opened), nArq = todas.filter((c) => c.archived).length;
  const l = todas.filter((c) => c.archived === arq && (!q.trim() || N.semAcento(c.name + ' ' + sistema(c.system).name + ' ' + c.desc).includes(N.semAcento(q.trim()))));
  const dias = diasSemBackup();
  const cont = !arq && !q.trim() ? todas.find((c) => !c.archived && (c.live || N.lista('session', c.id).some((x) => !x.done))) : null;
  const contSes = cont ? N.lista('session', cont.id).filter((x) => !x.done).sort(N.porOrdem) : [];
  const contCena = cont && cont.live ? N.pega(cont.live.sc) : cont ? N.lista('scene', cont.id).filter((x) => x.status === 'preparada' || x.status === 'rascunho').sort(N.porOrdem)[0] : null;
  const continua = () => { if (!cont) return; if (cont.live || contSes.length !== 1) N.vai(`#/c/${cont.id}/sessao`); else comecaSessao(contSes[0]); };
  return html`<${Topo} titulo="Grimório do Mestre"><${BtIc} n="ajustes" rot="Ajustes e backup" onClick=${() => N.vai('#/ajustes')}/><//>
    <main class="solta"><div class="marca"><img src="icon-192.png" alt=""/><h1>${arq ? 'Campanhas arquivadas' : 'Minhas campanhas'}</h1></div>
      ${N.estado.erroBanco && html`<div class="aviso ruim" role="alert"><p>${N.estado.erroBanco}</p></div>`}
      ${dias >= 7 && html`<div class="aviso"><p>Faz ${dias} dias que você não guarda um backup.</p><${Bt} onClick=${fazBackup}>Fazer backup<//></div>`}
      ${todas.length > 4 && html`<div class="buscabox"><${Ic} n="busca" t="21"/><input type="search" aria-label="Buscar campanha ou sistema" placeholder="Buscar campanha ou sistema" value=${q} onInput=${(e) => setQ(e.target.value)}/></div>`}
      ${cont && html`<section class="mesa-agora" aria-label="Continuar de onde parou"><div class="entre"><h2>Continuar de onde parei</h2><small>${cont.name}${contCena ? ` · ${contCena.title}` : ''}</small></div>
        <${Bt} k="forte cheio grande" ic="sessao" onClick=${continua}>${cont.live ? 'Continuar sessão' : contSes.length === 1 ? `Conduzir ${contSes[0].title}` : 'Conduzir sessão'}<//></section>`}
      ${l.map((c, i) => html`<article class=${'camp' + (i === 0 && !arq && !q ? ' ultima' : '')} key=${c.id}>${c.img && html`<${Foto} id=${c.img} k="capa"/>`}
        <${Ir} h=${`#/c/${c.id}`}><h2>${c.name}</h2><small>${sistema(c.system).name}, ${nomeSt(c.status).toLowerCase()}</small>${c.next && c.next >= N.hoje() && html`<p>Próxima sessão: ${N.fmtData(c.next)}</p>`}<//>
        <${BtIc} n="pontos" rot=${`Ações de ${c.name}`} onClick=${() => menuCampanha(c)}/></article>`)}
      ${!l.length && html`<${Vazio}>${q ? 'Nenhuma campanha com esse nome.' : arq ? 'Nenhuma campanha arquivada.' : 'Crie sua primeira campanha para começar.'}<//>`}
      <div class="linha" style="margin-top:1rem"><${Bt} ic="mais" k="forte" onClick=${() => N.vai('#/nova')}>Nova campanha<//>
        <${Bt} ic="livro" onClick=${() => N.vai('#/biblioteca')}>Biblioteca do mestre<//>
        <${Bt} ic="poder" onClick=${() => N.vai('#/geradores')}>Geradores<//>
        ${(nArq > 0 || arq) && html`<${Bt} onClick=${() => setArq(!arq)}>${arq ? 'Ver ativas' : `Arquivadas (${nArq})`}<//>`}</div>
    </main>`;
}
export const menuCampanha = (c) => menu(c.name, [
  ['lapis', 'Editar campanha', () => N.vai(`#/c/${c.id}/editar`)],
  ['copia', 'Duplicar', async () => { await A.duplicaCampanha(c.id); N.avisar('Campanha duplicada.'); }],
  ['baixa', 'Resumo em PDF', () => opcoesPdf(c.id)],
  ['envia', 'Exportar em JSON', async () => entrega(await A.exportaCampanha(c.id), `${nomeArq(c.name)}.json`, 'Leva a campanha inteira, com ligações, mapas e imagens.')],
  ['fichas', c.archived ? 'Tirar do arquivo' : 'Arquivar', () => { N.muda(c.id, { archived: !c.archived }); N.avisar(c.archived ? 'Campanha de volta à lista.' : 'Campanha arquivada.'); }],
  ['lixo', 'Excluir campanha', async () => {
    const n = N.todos().filter((r) => r.c === c.id && r.t !== 'link').length;
    if (await pergunta({ titulo: `Excluir “${c.name}”?`, texto: `${n === 1 ? 'A ficha' : `As ${n} fichas`} desta campanha também serão apagadas deste aparelho. Não dá para desfazer. Se tiver dúvida, exporte em JSON antes.`, ok: 'Excluir campanha', perigo: true })) { if (location.hash !== '#/') N.vai('#/'); N.exclui(c.id); N.avisar('Campanha excluída.'); }
  }, true]]);

export function NovaCampanha() {
  const [nome, setNome] = useState(''), [sis, setSis] = useState('ordem'), s = sistema(sis);
  const [modelo, setModelo] = useState('branco'), [tom, setTom] = useState(''), [duracao, setDuracao] = useState(''), [nivel, setNivel] = useState('');
  const cria = (e) => {
    e.preventDefault(); if (!nome.trim()) return;
    const rotNivel = nivel ? `${rotuloNivel(N.baseDoSistema(sis))}: ${nivel}` : '';
    const esq = esqueleto(modelo, { nome: nome.trim(), tom, duracao, nivel: rotNivel });
    const c = N.cria('campaign', { name: nome.trim(), system: sis, opened: Date.now(), model: modelo, tone: tom, duration: duracao, partyLevel: nivel, desc: esq.premissa, threat: esq.ameaca, secret: esq.segredo });
    if (modelo !== 'branco') montaEsqueleto(c.id, esq);
    N.avisar(modelo === 'branco' ? 'Campanha criada.' : 'Campanha criada com esqueleto editável: capítulos, cenas, locais e NPCs ligados.');
    N.vai(`#/c/${c.id}`, true);
  };
  return html`<${Topo} titulo="Nova campanha" volta="#/"/><main class="solta"><form onSubmit=${cria}><${Campo} rotulo="Nome da campanha" v=${nome} set=${setNome}/>
    <div class="rot">Sistema de jogo</div><div class="chips">${sistemas().map((x) => html`<${Chip} on=${x.id === sis} onClick=${() => setSis(x.id)}>${x.name}<//>`)}</div>
    <div style="margin:.8rem 0"><${Bt} ic="mais" k="liso" onClick=${async () => { const n = await pedeTexto({ titulo: 'Novo sistema', rotulo: 'Nome do sistema' }); if (n) N.vai(`#/sistema/${novoSistema(n).id}`); }}>Criar sistema personalizado<//></div>
    <p class="aviso"><strong>${s.name}.</strong> As fichas terão: ${[...s.npc.slice(0, 8), ...s.item.slice(0, 3)].map((f) => f.l.split(' (')[0]).join(', ')}${s.npc.length > 8 ? ' e outros campos' : ''}.</p>
    <h2>Assistente de criação</h2>
    <p class="sub" style="margin:0 0 .7rem">Escolha um modelo e o app monta um esqueleto editável: premissa, ameaça, segredo, capítulos, sessões, cenas com perguntas-guia, locais, NPCs, recompensa e relógio. Tudo pode ser editado ou apagado depois.</p>
    <div class="modelos" role="group" aria-label="Modelo de campanha">${MODELOS.map((m) => html`<button type="button" class=${'modelo' + (modelo === m.id ? ' on' : '')} aria-pressed=${modelo === m.id} onClick=${() => setModelo(m.id)}><strong>${m.nome}</strong><small>${m.desc}</small></button>`)}</div>
    <div class="grade" style="margin-top:.9rem">
      <${Escolha} rotulo="Tom" v=${tom} set=${setTom} vazio="Livre" ops=${TONS}/>
      <${Escolha} rotulo="Duração" v=${duracao} set=${setDuracao} vazio="Livre" ops=${DURACOES}/>
      <${Campo} rotulo=${rotuloNivel(N.baseDoSistema(sis))} v=${nivel} set=${setNivel} ph=${N.baseDoSistema(sis) === 'ordem' ? 'Ex.: 25' : 'Ex.: 3'}/>
    </div>
    <${LivrosDoSistema} id=${sis}/>
    <button class="bt forte cheio" disabled=${!nome.trim()}>${modelo === 'branco' ? 'Criar campanha' : 'Criar com esqueleto'}</button></form></main>`;
}
function montaEsqueleto(c, esq) {
  const locais = esq.locais.map((l) => N.cria('place', { c, title: l.title, description: l.description || '' }));
  const npcs = esq.npcs.map((n) => N.cria('npc', { c, title: n.title, kind: n.kind || 'npc', goals: n.goals || '', secrets: n.secrets || '' }));
  const itens = esq.itens.map((i) => N.cria('item', { c, title: i.title, key: !!i.key, description: i.description || '' }));
  const enc = npcs.find((n) => n.kind === 'criatura')
    ? N.cria('encounter', { c, title: `Confronto: ${npcs.find((n) => n.kind === 'criatura').title}`, objective: 'Vencer, fugir ou negociar — decida o custo.', rewards: itens[0] ? itens[0].title : '', parts: [{ id: N.uid(), npc: npcs.find((n) => n.kind === 'criatura').id, name: npcs.find((n) => n.kind === 'criatura').title, q: 1 }] })
    : null;
  esq.capitulos.forEach((cap, ci) => {
    const capitulo = N.cria('chapter', { c, title: cap.title, notes: cap.notes || '', order: ci });
    cap.sessoes.forEach((ses, si) => {
      const sessao = N.cria('session', { c, title: ses.title, chapter: capitulo.id, order: si });
      ses.cenas.forEach((cn, i) => {
        const cena = N.cria('scene', { c, title: cn.title, kind: cn.kind, session: sessao.id, order: i, status: 'rascunho', objective: cn.objective, outcomes: cn.outcomes, secrets: cn.secrets, notes: cn.notes, clues: (cn.clues || []).map((t) => ({ id: N.uid(), t, ok: false })) });
        if (locais[i % Math.max(1, locais.length)]) N.liga(cena.id, locais[i % locais.length].id);
        if (npcs[i % Math.max(1, npcs.length)]) N.liga(cena.id, npcs[i % npcs.length].id);
        if (i === ses.cenas.length - 1 && enc) N.liga(cena.id, enc.id);
        if (i === ses.cenas.length - 1 && itens[0]) N.liga(cena.id, itens[0].id);
      });
    });
  });
  (esq.relogios || []).forEach((r) => N.cria('clock', { c, title: r.title, kind: r.kind, seg: r.seg, consequence: r.consequence, ref: npcs[0] ? npcs[0].id : '' }));
}
function LivrosDoSistema({ id }) {
  const l = N.livrosDe(id);
  return l.length ? html`<p class="sub" style="margin:0 0 1rem">Livros prontos para usar: ${l.map((p) => `${p.name} (${p.records.length} fichas)`).join(', ')}.</p>`
    : html`<p class="sub" style="margin:0 0 1rem">Nenhum livro desse sistema neste aparelho. Dá para importar depois, em Ajustes.</p>`;
}
export function EditaCampanha({ c }) {
  const r = N.pega(c), set = (k) => (v) => N.muda(c, { [k]: v });
  const [sel, setSel] = useState(0);
  const mP = (f) => N.muda(c, (a) => ({ players: f(a.players) }));
  const trocaSis = async (novo) => {
    const s = sistema(novo), val = { npc: new Set(s.npc.map((f) => f.k)), item: new Set(s.item.map((f) => f.k)) };
    const perde = N.todos().filter((x) => x.c === c && val[x.t] && Object.entries(x.stats).some(([k, v]) => temValor(v) && !val[x.t].has(k)));
    if (perde.length && !await pergunta({ titulo: `Trocar para ${s.name}?`, texto: `${N.plural(perde.length, 'ficha tem', 'fichas têm')} campos que não existem nesse sistema. Esses valores serão apagados. Nome, descrição e campos em comum continuam.`, ok: 'Trocar e apagar campos', perigo: true })) { setSel((n) => n + 1); return; }
    perde.forEach((x) => N.muda(x.id, { stats: Object.fromEntries(Object.entries(x.stats).filter(([k]) => val[x.t].has(k))) }));
    N.muda(c, { system: novo }); N.avisar(`Sistema: ${s.name}`);
  };
  return html`<${Topo} titulo="Editar campanha" volta=${`#/c/${c}`}/><main class="solta">
    <${Campo} rotulo="Nome da campanha" v=${r.name} set=${set('name')}/><${Campo} longo rotulo="Premissa" v=${r.desc} set=${set('desc')} ph="Sobre o que é esta campanha?"/>
    <${Escolha} key=${'s' + sel} rotulo="Sistema de jogo" v=${r.system} set=${trocaSis} ops=${sistemas().map((x) => [x.id, x.name])}/>
    <div class="grade" style="grid-template-columns:1fr 1fr"><${Escolha} rotulo="Situação" v=${r.status} set=${set('status')} ops=${ST}/><${Campo} tipo="date" rotulo="Próxima sessão" v=${r.next} set=${set('next')}/></div>
    <div class="grade"><${Escolha} rotulo="Tom" v=${r.tone} set=${set('tone')} vazio="Livre" ops=${TONS}/><${Escolha} rotulo="Duração" v=${r.duration} set=${set('duration')} vazio="Livre" ops=${DURACOES}/><${Campo} rotulo=${rotuloNivel(N.baseDoSistema(r.system))} v=${r.partyLevel} set=${set('partyLevel')}/></div>
    <${Campo} longo secreto rotulo="Ameaça / vilão" v=${r.threat} set=${set('threat')} ph="Quem ou o que empurra a campanha?"/>
    <${Campo} longo secreto rotulo="Segredo central" v=${r.secret} set=${set('secret')} ph="A verdade que muda tudo quando aparecer."/>
    <div class="rot">Quem joga — resumo da mesa</div><p class="sub" style="margin:0 0 .5rem">Só o essencial para o mestre: recursos, defesa, percepção, condições e gancho pessoal. A ficha completa continua no papel, com dados físicos.</p>
    ${r.players.map((p, i) => { const sis = sistema(r.system); const up = (d) => mP((l) => l.map((x, j) => (j === i ? { ...x, ...d } : x)));
      const res = p.res || {}; const setRes = (k, idx, v) => { const atual = res[k] || [0, 0]; const novo = [...atual]; novo[idx] = Math.max(0, Number(v) || 0); if (idx === 1 && novo[0] > novo[1]) novo[0] = novo[1]; up({ res: { ...res, [k]: novo } }); };
      return html`<details class="jogador-ed" key=${p.id || i} open=${i === 0}><summary><strong>${p.ch || p.name || `Jogador ${i + 1}`}</strong>${p.absent ? ' · ausente' : ''}</summary>
      <div class="edl"><label class="campo"><input aria-label=${`Nome do jogador ${i + 1}`} placeholder="Jogador" value=${p.name || ''} onInput=${(e) => up({ name: e.target.value })}/></label><label class="campo"><input aria-label=${`Personagem do jogador ${i + 1}`} placeholder="Personagem" value=${p.ch || ''} onInput=${(e) => up({ ch: e.target.value })}/></label><${BtIc} n="x" rot=${`Remover jogador ${i + 1}`} onClick=${() => mP((l) => l.filter((_, j) => j !== i))}/></div>
      <div class="grade">${sis.res.map((x) => html`<label class="campo"><span>${x.l} atual / máximo</span><span class="linha" style="flex-wrap:nowrap"><input type="number" inputmode="numeric" aria-label=${`${x.l} atual`} value=${res[x.k] ? res[x.k][0] : ''} onInput=${(e) => setRes(x.k, 0, e.target.value)}/><input type="number" inputmode="numeric" aria-label=${`${x.l} máximo`} value=${res[x.k] ? res[x.k][1] : ''} onInput=${(e) => setRes(x.k, 1, e.target.value)}/></span></label>`)}
      <${Campo} rotulo=${N.baseDoSistema(r.system) === 'dnd' ? 'CA' : 'Defesa'} v=${p.def || ''} set=${(v) => up({ def: v })}/>
      <${Campo} rotulo="Percepção" v=${p.perc || ''} set=${(v) => up({ perc: v })}/></div>
      <${Campo} rotulo="Condições" v=${p.conds || ''} set=${(v) => up({ conds: v })} ph="Ex.: machucado, abalado"/>
      <${Campo} longo rotulo="Gancho pessoal" v=${p.hook || ''} set=${(v) => up({ hook: v })} ph="O que liga este personagem à trama?"/>
      <${Liga} rotulo="Ausente na próxima sessão" v=${!!p.absent} set=${(v) => up({ absent: v })}/>
      </details>`; })}
    <div style="margin-bottom:1.2rem"><${Bt} ic="mais" onClick=${() => mP((l) => [...l, { id: N.uid(), name: '', ch: '', res: {}, conds: '', hook: '', absent: false }])}>Adicionar jogador<//></div>
    <${CampoImg} r=${r} rotulo="Capa"/>
    <${Bt} k="forte cheio" ic="certo" onClick=${() => N.vai(`#/c/${c}`, true)}>Concluir<//></main>`;
}

/** Faixa fina para campanhas sem livro liberado: não empurra a mesa; abre o código só ao tocar. */
export function FaltaLivro({ c }) {
  const sis = N.pega(c).system, [aberto, setAberto] = useState(false);
  if (N.livrosDe(sis).length || N.baseDoSistema(sis) !== 'ordem') return null;
  return html`<div class="faixa-livro" role="note"><div class="cresce">
    <strong>Fichas do livro não liberadas.</strong> <span class="sub">Liberar coloca criaturas, itens e rituais em “Do livro”, prontos para usar.</span>
    ${aberto && html`<p class="sub" style="margin:.4rem 0 0">Use o código dos seus livros (o que você guarda para abrir o catálogo neste aparelho), uma vez só. Depois, para as imagens, use “Juntar PDF do livro”.</p><${CodigoLivros}/>`}
  </div>${!aberto && html`<${Bt} ic="chave" k="forte" onClick=${() => setAberto(true)}>Liberar fichas do livro<//>`}</div>`;
}
function CodigoLivros() {
  const [v, set] = useState(''), [oc, setOc] = useState(false), [erro, setErro] = useState('');
  const vai = async (e) => { e.preventDefault(); setOc(true); setErro(''); try { await importaLivros(await A.abreLivros(v)); } catch (x) { setErro(x.message); } setOc(false); };
  return html`<form onSubmit=${vai} style="margin-top:.6rem"><label class="campo"><span>Código dos seus livros</span><input value=${v} onInput=${(e) => set(e.target.value)} autocomplete="off" autocapitalize="characters" spellcheck="false"/></label>
    ${erro && html`<p role="alert" style="color:var(--dg);margin-bottom:.5rem">${erro}</p>`}<div class="linha"><button class="bt forte" disabled=${oc || !v.trim()}>${oc ? 'Liberando…' : 'Liberar fichas do livro'}</button><${Bt} k="liso" onClick=${() => importa()}>Importar arquivo de livro<//></div></form>`;
}
/** Link pessoal (#/livros/CÓDIGO): libera com um toque e tira o código do endereço. */
export function LiberaLivros({ codigo }) {
  const [erro, setErro] = useState('');
  useEffect(() => { A.abreLivros(codigo).then(async (d) => { N.vai('#/campanhas', true); await importaLivros(d); }).catch((x) => setErro(x.message)); }, []);
  return html`<${Topo} titulo="Livros" volta="#/campanhas"/><main class="solta">${erro ? html`<p role="alert">${erro}</p><div style="margin-top:1rem"><${CodigoLivros}/></div>` : html`<p>Liberando os livros…</p>`}</main>`;
}
export function PainelCampanha({ c }) {
  const r = N.pega(c), conta = (t, k) => N.lista(t, c).filter((x) => !k || x.kind === k).length;
  const live = r.live && N.pega(r.live.s), ses = N.lista('session', c).sort(N.porOrdem), ult = [...ses].reverse().find((s) => s.done && (s.summary || s.pending));
  const prep = N.lista('scene', c).filter((x) => x.status === 'preparada' || x.status === 'rascunho').sort((a, b) => ses.findIndex((s) => s.id === a.session) - ses.findIndex((s) => s.id === b.session) || a.order - b.order).slice(0, 4);
  const favs = [...N.lista('npc', c).filter((x) => x.fav), ...N.lista('rule', c).filter((x) => x.fav)].sort(N.porTitulo);
  const cenaAgora = (r.live && N.pega(r.live.sc)) || prep[0];
  const ligados = cenaAgora ? N.relacoes(cenaAgora.id).map((x) => x.r) : [];
  const encontros = N.lista('encounter', c);
  const encontro = encontros.find((e) => e.combat) || ligados.find((x) => x.t === 'encounter') || encontros[0];
  const mapas = N.lista('map', c);
  const mapa = ligados.find((x) => x.t === 'map')
    || ligados.filter((x) => x.t === 'place').flatMap((l) => N.ligadosDo(l.id, 'map'))[0]
    || [...mapas].sort((a, b) => (b.u || 0) - (a.u || 0))[0];
  const anota = async () => {
    const t = await pedeTexto({ titulo: 'Anotação rápida', rotulo: live ? `Na ${live.title}` : 'Anotação da campanha', ok: 'Guardar', ph: 'O que aconteceu ou o que não esquecer' });
    if (!t) return;
    if (live) { N.muda(live.id, (a) => ({ log: [...a.log, { id: N.uid(), t, sc: cenaAgora ? cenaAgora.id : '' }] })); N.avisar('Anotado na sessão.'); }
    else { const nota = N.cria('rule', { c, title: t.length > 48 ? t.slice(0, 48) + '…' : t, summary: t, tags: 'anotação' }); N.avisar('Anotação guardada nas regras.', ['Abrir', () => N.vai(N.rotaDe(nota))]); }
  };
  const T = [['npc', 'fichas/npc', conta('npc', 'npc')], ['criatura', 'fichas/criatura', conta('npc', 'criatura')], ['place', 'fichas/place', conta('place')], ['item', 'fichas/item', conta('item')], ...['ritual', 'poder', 'classe', 'rule'].map((k) => [k, `fichas/${k}`, N.lista('rule', c).filter((x) => icDe(x) === k).length]), ['encounter', 'fichas/encounter', conta('encounter')], ['scene', 'historia', conta('scene')], ['map', 'mapas', conta('map')]];
  return html`<${Topo} titulo=${sistema(r.system).name} volta="#/campanhas"><${BtIc} n="busca" rot="Buscar qualquer coisa" onClick=${() => abreBusca(c)}/><${BtIc} n="pontos" rot="Mais ações" onClick=${() => menuCampanha(r)}/><//>
    <main>${r.img && html`<${Foto} id=${r.img} k="capa-g"/>`}<h1>${r.name}</h1>${r.desc && html`<p class="txt sub">${r.desc}</p>`}
      <section class="mesa-agora" aria-label="Mesa agora">
        <div class="entre"><h2>Mesa agora</h2>${cenaAgora && html`<small>${live ? 'Cena aberta' : 'Próxima cena'}: ${cenaAgora.title}</small>`}</div>
        <${Bt} k="forte cheio grande" ic="sessao" onClick=${() => { const abertas = ses.filter((x) => !x.done); if (!live && abertas.length === 1) comecaSessao(abertas[0]); else N.vai(`#/c/${c}/sessao`); }}>${live ? `Continuar ${live.title}` : ses.filter((x) => !x.done).length === 1 ? `Conduzir ${ses.filter((x) => !x.done)[0].title}` : 'Conduzir sessão'}<//>
        <div class="acoes-rapidas">
          <button type="button" onClick=${() => abreBusca(c, !!live)}><${Ic} n="busca"/><strong>Buscar qualquer coisa</strong><small>Campanha e livro</small></button>
          <button type="button" disabled=${!encontro} onClick=${() => encontro && N.vai(`#/c/${c}/combate/${encontro.id}`)}><${Ic} n="encounter"/><strong>${encontro && encontro.combat ? 'Continuar combate' : 'Combate'}</strong><small>${encontro ? encontro.title : 'Nenhum encontro ainda'}</small></button>
          <button type="button" disabled=${!mapa} onClick=${() => mapa && N.vai(N.rotaDe(mapa))}><${Ic} n="mapa"/><strong>Mapa</strong><small>${mapa ? mapa.title : 'Nenhum mapa ainda'}</small></button>
          <button type="button" onClick=${anota}><${Ic} n="lapis"/><strong>Anotar rápido</strong><small>${live ? 'Vai para a sessão' : 'Guardado na campanha'}</small></button>
        </div>
        <div class="rot" style="margin-top:.9rem">Criar rápido</div>
        <div class="chips">
          <${Chip} onClick=${() => novaFicha(c, 'scene')}><${Ic} n="scene" t="18"/>Cena<//>
          <${Chip} onClick=${() => novaFicha(c, 'npc')}><${Ic} n="npc" t="18"/>NPC<//>
          <${Chip} onClick=${() => novaFicha(c, 'criatura')}><${Ic} n="criatura" t="18"/>Criatura<//>
          <${Chip} onClick=${() => novaFicha(c, 'place')}><${Ic} n="place" t="18"/>Local<//>
          <${Chip} onClick=${() => novaFicha(c, 'item')}><${Ic} n="item" t="18"/>Item<//>
          <${Chip} onClick=${() => novaFicha(c, 'rule')}><${Ic} n="rule" t="18"/>Regra<//>
          <${Chip} onClick=${() => novaFicha(c, 'map')}><${Ic} n="mapa" t="18"/>Mapa<//>
        </div>
      </section>
      <${FaltaLivro} c=${c}/><${P.FaixaLivros} sistema=${r.system} c=${c}/>
      ${r.next && html`<p>Próxima sessão: <strong>${N.fmtData(r.next)}</strong></p>`}
      ${(r.threat || r.secret) && html`<div class="secreto-b" style="margin-top:.8rem"><h3>Ameaça e segredo central</h3>${r.threat && html`<p class="txt">${r.threat}</p>`}${r.secret && html`<p class="txt" style="margin-top:.35rem">${r.secret}</p>`}</div>`}
      <${ResumoMesa} camp=${r}/>
      ${N.lista('clock', c).some((x) => x.done < x.seg) && html`<h2>Ameaças andando</h2>${N.lista('clock', c).filter((x) => x.done < x.seg).sort((a, b) => b.done / b.seg - a.done / a.seg).slice(0, 3).map((x) => html`<${RelogioLinha} r=${x}/>`)}
        <${Bt} ic="ritual" k="liso" onClick=${() => N.vai(`#/c/${c}/relogios`)}>Todos os relógios<//>`}
      ${ult && html`<div class="aviso" style="margin-top:1rem"><p><strong>${ult.title}</strong></p>${ult.summary && html`<p class="txt">${ult.summary.length > 280 ? ult.summary.slice(0, 280) + '…' : ult.summary}</p>`}${ult.pending && html`<p class="txt" style="margin-top:.4rem"><strong>Pendente:</strong> ${ult.pending}</p>`}</div>`}
      ${prep.length > 0 && html`<h2>Próximas cenas</h2>${prep.map((x) => html`<${Ir} k="rel" h=${N.rotaDe(x)}><${Losango} s=${x.status}/><span class="cresce">${x.title}</span><${Ic} n="dir" t="18"/><//>`)}`}
      ${favs.length > 0 && html`<h2>Favoritos</h2><div class="chips">${favs.map((x) => html`<${Chip} onClick=${() => espia(x)}><${Mini} r=${x}/>${x.title}<//>`)}</div>`}
      <${AtalhosMesa} c=${c}/>
      <h2>Tudo da campanha</h2><nav class="contas" aria-label="Módulos">${T.map(([k, h, n]) => html`<${Ir} h=${`#/c/${c}/${h}`}><${Ic} n=${k}/>${TIPOS[k].varios}<b>${n}</b><//>`)}</nav>
    </main><${Abas} c=${c} atual="painel"/>`;
}

/* ───────── Sistemas personalizados ───────── */
const novoSistema = (name, base) => N.cria('system', base ? { name, base: base.proprio ? base.base || '' : base.id, desc: base.tag || '', res: base.res.map((x) => ({ ...x })), npcF: base.npc.map((x) => ({ ...x })), itemF: base.item.map((x) => ({ ...x })), conds: [...base.conds] }
  : { name, res: [{ k: 'pv', l: 'Vida' }], npcF: [{ k: 'defesa', l: 'Defesa', t: 'text' }, { k: 'ataques', l: 'Ataques', t: 'long' }], itemF: [{ k: 'tipo', l: 'Tipo', t: 'text' }], conds: ['Caído', 'Atordoado', 'Inconsciente'] });
export function Sistemas() {
  const l = N.lista('system').sort(N.porTitulo);
  const copia = () => N.abre(() => html`<p>Os campos são copiados e você muda o que quiser.</p><div class="menu">${PRONTOS.map((p) => html`<button type="button" onClick=${() => N.vai(`#/sistema/${novoSistema(`${p.name} da mesa`, p).id}`)}>${p.name}</button>`)}</div>`, { titulo: 'Partir de um sistema pronto' });
  return html`<${Topo} titulo="Sistemas personalizados" volta="#/ajustes"/><main class="solta">${l.map((s) => html`<div class="reg"><${Ir} h=${`#/sistema/${s.id}`}><span class="t"><strong>${s.name}</strong><small>${s.res.map((x) => x.l).join(', ')}</small></span><//>
      <${BtIc} n="pontos" rot=${`Ações de ${s.name}`} onClick=${() => menu(s.name, [['envia', 'Exportar em JSON', async () => entrega(await A.exportaSistema(s.id), `sistema-${nomeArq(s.name)}.json`, 'Outro mestre pode importar este arquivo em Ajustes.')], ['copia', 'Duplicar', () => novoSistema(`${s.name} (cópia)`, { ...sistema(s.id), npc: s.npcF, item: s.itemF, res: s.res })], ['lixo', 'Excluir', async () => {
    const uso = N.lista('campaign').filter((c) => c.system === s.id); if (uso.length) { N.avisar(`Em uso por ${uso.map((x) => x.name).join(', ')}. Troque o sistema da campanha antes.`); return; }
    if (await pergunta({ titulo: `Excluir “${s.name}”?`, texto: 'Não dá para desfazer.', ok: 'Excluir', perigo: true })) N.exclui(s.id); }, true]])}/></div>`)}
    ${!l.length && html`<${Vazio}>Defina os recursos e os campos da ficha do seu sistema, e use em quantas campanhas quiser.<//>`}
    <div class="linha" style="margin-top:1.1rem"><${Bt} ic="mais" k="forte" onClick=${async () => { const n = await pedeTexto({ titulo: 'Novo sistema', rotulo: 'Nome do sistema' }); if (n) N.vai(`#/sistema/${novoSistema(n).id}`); }}>Novo sistema<//><${Bt} onClick=${copia}>Partir de um pronto<//></div></main>`;
}
const TF = [['text', 'Texto curto'], ['long', 'Texto longo'], ['num', 'Número'], ['list', 'Lista'], ['bool', 'Sim ou não']];
export function EditaSistema({ id }) {
  const s = N.pega(id); if (!s) return html`<${Topo} titulo="Sistema" volta="#/sistemas"/><main><${Vazio}>Este sistema não existe mais.<//></main>`;
  const m = (k, f) => N.muda(id, (a) => ({ [k]: f(a[k]) }));
  const Campos = ({ k, npc }) => html`${s[k].map((f, i) => { const mf = (d) => m(k, (l) => l.map((x, j) => (j === i ? { ...x, ...d } : x))); return html`<div key=${f.k} style="border-bottom:1px solid var(--line);margin-bottom:.7rem;padding-bottom:.4rem"><div class="edl"><label class="campo"><input aria-label="Nome do campo" placeholder="Nome do campo" value=${f.l} onInput=${(e) => mf({ l: e.target.value })}/></label><${BtIc} n="x" rot=${`Remover campo ${f.l}`} onClick=${() => m(k, (l) => l.filter((_, j) => j !== i))}/></div>
      <div class="grade" style="grid-template-columns:1fr 1fr"><${Escolha} rotulo="Tipo" v=${f.t} set=${(t) => mf({ t })} ops=${TF}/>${npc && html`<${Escolha} rotulo="Aparece em" v=${f.so || ''} set=${(so) => mf({ so })} vazio="NPC e criatura" ops=${[['npc', 'Só NPC'], ['criatura', 'Só criatura']]}/>`}</div>
      ${f.t === 'list' && html`<${Campo} rotulo="Opções" ph="Separe por vírgula" v=${f.txt ?? (f.o || []).join(', ')} set=${(v) => mf({ txt: v, o: v.split(',').map((x) => x.trim()).filter(Boolean) })}/>`}</div>`; })}
    <${Bt} ic="mais" onClick=${() => m(k, (l) => [...l, { k: 'f' + N.uid(), l: '', t: 'text' }])}>Adicionar campo<//>`;
  return html`<${Topo} titulo="Sistema personalizado" volta="#/sistemas"/><main class="solta"><${Campo} rotulo="Nome" v=${s.name} set=${(v) => N.muda(id, { name: v })}/><${Campo} rotulo="Descrição curta" v=${s.desc} set=${(v) => N.muda(id, { desc: v })}/>
    <h2>Recursos</h2><p class="sub" style="margin:0 0 .6rem">Vida, energia, sanidade. O primeiro da lista é o que decide quem cai em combate.</p>
    ${s.res.map((r, i) => html`<div class="edl" key=${r.k}><label class="campo"><input aria-label=${`Recurso ${i + 1}`} value=${r.l} onInput=${(e) => m('res', (l) => l.map((x, j) => (j === i ? { ...x, l: e.target.value } : x)))}/></label><${BtIc} n="x" rot=${`Remover recurso ${r.l}`} disabled=${s.res.length < 2} onClick=${() => m('res', (l) => l.filter((_, j) => j !== i))}/></div>`)}
    <${Bt} ic="mais" onClick=${() => m('res', (l) => [...l, { k: 'r' + N.uid(), l: '' }])}>Adicionar recurso<//>
    <h2>Campos de NPC e criatura</h2>${Campos({ k: 'npcF', npc: true })}<h2>Campos de item</h2>${Campos({ k: 'itemF' })}
    <h2>Condições</h2><${CampoConds} s=${s}/>
    <${Bt} k="forte cheio" ic="certo" onClick=${() => N.vai('#/sistemas', true)}>Concluir<//></main>`;
}
function CampoConds({ s }) { const [t, set] = useState(s.conds.join(', ')); return html`<${Campo} longo rotulo="Sugeridas durante o combate" ph="Separe por vírgula" v=${t} set=${(v) => { set(v); N.muda(s.id, { conds: [...new Set(v.split(',').map((x) => x.trim()).filter(Boolean))] }); }}/>`; }

export const importa = () => escolheArquivo('', async (arq) => {
    let d; try { d = A.confere(await arq.text()); } catch (e) { N.abre(() => html`<p>${e.message}</p><p class="sub">Seus dados não foram alterados.</p><div class="linha fim"><${Bt} k="forte" onClick=${() => N.fecha()}>Entendi<//></div>`, { titulo: 'Não deu para importar' }); return; }
    if (d.kind === 'livros') { importaLivros(d); return; }
    const camps = d.regs.filter((r) => r.t === 'campaign'), sis = d.regs.filter((r) => r.t === 'system'), bib = d.regs.filter((r) => r.t === 'lib' || r.t === 'gen');
    const juntar = () => N.fecha(async () => { try { await A.junta(d); N.avisar('Importado.'); if (camps.length) N.vai('#/campanhas'); } catch { N.avisar('Não foi possível gravar. Seus dados não foram alterados.'); } });
    N.abre(() => html`<p>${bib.length && !camps.length ? `O arquivo tem um pacote de biblioteca com ${bib.length} item(ns). Importar mescla sem apagar o que já existe.` : camps.length ? `O arquivo tem ${N.plural(camps.length, 'campanha', 'campanhas')}: ${camps.map((x) => x.name).join(', ')}.` : `O arquivo tem o sistema ${sis.map((x) => x.name).join(', ')}.`}</p>
      ${d.antigo && html`<p class="sub">Veio da primeira versão do app. As paredes dos mapas entram como blocos; talvez você queira redesenhá-las.</p>`}
      <div class="menu"><button type="button" onClick=${juntar}><${Ic} n="mais"/><span>Juntar ao que já tenho<small style="display:block">O que for repetido entra como cópia</small></span></button>
      ${d.kind === 'backup' && html`<button type="button" class="perigo" onClick=${() => N.fecha(async () => { if (await pergunta({ titulo: 'Substituir tudo?', texto: 'Tudo o que está neste aparelho será apagado e trocado pelo conteúdo do backup.', ok: 'Substituir tudo', perigo: true })) { try { await N.substituiTudo(d.regs, d.imgs); N.avisar('Backup restaurado.'); N.vai('#/campanhas'); } catch { N.avisar('Não foi possível gravar. Seus dados não foram alterados.'); } } })}><${Ic} n="refaz"/>Substituir tudo pelo backup</button>`}</div>`, { titulo: 'Importar' });
  });
async function importaLivros(d) {
  try { await N.gravaVarios(d.regs); } catch { N.avisar('Não foi possível gravar. Seus dados não foram alterados.'); return; }
  const n = d.regs.reduce((a, p) => a + p.records.length, 0), velhas = A.sobras();
  if (velhas.length && await pergunta({ titulo: 'Tirar cópias repetidas?', texto: `${N.plural(velhas.length, 'ficha', 'fichas')} do livro ${velhas.length === 1 ? 'está copiada' : 'estão copiadas'} nas suas campanhas sem uso. Agora elas ficam no catálogo, e você traz só as que quiser. As que você editou, favoritou ou ligou a algo continuam.`, ok: 'Tirar cópias' })) N.apagaVarios(velhas);
  N.abre(() => html`${d.regs.map((p) => html`<p><strong>${p.name}</strong>: ${p.records.length} fichas de ${sistema(p.system).name}.</p>`)}<p class="sub">${n} fichas prontas para escolher em todas as campanhas desse sistema. Abra Fichas e toque em “Do livro”.</p><div class="linha fim"><${Bt} k="forte" onClick=${() => N.fecha()}>Entendi<//></div>`, { titulo: 'Livro importado' });
}

/* ───────── Ajustes ───────── */
export function Ajustes() {
  const [, rep] = useState(0), p = (k, v) => { N.pref.poe(k, v); N.aplicaTema(); rep((n) => n + 1); };
  const tema = N.pref.le('tema', 'escuro'), fonte = N.pref.le('fonte', '100'), ult = Number(N.pref.le('backup', 0));
  return html`<${Topo} titulo="Ajustes e backup" volta="#/campanhas"/><main class="solta">
    <h2 style="margin-top:0">Backup</h2><p class="sub" style="margin:0 0 .8rem">Tudo fica só neste aparelho. Se você limpar os dados do navegador, as campanhas somem; o backup é a sua garantia. ${ult ? `Último: ${new Date(ult).toLocaleDateString('pt-BR')}.` : 'Você ainda não fez nenhum.'}</p>
    <div class="linha"><${Bt} k="forte" ic="baixa" onClick=${fazBackup}>Fazer backup<//><${Bt} onClick=${() => importa()}>Importar arquivo<//></div>
    <h2>Livros e imagens</h2><p class="sub" style="margin:0 0 .4rem">As fichas de um livro aparecem em “Do livro” nas campanhas do sistema dele. Para as imagens aparecerem, junte o PDF que você tem: ele fica só neste aparelho, não vai para o site nem para o backup.</p>
    ${[...new Set(['ordem', ...N.lista('pack').map((k) => k.system)])].map((sis) => html`<div key=${sis}><p class="grupo">${sistema(sis).name}</p><${P.CartaoLivros} sistema=${sis} aoTirar=${async (l) => { if (await pergunta({ titulo: `Tirar “${l.nome}”?`, texto: 'O catálogo e o PDF saem deste aparelho. As fichas que você já levou para as campanhas continuam.', ok: 'Tirar livro', perigo: true })) { if (P.livroPdf(l.id)) P.tiraPdf(l.id); N.exclui(l.id); } }}/></div>`)}
    ${!N.livrosDe('ordem').length && html`<${CodigoLivros}/>`}
    <div style="margin-top:.8rem"><${Bt} ic="livro" onClick=${() => importa()}>Importar arquivo de livro<//></div>
    <h2>Aparência</h2><div class="rot">Tema</div><div class="chips" style="margin-bottom:1rem">${[['escuro', 'Escuro'], ['claro', 'Claro'], ['auto', 'Igual ao celular']].map(([k, l]) => html`<${Chip} on=${tema === k} onClick=${() => p('tema', k)}>${l}<//>`)}</div>
    <div class="rot">Tamanho do texto</div><div class="chips">${[['90', 'Menor'], ['100', 'Normal'], ['115', 'Maior'], ['130', 'Bem maior']].map(([k, l]) => html`<${Chip} on=${fonte === k} onClick=${() => p('fonte', k)}>${l}<//>`)}</div>
    <h2>Sistemas de jogo</h2><${Bt} onClick=${() => N.vai('#/sistemas')}>Sistemas personalizados<//>
    <h2>Instalar no celular</h2><p>No Chrome do Android, abra o menu e toque em “Adicionar à tela inicial”. No iPhone, use Compartilhar e “Adicionar à Tela de Início”. Depois da primeira abertura, funciona sem internet.</p>
    <p class="sub">Versão do app: ${VERSAO_APP}</p>
    <h2>Dados</h2><div class="linha"><${Bt} onClick=${async () => { await N.gravaVarios(exemplos()); N.avisar('Campanhas de exemplo adicionadas.'); N.vai('#/campanhas'); }}>Adicionar exemplos<//>
    <${Bt} k="perigo" onClick=${async () => { if (await pergunta({ titulo: 'Apagar tudo?', texto: 'Todas as campanhas, sistemas e imagens deste aparelho serão apagados. Sem backup, não dá para recuperar.', ok: 'Apagar tudo', perigo: true })) { await N.substituiTudo([], []); await N.apagaPdfs([...N.pdfs]); N.avisar('Tudo apagado.'); N.vai('#/campanhas'); } }}>Apagar tudo<//></div></main>`;
}
