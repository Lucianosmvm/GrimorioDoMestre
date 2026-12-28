// Núcleo: banco local (IndexedDB), registros, ligações, busca e navegação.
import { useState, useEffect } from './preact.js';

export const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
export const hoje = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const fmtData = (s) => {
  if (!s) return '';
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};
export const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/* ───────── Tipos de registro ─────────
   Todo registro tem: id, t (tipo), c (campanha), u (última alteração).        */
const VAZIOS = {
  pack: { name: '', system: '', records: [] },
  system: { name: '', desc: '', base: '', res: [], npcF: [], itemF: [], conds: [] },
  campaign: { name: '', img: '', system: 'ordem', desc: '', status: 'preparacao', players: [], next: '', archived: false, live: null, opened: 0, model: '', tone: '', duration: '', partyLevel: '', threat: '', secret: '' },
  chapter: { title: '', order: 0, notes: '' },
  session: { title: '', order: 0, chapter: '', date: '', summary: '', pending: '', log: [], done: false },
  scene: { title: '', order: 0, session: '', kind: '', status: 'rascunho', img: '', objective: '', readAloud: '', description: '', clues: [], secrets: '', outcomes: '', notes: '', counters: [], tags: '' },
  place: { title: '', img: '', parent: '', description: '', exits: '', traps: '', secrets: '', notes: '', tags: '' },
  npc: { title: '', kind: 'npc', img: '', fav: false, description: '', personality: '', goals: '', quotes: '', stats: {}, rewards: '', secrets: '', notes: '', tags: '' },
  item: { title: '', img: '', key: false, description: '', effect: '', stats: {}, holder: null, history: [], secrets: '', notes: '', tags: '' },
  rule: { title: '', kind: 'Regra', stats: {}, summary: '', ref: '', fav: false, tags: '' },
  encounter: { title: '', objective: '', terrain: '', place: '', parts: [], rewards: '', notes: '', combat: null, results: [], tags: '' },
  map: { title: '', cols: 14, rows: 18, grid: 'quadrada', snap: true, scaleTxt: '1,5 m', scaleNum: 1.5, scaleUnit: 'm', bg: '', bgOp: 1, els: [], tags: '' },
  clock: { title: '', kind: 'Ameaça', seg: 6, done: 0, consequence: '', deadline: '', notes: '', ref: '', tags: '' },
  diary: { title: '', kind: 'Decisão', text: '', date: '', done: false, ref: '', tags: '' },
  lib: { title: '', kind: '', system: '', data: {}, tags: '' },
  gen: { title: '', kind: 'nome', genre: 'geral', text: '', tags: '' },
  link: { a: '', b: '' },
};
export const TIPOS_REG = Object.keys(VAZIOS);
export const DE_LIVRO = ['npc', 'item', 'rule', 'place'];
const NULAVEL = { live: 1, holder: 1, combat: 1 };

/** Completa campos que faltam e descarta valores de tipo errado (backup antigo ou editado à mão). */
export function normaliza(r) {
  const base = VAZIOS[r.t];
  const out = { ...r };
  for (const k in base) {
    const v = r[k], b = base[k];
    if (NULAVEL[k]) { out[k] = v && typeof v === 'object' && !Array.isArray(v) ? v : null; continue; }
    const ok = Array.isArray(b) ? Array.isArray(v) : typeof v === typeof b && v !== null && !Array.isArray(v);
    if (!ok) out[k] = typeof b === 'string' && typeof v === 'number' ? String(v) : Array.isArray(b) ? [] : b && typeof b === 'object' ? {} : b;
  }
  if (r.t === 'map') {
    out.cols = Math.min(80, Math.max(4, Math.round(out.cols)));
    out.rows = Math.min(80, Math.max(4, Math.round(out.rows)));
    const n = (o, ...ks) => ks.every((k) => Number.isFinite(o[k]));
    out.els = out.els.filter((e) => e && typeof e === 'object' && (
      ['room', 'hall', 'area', 'fog'].includes(e.t) ? n(e, 'x', 'y', 'w', 'h')
        : e.t === 'wall' ? n(e, 'x1', 'y1', 'x2', 'y2')
          : ['door', 'window', 'sym', 'mark', 'text'].includes(e.t) && n(e, 'x', 'y')))
      .map((e) => ({ ...e, id: e.id || uid() }));
  }
  if (r.t === 'pack') out.records = out.records.filter((x) => x && typeof x.id === 'string' && DE_LIVRO.includes(x.t)).map(normaliza);
  const objs = (a) => a.filter((x) => x && typeof x === 'object');
  for (const k of ['clues', 'counters', 'log', 'parts', 'history', 'players', 'results', 'res', 'npcF', 'itemF']) {
    if (Array.isArray(out[k]) && k in base) out[k] = objs(out[k]);
  }
  if (out.combat && !Array.isArray(out.combat.list)) out.combat = null;
  return out;
}

