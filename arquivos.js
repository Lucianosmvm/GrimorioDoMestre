// Backup, importação, exportação e resumo em PDF
import * as N from './core.js';
import { sistema, camposNpc, camposRegra, temValor, PRONTOS } from './systems.js';
import { Texto } from './pdf.js';

const APP = 'grimorio-do-mestre', VERSAO = 2;

async function pacote(kind, regs) {
  const imagens = [];
  for (const id of new Set(regs.flatMap(N.idsImg))) { const data = await N.pegaImg(id); if (data) imagens.push({ id, data }); }
  return new Blob([JSON.stringify({ app: APP, version: VERSAO, kind, exportedAt: new Date().toISOString(), records: regs, images: imagens })], { type: 'application/json' });
}
export const exportaTudo = () => pacote('backup', N.todos());
export const exportaSistema = (id) => pacote('sistema', [N.pega(id)]);
export function regsDaCampanha(c) { const s = N.pega(N.pega(c).system); return [N.pega(c), ...N.todos().filter((r) => r.c === c), ...(s && s.t === 'system' ? [s] : [])]; }
export const exportaCampanha = (c) => pacote('campanha', regsDaCampanha(c));
export const exportaBiblioteca = () => pacote('biblioteca', N.todos().filter((r) => r.t === 'lib' || r.t === 'gen'));