/* ───────── Banco ───────── */
const regs = new Map();
const imgCache = new Map();
let bd = null;
let versao = 0;
const ouvintes = new Set();
const canal = 'BroadcastChannel' in self ? new BroadcastChannel('grimorio') : null;
export const estado = { erroBanco: '' };

const espera = (req) => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
const fimTx = (tx) => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error); });

export async function abreBanco() {
  try {
    const req = indexedDB.open('grimorio-do-mestre', 2);
    req.onupgradeneeded = () => {
      for (const l of ['regs', 'imgs', 'pdfs']) if (!req.result.objectStoreNames.contains(l)) req.result.createObjectStore(l, { keyPath: 'id' });
    };
    bd = await espera(req);
    bd.onversionchange = () => bd.close(); // outra aba abriu uma versão mais nova do app
    (await espera(bd.transaction('pdfs').objectStore('pdfs').getAllKeys())).forEach((k) => pdfs.add(k));
    for (const r of await espera(bd.transaction('regs').objectStore('regs').getAll())) {
      if (VAZIOS[r.t]) regs.set(r.id, normaliza(r));
    }
    limpaImagens();
  } catch (e) {
    estado.erroBanco = 'Este navegador bloqueou o armazenamento local (talvez seja uma aba anônima). O que você criar agora some ao fechar.';
  }
  if (canal) canal.onmessage = async () => {
    // outra aba alterou algo: relê o banco
    regs.clear();
    for (const r of await espera(bd.transaction('regs').objectStore('regs').getAll())) if (VAZIOS[r.t]) regs.set(r.id, normaliza(r));
    avisa();
  };
}

let avisoCanal = 0;
function falhou(e) {
  estado.erroBanco = e && e.name === 'QuotaExceededError'
    ? 'O armazenamento do aparelho está cheio. A última alteração não foi salva: exporte um backup e apague imagens grandes.'
    : 'Não foi possível salvar a última alteração neste aparelho. Exporte um backup agora.';
  avisa();
}
function grava(fn, lojas = ['regs']) {
  if (!bd) return Promise.resolve();
  try {
    const tx = bd.transaction(lojas, 'readwrite');
    fn(tx);
    clearTimeout(avisoCanal);
    avisoCanal = setTimeout(() => canal && canal.postMessage(1), 400);
    return fimTx(tx).catch((e) => { falhou(e); throw e; });
  } catch (e) { falhou(e); return Promise.reject(e); }
}
const quieto = (p) => { p.catch(() => {}); };
const avisa = () => { versao++; ouvintes.forEach((f) => f(versao)); };

export function useBanco() {
  const [, set] = useState(0);
  useEffect(() => { ouvintes.add(set); set(versao); return () => ouvintes.delete(set); }, []);
}

export const pega = (id) => regs.get(id);
export const todos = () => [...regs.values()];
export const lista = (t, c) => todos().filter((r) => r.t === t && (c === undefined || r.c === c));
export const porOrdem = (a, b) => a.order - b.order;
export const porTitulo = (a, b) => (a.title || a.name).localeCompare(b.title || b.name, 'pt-BR', { numeric: true });

export function cria(t, dados = {}) {
  const r = { ...structuredClone(VAZIOS[t]), id: uid(), t, u: Date.now(), ...dados };
  regs.set(r.id, r);
  quieto(grava((tx) => tx.objectStore('regs').put(r)));
  avisa();
  return r;
}
/** Toda alteração passa por aqui e é gravada na hora: não existe botão "salvar". */
export function muda(id, dados) {
  const a = regs.get(id);
  if (!a) return;
  const r = { ...a, ...(typeof dados === 'function' ? dados(a) : dados), u: Date.now() };
  regs.set(id, r);
  quieto(grava((tx) => tx.objectStore('regs').put(r)));
  avisa();
  return r;
}
export function gravaVarios(lst, imgs = []) {
  return grava((tx) => {
    lst.forEach((r) => tx.objectStore('regs').put(r));
    imgs.forEach((i) => tx.objectStore('imgs').put(i));
  }, ['regs', 'imgs']).then(() => { lst.forEach((r) => regs.set(r.id, r)); avisa(); });
}
export function substituiTudo(lst, imgs) {
  return grava((tx) => {
    tx.objectStore('regs').clear(); tx.objectStore('imgs').clear();
    lst.forEach((r) => tx.objectStore('regs').put(r));
    imgs.forEach((i) => tx.objectStore('imgs').put(i));
  }, ['regs', 'imgs']).then(() => { regs.clear(); imgCache.clear(); lst.forEach((r) => regs.set(r.id, r)); avisa(); });
}
function apaga(ids) {
  ids.forEach((i) => regs.delete(i));
  quieto(grava((tx) => ids.forEach((i) => tx.objectStore('regs').delete(i))));
  avisa();
}

/* ───────── PDF dos livros: só neste aparelho, fora do backup ───────── */
export const pdfs = new Set();
export const pegaPdf = (id) => espera(bd.transaction('pdfs').objectStore('pdfs').get(id));
export function guardaPdf(r) {
  const tx = bd.transaction('pdfs', 'readwrite'); tx.objectStore('pdfs').put(r);
  return fimTx(tx).then(() => { pdfs.add(r.id); figs.delete(r.id); avisa(); });
}
export function apagaPdfs(ids) {
  const tx = bd.transaction('pdfs', 'readwrite'); ids.forEach((i) => tx.objectStore('pdfs').delete(i));
  return fimTx(tx).then(() => { ids.forEach((i) => { pdfs.delete(i); figs.delete(i); }); avisa(); });
}

/** Figura do livro para uma ficha (da lista do livro ou já levada para a campanha). */
export const figDe = (r) => { const k = 'fig-' + (r.cat || r.id); return pdfs.has(k) ? k : ''; };
const figs = new Map();
export async function urlFig(k) {
  if (!figs.has(k)) figs.set(k, pegaPdf(k).then((x) => (x ? URL.createObjectURL(x.blob) : '')));
  return figs.get(k);
}