/** Abre os livros que vêm com o app. O arquivo é cifrado: sem o código, ninguém lê. */
export async function abreLivros(codigo) {
  const cod = String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const resp = await fetch('livros.dat');
  if (!resp.ok) throw new Error('Não encontrei os livros neste site. Verifique a internet e tente de novo.');
  const b = new Uint8Array(await resp.arrayBuffer());
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(cod), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b.slice(0, 16), iterations: 300000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let claro;
  try { claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28)); } catch { throw new Error('O código não confere. Copie de novo e tente outra vez.'); }
  return confere(new TextDecoder().decode(claro));
}
/** Confere o arquivo inteiro antes de tocar nos dados. Lança Error com texto claro se algo não serve. */
export function confere(texto) {
  let j;
  try { j = JSON.parse(texto); } catch { throw new Error('O arquivo não é um JSON válido. Ele pode ter sido cortado ou editado.'); }
  if (!j || typeof j !== 'object') throw new Error('O arquivo não é um backup do Grimório do Mestre.');
  if (j.app === undefined && j.version === 1 && Array.isArray(j.campaigns)) return { kind: 'backup', antigo: true, regs: deV1(j), imgs: [] };
  if (j.app === APP && (j.kind === 'livros' || j.kind === 'fichas') && !(j.version > VERSAO)) {
    const ps = j.kind === 'fichas' ? [{ id: 'livro-' + (j.name === 'Sobrevivendo ao Horror' ? 'sah' : N.semAcento(j.name).replace(/[^a-z0-9]+/g, '-')), name: j.name, system: j.system, records: j.records }] : j.packs;
    const bom = (p) => p && typeof p.id === 'string' && p.id.startsWith('livro-') && typeof p.name === 'string' && typeof p.system === 'string' && Array.isArray(p.records) && p.records.length
      && p.records.every((r) => r && typeof r.id === 'string' && typeof r.title === 'string' && N.DE_LIVRO.includes(r.t)) && new Set(p.records.map((r) => r.id)).size === p.records.length;
    if (!Array.isArray(ps) || !ps.length || !ps.every(bom)) throw new Error('O arquivo do livro está danificado ou incompleto.');
    return { kind: 'livros', regs: ps.map((p) => N.normaliza({ id: p.id, t: 'pack', u: Date.now(), name: p.name, system: p.system, records: p.records })), imgs: [] };
  }
  if (j.app !== APP || !Array.isArray(j.records)) throw new Error('O arquivo não é um backup do Grimório do Mestre.');
  if (typeof j.version !== 'number' || j.version > VERSAO) throw new Error('O arquivo foi criado por uma versão mais nova do app. Atualize o app e tente de novo.');
  if (j.version < VERSAO || !['backup', 'campanha', 'sistema', 'biblioteca'].includes(j.kind)) throw new Error('A versão deste arquivo não é compatível com o app.');
  const ids = new Set(), tipos = new Map();
  for (const r of j.records) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !r.id || !N.TIPOS_REG.includes(r.t)) throw new Error('O arquivo está danificado: há um registro que o app não reconhece.');
    if (ids.has(r.id)) throw new Error('O arquivo está danificado: há registros repetidos.');
    ids.add(r.id); tipos.set(r.id, r.t);
  }
  for (const r of j.records) if (!['system', 'campaign', 'pack', 'lib', 'gen'].includes(r.t) && tipos.get(r.c) !== 'campaign') throw new Error('O arquivo está danificado: há fichas sem campanha.');
  const imgs = (Array.isArray(j.images) ? j.images : []).filter((i) => i && typeof i.id === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i.data)).map(({ id, data }) => ({ id, data }));
  const regs = j.records.map(N.normaliza).filter((r) => r.t !== 'link' || (ids.has(r.a) && ids.has(r.b)));
  return { kind: j.kind, regs, imgs };
}
/** Troca todos os ids por novos, mantendo as ligações internas. */
export function renova(regs, imgs) {
  const de = new Map([...regs, ...imgs].map((r) => [r.id, N.uid()]));
  const anda = (v) => (typeof v === 'string' ? de.get(v) || v : Array.isArray(v) ? v.map(anda) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, anda(x)])) : v);
  return { regs: regs.map(anda), imgs: imgs.map((i) => ({ ...i, id: de.get(i.id) })) };
}
/** Junta ao que já existe. O que tiver o mesmo id entra como cópia. */
export async function junta({ regs, imgs }) {
  let sistemas = regs.filter((r) => r.t === 'system'), resto = regs.filter((r) => r.t !== 'system' && r.t !== 'pack');
  const livros = regs.filter((r) => r.t === 'pack' && !N.pega(r.id));
  if (resto.length) sistemas = sistemas.filter((s) => !N.pega(s.id)); // campanha reaproveita o sistema que já está no aparelho
  const repete = [...sistemas, ...resto].some((r) => N.pega(r.id));
  let p = { regs: [...sistemas, ...resto], imgs };
  if (repete) { p = renova(p.regs, imgs); p.regs = p.regs.map((r) => (r.t === 'campaign' || (r.t === 'system' && !resto.length) ? { ...r, name: r.name + ' (cópia)' } : r)); }
  await N.gravaVarios([...p.regs, ...livros], p.imgs);
  return p.regs;
}
/** Cópias iguais às do livro que ninguém usou: sobra do tempo em que o pacote entrava inteiro na campanha. */
export function sobras() {
  const out = [], igual = (a, b) => ['summary', 'effect', 'description', 'secrets', 'personality'].every((k) => (a[k] || '') === (b[k] || '')) && JSON.stringify(a.stats) === JSON.stringify(b.stats);
  for (const camp of N.lista('campaign')) {
    const livro = new Map(N.catalogo(camp.id).map((r) => [N.chave(r), r]));
    for (const r of N.todos()) {
      if (r.c !== camp.id || r.cat || r.fav || r.key || r.holder || r.img || !livro.has(N.chave(r))) continue;
      if (igual(r, livro.get(N.chave(r))) && !N.relacoes(r.id).length) out.push(r.id);
    }
  }
  return out;
}
export async function duplicaCampanha(c) {
  const regs = regsDaCampanha(c).filter((r) => r.t !== 'system'), imgs = [];
  for (const id of new Set(regs.flatMap(N.idsImg))) { const data = await N.pegaImg(id); if (data) imgs.push({ id, data }); }
  const p = renova(regs, imgs);
  p.regs[0] = { ...p.regs[0], name: p.regs[0].name + ' (cópia)', live: null, u: Date.now() };
  await N.gravaVarios(p.regs, p.imgs);
  return p.regs[0];
}