/* ───────── Imagens ───────── */
export async function pegaImg(id) {
  if (!id) return '';
  if (imgCache.has(id)) return imgCache.get(id);
  const r = bd && await espera(bd.transaction('imgs').objectStore('imgs').get(id));
  if (r) imgCache.set(id, r.data);
  return r ? r.data : '';
}
export function useImg(id) {
  const [d, set] = useState(imgCache.get(id) || '');
  useEffect(() => { let vivo = true; set(imgCache.get(id) || ''); if (id) pegaImg(id).then((x) => vivo && set(x)); return () => { vivo = false; }; }, [id]);
  return d;
}
/** Reduz a foto antes de guardar, para o app continuar leve. */
export async function guardaImg(arquivo, max = 1400) {
  const url = URL.createObjectURL(arquivo);
  try {
    const im = new Image();
    im.src = url;
    await im.decode();
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(im, 0, 0, cv.width, cv.height);
    const data = cv.toDataURL('image/jpeg', 0.84), id = uid();
    imgCache.set(id, data);
    await grava((tx) => tx.objectStore('imgs').put({ id, data }), ['imgs']);
    return { id, w: cv.width, h: cv.height };
  } finally { URL.revokeObjectURL(url); }
}
export const idsImg = (r) => [r.img, r.bg, r.data && r.data.img, r.data && r.data.bg].filter((x) => typeof x === 'string' && x);
async function limpaImagens() {
  const usadas = new Set(todos().flatMap(idsImg));
  const ids = await espera(bd.transaction('imgs').objectStore('imgs').getAllKeys());
  const sobra = ids.filter((i) => !usadas.has(i));
  if (sobra.length) quieto(grava((tx) => sobra.forEach((i) => tx.objectStore('imgs').delete(i)), ['imgs']));
}

/* ───────── Ligações: valem nos dois sentidos ───────── */
const NAVEGAVEL = new Set(['scene', 'place', 'npc', 'item', 'rule', 'encounter', 'map', 'clock', 'diary']);