/** Converte o backup do primeiro app (Expo, versão 1). */
function deV1(j) {
  const out = [], u = Date.now(), por = new Map();
  const poe = (t, d) => { const r = N.normaliza({ ...d, id: d.id || N.uid(), t, u }); out.push(r); return r; };
  const arr = (k) => (Array.isArray(j[k]) ? j[k].filter((x) => x && typeof x === 'object' && x.id) : []);
  for (const c of arr('campaigns')) {
    poe('campaign', { id: c.id, name: c.name, system: c.system === 'custom' ? 'livre' : PRONTOS.some((p) => p.id === c.system) ? c.system : 'livre', desc: [c.description, c.playersNote && `Jogadores: ${c.playersNote}`].filter(Boolean).join('\n') });
    por.set(c.id, new Map());
  }
  const da = (k) => arr(k).filter((x) => por.has(x.campaignId));
  const caps = new Map();
  da('scenes').forEach((s, i) => {
    let ses = '';
    if (s.chapter) { const k = s.campaignId + '|' + s.chapter; if (!caps.has(k)) { const cap = poe('chapter', { c: s.campaignId, title: s.chapter, order: caps.size }); caps.set(k, poe('session', { c: s.campaignId, title: 'Sessão 1', chapter: cap.id }).id); } ses = caps.get(k); }
    poe('scene', { id: s.id, c: s.campaignId, title: s.title, session: ses, order: i, objective: s.objective, readAloud: s.readAloud, secrets: s.secrets, notes: s.notes, clues: String(s.clues || '').split('\n').filter((x) => x.trim()).map((t) => ({ id: N.uid(), t, ok: false })) });
  });
  da('places').forEach((p) => poe('place', { id: p.id, c: p.campaignId, title: p.title, description: p.description, secrets: p.secrets, notes: [p.npcsNote && `NPCs: ${p.npcsNote}`, p.itemsNote && `Itens: ${p.itemsNote}`].filter(Boolean).join('\n') }));
  da('npcs').forEach((n) => { const st = {}; if (n.hpMax) st.pv = n.hpMax; if (n.defense) st.defesa = Number(n.defense) || n.defense; if (n.attacks) st.ataques = n.attacks; if (n.abilities) st.habil = n.abilities; poe('npc', { id: n.id, c: n.campaignId, title: n.title, kind: n.kind === 'Criatura' ? 'criatura' : 'npc', description: n.description, notes: n.notes, stats: st }); });
  da('items').forEach((x) => { const o = x.owner || x.location; poe('item', { id: x.id, c: x.campaignId, title: x.title, tags: x.category, description: x.description, effect: x.effect, holder: o ? { nome: o } : null, notes: x.owner && x.location ? `Local: ${x.location}` : '' }); });
  da('rules').forEach((r) => poe('rule', { id: r.id, c: r.campaignId, title: r.title, tags: r.category, summary: r.description, fav: !!r.favorite }));
  da('encounters').forEach((e) => poe('encounter', { id: e.id, c: e.campaignId, title: e.title, objective: e.description, notes: e.notes, parts: (e.participants || []).map((p) => { const n = da('npcs').find((k) => k.campaignId === e.campaignId && k.title === p.name); return { id: N.uid(), npc: n ? n.id : '', name: String(p.name), q: 1 }; }) }));
  da('maps').forEach((m) => {
    const els = [];
    for (const [k, v] of Object.entries(m.cells || {})) {
      const [x, y] = k.split(',').map(Number);
      if (v === 'wall') els.push({ t: 'sym', k: 'caixa', x: x + 0.5, y: y + 0.5, z: 1 });
      if (v === 'door') els.push({ t: 'door', s: 'fechada', x: x + 0.5, y: y + 0.5, a: 0 });
      if (['marker', 'secret', 'trap'].includes(v)) els.push({ t: 'mark', k: v === 'trap' ? 'armadilha' : 'pista', x: x + 0.5, y: y + 0.5, hid: v !== 'marker', name: '', ref: '' });
    }
    poe('map', { id: m.id, c: m.campaignId, title: m.title, cols: m.cols, rows: m.rows, els });
  });
  return out;
}

/* ───────── Resumo em PDF ───────── */
export function pdfResumo(c, sid, segredos) {
  const camp = N.pega(c), sis = sistema(camp.system), t = new Texto(`${camp.name}${segredos ? '. Versão do mestre, com segredos' : ''}`);
  const T = (s, n) => t.escreve(s, [0, 24, 17, 13][n], true, { antes: [0, 0, 20, 12][n], junto: 40 });
  const P = (rot, s) => { if (temValor(s)) { t.escreve(rot, 10, true, { antes: 6, junto: 16 }); t.escreve(String(s), 11); } };
  const cena = (r) => {
    T(r.title, 3);
    P('Objetivo', r.objective); P('Texto lido aos jogadores', r.readAloud); P('Descrição', r.description);
    P('Pistas', r.clues.filter((x) => x.t && (segredos || x.ok)).map((x) => `• ${x.t}${x.ok ? ' (encontrada)' : ''}`).join('\n'));
    if (segredos) { P('Segredos', r.secrets); P('Desfechos possíveis', r.outcomes); P('Notas', r.notes); }
    P('Ligações', N.relacoes(r.id).map((x) => x.r.title).join(', '));
  };
  const sessao = (s) => {
    T(s.title + (s.date ? `, ${N.fmtData(s.date)}` : ''), sid ? 2 : 3);
    P('O que aconteceu', s.summary); P('Anotações', s.log.map((l) => `• ${l.t}`).join('\n'));
    if (segredos) P('Pendências', s.pending);
  };
  const cenas = (s) => N.lista('scene', c).filter((x) => x.session === s).sort(N.porOrdem).filter((x) => segredos || x.status === 'jogada');
  T(sid ? N.pega(sid).title : camp.name, 1);
  t.escreve(sid ? camp.name : sis.name, 12);
  if (sid) { sessao(N.pega(sid)); const l = cenas(sid); if (l.length) { T('Cenas', 2); l.forEach(cena); } return t.fecha(); }
  P('Premissa', camp.desc);
  P('Mesa', camp.players.filter((p) => p.name || p.ch).map((p) => [p.name, p.ch].filter(Boolean).join(': ')).join('\n'));
  const caps = [...N.lista('chapter', c).sort(N.porOrdem), { id: '', title: 'Sessões sem capítulo' }];
  for (const k of caps) {
    const ss = N.lista('session', c).filter((s) => s.chapter === k.id).sort(N.porOrdem);
    if (!k.id && !ss.length) continue;
    T(k.title, 2); if (segredos && k.notes) t.escreve(k.notes);
    ss.forEach((s) => { sessao(s); cenas(s.id).forEach(cena); });
  }
  const av = cenas(''); if (av.length) { T('Cenas avulsas', 2); av.forEach(cena); }
  // fichas de consulta que não foram usadas em lugar nenhum ficam de fora do resumo
  const usada = (r) => r.fav || r.holder || !/^Referência: /.test(r.notes || '') || N.relacoes(r.id).length > 0;
  if (segredos) for (const [tit, l0] of [['Locais', N.lista('place', c)], ['NPCs', N.lista('npc', c).filter((x) => x.kind === 'npc')], ['Criaturas', N.lista('npc', c).filter((x) => x.kind === 'criatura')], ['Itens', N.lista('item', c)], ['Encontros', N.lista('encounter', c)], ['Regras, rituais e habilidades', N.lista('rule', c).filter((r) => r.summary && (r.fav || !r.ref || N.relacoes(r.id).length))]]) {
    const l = l0.filter(usada);
    if (!l.length) continue;
    T(tit, 2);
    l.sort(N.porTitulo).forEach((r) => {
      T(r.title, 3);
      const campos = r.t === 'npc' ? camposNpc(sis, r.kind) : r.t === 'item' ? sis.item : camposRegra(r.kind);
      const cur = campos.filter((f) => f.t !== 'long' && temValor(r.stats[f.k])); if (cur.length) t.escreve(cur.map((f) => `${f.l}: ${f.t === 'bool' ? 'sim' : r.stats[f.k]}`).join('; '), 11);
      campos.filter((f) => f.t === 'long').forEach((f) => P(f.l, r.stats[f.k]));
      if (r.t === 'encounter') P('Participantes', r.parts.map((p) => `${p.q}x ${(N.pega(p.npc) || p).title || p.name}`).join(', '));
      for (const [k, l2] of [['summary', 'Resumo'], ['ref', 'Referência'], ['objective', 'Objetivo'], ['description', 'Descrição'], ['personality', 'Personalidade'], ['goals', 'Objetivos'], ['quotes', 'Falas'], ['effect', 'Efeito'], ['terrain', 'Terreno'], ['exits', 'Saídas'], ['traps', 'Armadilhas'], ['rewards', 'Recompensas'], ['secrets', 'Segredos'], ['notes', 'Notas']]) P(l2, r[k]);
    });
  }
  return t.fecha();
}