/** Referências que o próprio registro guarda (onde o item está, quem participa do encontro etc.). */
function refs(r) {
  if (r.t === 'place') return r.parent ? [[r.parent, 'fica em', 'contém']] : [];
  if (r.t === 'item') return r.holder && r.holder.id ? [[r.holder.id, 'está com', 'guarda']] : [];
  if (r.t === 'encounter') return [...(r.place ? [[r.place, 'acontece em', 'encontro aqui']] : []), ...r.parts.filter((p) => p.npc).map((p) => [p.npc, 'participa', 'participa do encontro'])];
  if (r.t === 'map') return r.els.filter((e) => e.ref).map((e) => [e.ref, 'marcado no mapa', 'marcado no mapa']);
  if ((r.t === 'clock' || r.t === 'diary') && r.ref) return [[r.ref, 'ligado a', r.t === 'clock' ? 'relógio ligado' : 'no diário']];
  return [];
}
export function relacoes(id) {
  const eu = pega(id);
  if (!eu) return [];
  const out = new Map();
  const poe = (i, porque, link) => {
    const r = pega(i);
    if (!r || i === id || !NAVEGAVEL.has(r.t)) return;
    const a = out.get(i) || { r, porque: new Set(), link: null };
    if (porque) a.porque.add(porque);
    if (link) a.link = link;
    out.set(i, a);
  };
  for (const r of regs.values()) {
    if (r.c !== eu.c) continue;
    if (r.t === 'link') { if (r.a === id) poe(r.b, '', r.id); else if (r.b === id) poe(r.a, '', r.id); }
    else if (r.id !== id) for (const [alvo, , volta] of refs(r)) if (alvo === id) poe(r.id, volta);
  }
  for (const [alvo, ida] of refs(eu)) poe(alvo, ida);
  return [...out.values()].map((x) => ({ ...x, porque: [...x.porque].join(', ') })).sort((a, b) => porTitulo(a.r, b.r));
}
export const ligadosDo = (id, ...tipos) => relacoes(id).filter((x) => tipos.includes(x.r.t)).map((x) => x.r);
export function liga(a, b) {
  if (a === b || lista('link', pega(a).c).some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return;
  cria('link', { c: pega(a).c, a, b });
}
export function desliga(a, b) {
  apaga(lista('link', pega(a).c).filter((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a)).map((l) => l.id));
}

/** Exclui um registro e solta só as ligações: os outros registros ficam. */
export function exclui(id) {
  const eu = pega(id);
  if (!eu) return;
  if (eu.t === 'campaign') { apaga([id, ...todos().filter((r) => r.c === id).map((r) => r.id)]); return; }
  const nome = eu.title || eu.name;
  for (const r of todos()) {
    if (r.c !== eu.c || r.id === id) continue;
    if (r.t === 'place' && r.parent === id) muda(r.id, { parent: eu.parent || '' });
    if (r.t === 'item' && r.holder && r.holder.id === id) muda(r.id, { holder: { nome } });
    if (r.t === 'encounter') {
      if (r.place === id) muda(r.id, { place: '' });
      if (r.parts.some((p) => p.npc === id)) muda(r.id, { parts: r.parts.map((p) => (p.npc === id ? { ...p, npc: '' } : p)) });
    }
    if (r.t === 'map' && r.els.some((e) => e.ref === id)) muda(r.id, { els: r.els.map((e) => (e.ref === id ? { ...e, ref: '', name: e.name || nome } : e)) });
    if (r.t === 'session' && r.chapter === id) muda(r.id, { chapter: '' });
    if (r.t === 'scene' && r.session === id) muda(r.id, { session: '' });
    if ((r.t === 'clock' || r.t === 'diary') && r.ref === id) muda(r.id, { ref: '' });
  }
  const camp = pega(eu.c);
  if (camp && camp.live) {
    if (camp.live.s === id) muda(camp.id, { live: null });
    else if (camp.live.sc === id) muda(camp.id, { live: { ...camp.live, sc: '' } });
  }
  apaga([id, ...lista('link', eu.c).filter((l) => l.a === id || l.b === id).map((l) => l.id)]);
}
export function duplica(id) {
  const { id: _, u, ...r } = structuredClone(pega(id));
  const nomes = new Set(lista(r.t, r.c).map((x) => x.title));
  const raiz = r.title.replace(/ \d+$/, '');
  let n = 2;
  while (nomes.has(`${raiz} ${n}`)) n++;
  r.title = `${raiz} ${n}`;
  if (r.t === 'encounter') { r.combat = null; r.results = []; }
  if (r.t === 'item') r.history = [];
  const novo = cria(r.t, r);
  for (const l of lista('link', r.c)) {
    if (l.a === id) cria('link', { c: r.c, a: novo.id, b: l.b });
    else if (l.b === id) cria('link', { c: r.c, a: l.a, b: novo.id });
  }
  return novo;
}

/* ───────── Livros: catálogo por sistema, guardado no aparelho ─────────
   As fichas do livro ficam fora da campanha. Ao escolher uma, entra uma cópia editável. */
export const baseDoSistema = (id) => { const s = pega(id); return s && s.t === 'system' ? s.base : id; };
export const livrosDe = (sis) => lista('pack').filter((p) => p.system === baseDoSistema(sis)).sort(porTitulo);
let catCache = { k: '', l: [] };
export function catalogo(c) {
  const ps = livrosDe(pega(c).system), k = c + ps.map((p) => p.id + p.u).join();
  if (catCache.k !== k) catCache = { k, l: ps.flatMap((p) => p.records.map((r) => ({ ...r, c, livro: p.name }))) };
  return catCache.l;
}
export const chave = (r) => [r.t, r.kind || '', semAcento(r.title)].join('|');
/** Diz quais fichas do livro já têm cópia na campanha. */
export function presentes(c) {
  const m = new Map();
  for (const r of regs.values()) if (r.c === c && DE_LIVRO.includes(r.t)) { m.set(chave(r), r); if (r.cat) m.set(r.cat, r); }
  return (x) => m.get(x.id) || m.get(chave(x));
}
/** Traz a ficha do livro para a campanha, ou devolve a que já está lá. */
export function traz(x) {
  const ja = presentes(x.c)(x);
  if (ja) return ja;
  const { id, livro, u, ...d } = structuredClone(x);
  return cria(x.t, { ...d, cat: id });
}
export const apagaVarios = (ids) => apaga(ids);

/* ───────── Busca ───────── */
export const etiquetas = (r) => (r.tags || '').split(',').map((s) => s.trim()).filter(Boolean);
export const busca = (c, texto, tipos) => buscaEm(todos().filter((r) => r.c === c && NAVEGAVEL.has(r.t)), texto, tipos);
export function buscaEm(onde, texto, tipos) {
  const q = semAcento(texto).trim();
  if (!q) return [];
  const out = [];
  for (const r of onde) {
    if (tipos && !tipos.includes(r.t)) continue;
    const tit = semAcento(r.title);
    let p = tit.startsWith(q) ? 4 : tit.includes(q) ? 3 : etiquetas(r).some((e) => semAcento(e).includes(q)) ? 2 : 0;
    if (!p) {
      const corpo = Object.entries(r).filter(([k, v]) => typeof v === 'string' && !['id', 'c', 't', 'img', 'bg', 'cat', 'livro'].includes(k)).map((x) => x[1])
        .concat(Object.values(r.stats || {}), (r.clues || []).map((x) => x.t)).join(' ');
      if (semAcento(corpo).includes(q)) p = 1;
    }
    if (p) out.push([p, r]);
  }
  return out.sort((a, b) => b[0] - a[0] || porTitulo(a[1], b[1])).map((x) => x[1]);
}

/* ───────── Preferências ───────── */
export const pref = {
  le: (k, d) => { try { return localStorage.getItem('gm-' + k) ?? d; } catch { return d; } },
  poe: (k, v) => { try { localStorage.setItem('gm-' + k, v); } catch { /* sem armazenamento */ } },
};
export function aplicaTema() {
  const t = pref.le('tema', 'escuro');
  const claro = t === 'claro' || (t === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.tema = claro ? 'claro' : 'escuro';
  document.documentElement.style.fontSize = pref.le('fonte', '100') + '%';
  document.querySelector('meta[name=theme-color]').content = claro ? '#f3eee2' : '#211a14';
}

/* ───────── Navegação e painéis (o botão voltar do Android fecha o painel) ───────── */
const paineis = [];
const olhos = new Set();
let destino = null, aoFechar = [];
const pinta = () => olhos.forEach((f) => f((n) => n + 1));
export function usePaineis() {
  const [, set] = useState(0);
  useEffect(() => { olhos.add(set); return () => olhos.delete(set); }, []);
  return paineis;
}
export function useRota() {
  const [h, set] = useState(location.hash);
  useEffect(() => { const f = () => { set(location.hash); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
}
export function abre(comp, props = {}) {
  recado = null;
  paineis.push({ id: uid(), comp, props });
  history.pushState({ p: paineis.length }, '');
  pinta();
}
/** Fecha o painel do topo; "depois" roda quando ele já saiu da tela. */
export function fecha(depois) {
  if (!paineis.length) { depois && depois(); return; }
  if (typeof depois === 'function') aoFechar.push(depois);
  history.back();
}
addEventListener('popstate', () => {
  if (destino !== null) {
    const d = destino; destino = null;
    paineis.length = 0; pinta();
    if (d.troca) location.replace(d.h); else location.hash = d.h;
    return;
  }
  if (paineis.length) {
    const p = paineis.pop();
    if (p.props.aoSair) p.props.aoSair();
    pinta();
  }
  const fs = aoFechar; aoFechar = [];
  fs.forEach((f) => f());
});
export function vai(h, troca) {
  if (paineis.length) { destino = { h, troca }; history.go(-paineis.length); }
  else if (troca) location.replace(h); else location.hash = h;
}
export const rotaDe = (r) => (r.t === 'map' ? `#/c/${r.c}/mapa/${r.id}` : `#/c/${r.c}/f/${r.id}`);

/* ───────── Aviso curto ───────── */
let recado = null, tempo = 0;
export function avisar(texto, acao, ms = acao ? 5000 : 3200) {
  recado = { texto, acao };
  clearTimeout(tempo);
  tempo = setTimeout(() => { recado = null; pinta(); }, ms);
  pinta();
}
export const recadoAtual = () => recado;
export const limpaRecado = () => { recado = null; pinta(); };
