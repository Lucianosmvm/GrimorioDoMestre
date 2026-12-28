// Editor de mapas, modo apresentação e exportação
import { html, useState, useEffect, useRef } from './preact.js';
import * as N from './core.js';
import { SIMBOLOS, MARCAS, PORTAS, dims, desenha, toca, alcas, encaixaHex, encaixaPorta, oculto } from './mapa-desenho.js';
import { Pdf, CM } from './pdf.js';
import { Ic, Bt, BtIc, Chip, Topo, Campo, Escolha, Liga, menu, pergunta, escolheArquivo, entrega, nomeArq, useTelaAcesa, tipoDe, icDe } from './ui.js';
import { espia, abreLigar, escolhe } from './fichas.js';
import { guardaNaBiblioteca } from './mesa.js';

function useFundo(id) {
  const d = N.useImg(id), [im, set] = useState(null);
  useEffect(() => { set(null); if (!d || !id) return undefined; let v = true; const i = new Image(); i.onload = () => v && set(i); i.src = d; return () => { v = false; }; }, [d, id]);
  return im;
}
const carrega = async (id) => { const d = await N.pegaImg(id); if (!d) return null; const i = new Image(); i.src = d; await i.decode(); return i; };
const nomeMarca = (e) => (e.ref && (N.pega(e.ref) || {}).title) || e.name || '';

export function Miniatura({ m, modo }) {
  const ref = useRef(), fundo = useFundo(m.bg);
  useEffect(() => { const [W, H] = dims(m), px = 340 / W, c = ref.current; c.width = 340; c.height = Math.round(H * px); desenha(c.getContext('2d'), m, { px, fundo, modo }); });
  return html`<canvas ref=${ref} class="mini-mapa" role="img" aria-label=${`Miniatura de ${m.title}`}></canvas>`;
}

/* Câmera com pinça, arraste e roda do mouse */
function useCamera(m) {
  const cv = useRef(), v = useRef({ s: 0, x: 0, y: 0 }), pinta = useRef(() => {}), fila = useRef(0);
  const redesenha = () => { cancelAnimationFrame(fila.current); fila.current = requestAnimationFrame(() => pinta.current()); };
  const enquadra = () => { const c = cv.current; if (!c) return; const [W, H] = dims(m), r = c.getBoundingClientRect(); const s = Math.min((r.width - 16) / W, (r.height - 16) / H); v.current = { s, x: (r.width - W * s) / 2, y: (r.height - H * s) / 2 }; redesenha(); };
  useEffect(() => {
    const ob = new ResizeObserver(() => { const c = cv.current, r = c.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), eraZero = !v.current.s; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); if (eraZero) enquadra(); else redesenha(); });
    ob.observe(cv.current);
    document.fonts && document.fonts.load("700 20px 'Alegreya Sans'").then(redesenha);
    return () => { ob.disconnect(); cancelAnimationFrame(fila.current); };
  }, []);
  const zoom = (k, px, py) => { const a = v.current, s = Math.max(6, Math.min(220, a.s * k)), q = s / a.s; v.current = { s, x: px - (px - a.x) * q, y: py - (py - a.y) * q }; redesenha(); };
  const ponto = (e) => { const r = cv.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const mundo = ([x, y]) => [(x - v.current.x) / v.current.s, (y - v.current.y) / v.current.s];
  const contexto = () => { const c = cv.current, d = Math.min(3, devicePixelRatio || 1), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(d, 0, 0, d, v.current.x * d, v.current.y * d); return g; };
  return { cv, v, pinta, redesenha, enquadra, zoom, ponto, mundo, contexto };
}

/** Só o que os jogadores podem ver, em tela cheia. */
export const apresentar = (id) => N.abre(Apresenta, { id, cru: true });
function Apresenta({ id }) {
  const m = N.pega(id), cam = useCamera(m), fundo = useFundo(m.bg), dedos = useRef(new Map());
  const pronto = !m.bg || fundo;
  useTelaAcesa();
  cam.pinta.current = () => { if (pronto) desenha(cam.contexto(), m, { px: cam.v.current.s, modo: 'jogadores', fundo }); };
  useEffect(cam.redesenha);
  const cx = useRef();
  useEffect(() => { const p = cx.current.requestFullscreen && cx.current.requestFullscreen(); if (p) p.catch(() => {}); return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }; }, []);
  const anda = (e) => {
    const d = dedos.current, a = d.get(e.pointerId); if (!a) return;
    const p = cam.ponto(e);
    if (d.size === 2) { const o = [...d].find(([i]) => i !== e.pointerId)[1]; const d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(p[0] - o[0], p[1] - o[1]); if (d0 > 5) cam.zoom(d1 / d0, (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); }
    cam.v.current.x += (p[0] - a[0]) / d.size; cam.v.current.y += (p[1] - a[1]) / d.size; d.set(e.pointerId, p); cam.redesenha();
  };
  const nevoas = m.els.filter((e) => e.t === 'fog');
  return html`<div class="mostra" ref=${cx}><canvas ref=${cam.cv} role="img" aria-label="Mapa dos jogadores" onPointerDown=${(e) => { e.currentTarget.setPointerCapture(e.pointerId); dedos.current.set(e.pointerId, cam.ponto(e)); }} onPointerMove=${anda}
    onPointerUp=${(e) => dedos.current.delete(e.pointerId)} onPointerCancel=${(e) => dedos.current.delete(e.pointerId)} onWheel=${(e) => { e.preventDefault(); cam.zoom(e.deltaY < 0 ? 1.12 : 0.89, ...cam.ponto(e)); }}></canvas>
    ${nevoas.length > 0 && html`<div class="nevoa-botoes">${nevoas.map((e, i) => html`<button type="button" onClick=${() => N.muda(id, { els: N.pega(id).els.map((x) => (x.id === e.id ? { ...x, revealed: !x.revealed } : x)) })}>${e.revealed ? 'Ocultar' : 'Revelar'}: ${e.name || `área ${i + 1}`}</button>`)}</div>`}
    <${BtIc} n="x" rot="Sair da apresentação" onClick=${() => N.fecha()}/></div>`;
}

const FERR = [['ver', 'Ver'], ['sel', 'Selecionar'], ['room', 'Sala'], ['hall', 'Corredor'], ['wall', 'Parede'], ['door', 'Porta'], ['window', 'Janela'], ['sym', 'Símbolo'], ['mark', 'Marcador'], ['area', 'Área'], ['fog', 'Névoa'], ['text', 'Texto'], ['medir', 'Medir'], ['apaga', 'Apagar']];
const FIC = { ver: 'M4 11V8a2 2 0 014 0V6a2 2 0 014 0v1a2 2 0 014 0v2a2 2 0 014 0v5a7 7 0 01-7 7h-2c-3 0-4-2-7-7z', sel: 'M5 3l14 8-6 2-3 6z', room: 'M4 5h16v14H4z', hall: 'M2 9h20M2 15h20', wall: 'M4 20L20 4', door: 'M4 20V6M4 6a14 14 0 0114 14H4', window: 'M2 9h20v6H2zM2 12h20', sym: 'M4 10h16v9H4zM4 13h16M7 10V6h10v4', mark: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9 16V8l6 8V8', area: 'M4 5h3M10 5h4M17 5h3v3M20 11v3M20 17v2h-3M14 19h-4M7 19H4v-3M4 13v-3M4 8V5', text: 'M5 6V4h14v2M12 4v16M9 20h6', fog: 'M4 10a4 4 0 0 1 4-4 6 6 0 0 1 11 2 4 4 0 0 1-1 8H7a4 4 0 0 1-3-6zM6 20h12', medir: 'M3 17L17 3l4 4L7 21zM8 16l2 2M11 13l2 2M14 10l2 2', apaga: 'M9 20h11M5 14l8-9 7 6-8 9H9z' };
const DICA = { room: 'Arraste para desenhar a sala', hall: 'Arraste para traçar o corredor', wall: 'Arraste para traçar a parede', door: 'Toque numa parede', window: 'Toque numa parede', sym: 'Toque para colocar', mark: 'Toque para marcar', area: 'Arraste para delimitar a área', fog: 'Arraste para cobrir com névoa (revela na apresentação)', medir: 'Toque em dois pontos para medir a distância', text: 'Toque onde o texto entra', apaga: 'Toque no que quer apagar', sel: 'Toque num elemento. Depois, arraste para mover' };
const NOMES = { room: 'Sala', hall: 'Corredor', wall: 'Parede', door: 'Porta', window: 'Janela', area: 'Área', fog: 'Névoa', text: 'Texto' };
const nomeEl = (e) => (e.t === 'sym' ? (SIMBOLOS[e.k] || ['Símbolo'])[0] : e.t === 'mark' ? nomeMarca(e) || MARCAS[e.k][0] : e.t === 'door' ? `Porta ${PORTAS[e.s].toLowerCase()}` : e.name || (e.t === 'text' ? e.text : NOMES[e.t]));

export function EditorMapa({ c, id }) {
  const m = N.pega(id);
  if (!m || m.t !== 'map' || m.c !== c) return html`<${Topo} titulo="Mapa" volta=${`#/c/${c}/mapas`}/><main><p class="vazio">Este mapa não existe mais.</p></main>`;
  return html`<${Editor} key=${id} m=${m} c=${c}/>`;
}
function Editor({ m, c }) {
  const id = m.id;
  const [editando, setEditando] = useState(!m.els.length && !m.bg), [f, setF] = useState(m.els.length || m.bg ? 'ver' : 'room'), [simb, setSimb] = useState('escada'), [marca, setMarca] = useState('npc'), [pt, setPt] = useState('fechada');
  const [seg, setSeg] = useState(false), [verSeg, setVerSeg] = useState(true), [selId, setSel] = useState(null), [medida, setMedida] = useState(null);
  const hist = useRef({ a: [], r: [] }), [, tique] = useState(0);
  const cam = useCamera(m), fundo = useFundo(m.bg);
  const ges = useRef({ d: new Map() }), rasc = useRef(null);
  const sel = m.els.find((e) => e.id === selId);
  const atual = () => N.pega(id);
  const guarda = () => { hist.current.a.push(atual().els); if (hist.current.a.length > 80) hist.current.a.shift(); hist.current.r = []; tique((n) => n + 1); };
  const poe = (els) => { guarda(); N.muda(id, { els }); };
  const mudaEl = (eid, d, semHist) => { const els = atual().els.map((e) => (e.id === eid ? { ...e, ...d } : e)); if (semHist) N.muda(id, { els }); else poe(els); };
  const passo = (de, para) => { const h = hist.current; if (!h[de].length) return; h[para].push(atual().els); N.muda(id, { els: h[de].pop() }); setSel(null); tique((n) => n + 1); };

  cam.pinta.current = () => {
    const r = rasc.current;
    let mm = m;
    if (r) mm = { ...m, els: r.novo ? [...m.els, r.el] : m.els.map((e) => (e.id === r.el.id ? r.el : e)) };
    const g = cam.contexto();
    desenha(g, mm, { px: cam.v.current.s, fundo, segredos: verSeg, sel: r && !r.novo ? r.el : sel, nomeDe: nomeMarca });
    if (medida && medida.length) {
      const px = cam.v.current.s;
      g.save(); g.scale(px, px); g.strokeStyle = '#0a7cc2'; g.fillStyle = '#0a7cc2'; g.lineWidth = 3 / px; g.setLineDash([8 / px, 5 / px]);
      g.beginPath(); g.moveTo(medida[0][0], medida[0][1]); if (medida[1]) g.lineTo(medida[1][0], medida[1][1]); g.stroke(); g.setLineDash([]);
      medida.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 7 / px, 0, 7); g.fill(); });
      g.restore();
    }
  };
  useEffect(cam.redesenha);

  const prim = useRef(true);
  useEffect(() => { if (prim.current) prim.current = false; else cam.enquadra(); }, [m.grid, m.cols, m.rows]);

  const enc = (x, y, centro) => {
    if (!m.snap) return [Math.round(x * 20) / 20, Math.round(y * 20) / 20];
    if (centro) return m.grid === 'hexagonal' ? encaixaHex(x, y) : [Math.floor(x) + 0.5, Math.floor(y) + 0.5];
    const p = m.grid === 'hexagonal' ? 2 : 1;
    return [Math.round(x * p) / p, Math.round(y * p) / p];
  };
  const ret = (x0, y0, x1, y1) => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) });

  const desce = (e) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = ges.current, p = cam.ponto(e);
    g.d.set(e.pointerId, p);
    if (g.d.size > 1) { rasc.current = null; g.modo = 'pinca'; cam.redesenha(); return; }
    const [x, y] = cam.mundo(p);
    g.ini = p; g.w = [x, y]; g.andou = false; g.modo = 'arrasta';
    if (editando && ['room', 'hall', 'area', 'fog', 'wall'].includes(f)) g.modo = 'traca';
    if (editando && f === 'sel' && sel) {
      const folga = 20 / cam.v.current.s, i = alcas(sel).findIndex(([a, b]) => Math.hypot(a - x, b - y) < folga);
      if (i >= 0) { g.modo = 'alca'; g.alca = i; } else { const t = toca(m, x, y, 10 / cam.v.current.s, verSeg); if (t && t.id === sel.id) g.modo = 'move'; }
      g.el = sel;
    }
  };
  const anda = (e) => {
    const g = ges.current, a = g.d.get(e.pointerId);
    if (!a) return;
    const p = cam.ponto(e);
    if (g.modo === 'pinca') {
      const o = [...g.d].find(([i]) => i !== e.pointerId);
      if (o) { const q = o[1], d0 = Math.hypot(a[0] - q[0], a[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d0 > 5) cam.zoom(d1 / d0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      cam.v.current.x += (p[0] - a[0]) / 2; cam.v.current.y += (p[1] - a[1]) / 2;
      g.d.set(e.pointerId, p); cam.redesenha(); return;
    }
    if (!g.andou && Math.hypot(p[0] - g.ini[0], p[1] - g.ini[1]) < 7) return;
    g.andou = true;
    const [x, y] = cam.mundo(p), [x0, y0] = g.w;
    if (g.modo === 'arrasta') { cam.v.current.x += p[0] - a[0]; cam.v.current.y += p[1] - a[1]; }
    if (g.modo === 'traca') {
      const el = { id: 'r', t: f, hid: f === 'fog' ? false : seg, ...(f === 'fog' ? { revealed: false, name: '' } : {}) };
      if (f === 'wall') { const [a1, b1] = enc(x0, y0), [a2, b2] = enc(x, y); Object.assign(el, { x1: a1, y1: b1, x2: a2, y2: b2 }); }
      else if (f === 'hall') {
        const X0 = Math.floor(x0), Y0 = Math.floor(y0), X1 = Math.floor(x), Y1 = Math.floor(y);
        const h = Math.abs(X1 - X0) >= Math.abs(Y1 - Y0);
        Object.assign(el, h ? { x: Math.min(X0, X1), y: Y0, w: Math.abs(X1 - X0) + 1, h: 1 } : { x: X0, y: Math.min(Y0, Y1), w: 1, h: Math.abs(Y1 - Y0) + 1 });
      } else { const [a1, b1] = enc(x0, y0), [a2, b2] = enc(x, y); Object.assign(el, ret(a1, b1, a2, b2)); }
      rasc.current = { novo: true, el };
    }
    if (g.modo === 'move') {
      const o = g.el;
      if (o.t === 'door' || o.t === 'window') rasc.current = { el: { ...o, ...encaixaPorta(m, x, y) } };
      else if (o.t === 'sym' || o.t === 'mark') { const [a1, b1] = enc(x, y, true); rasc.current = { el: { ...o, x: a1, y: b1 } }; }
      else { let dx = x - x0, dy = y - y0; if (m.snap && o.t !== 'text') { dx = Math.round(dx); dy = Math.round(dy); } rasc.current = { el: o.t === 'wall' ? { ...o, x1: o.x1 + dx, y1: o.y1 + dy, x2: o.x2 + dx, y2: o.y2 + dy } : { ...o, x: o.x + dx, y: o.y + dy } }; }
    }
    if (g.modo === 'alca') {
      const o = g.el, [a1, b1] = enc(x, y);
      if (o.t === 'wall') rasc.current = { el: { ...o, ...(g.alca ? { x2: a1, y2: b1 } : { x1: a1, y1: b1 }) } };
      else { const op = alcas(o)[(g.alca + 2) % 4]; rasc.current = { el: { ...o, ...ret(op[0], op[1], a1, b1) } }; }
    }
    g.d.set(e.pointerId, p); cam.redesenha();
  };
  const valido = (e) => (e.t === 'wall' ? Math.hypot(e.x2 - e.x1, e.y2 - e.y1) > 0.2 : 'w' in e ? e.w > 0.2 && e.h > 0.2 : true);
  const solta = (e) => {
    const g = ges.current; g.d.delete(e.pointerId);
    if (g.modo === 'pinca') { if (!g.d.size) g.modo = ''; return; }
    if (!g.modo) return;
    const r = rasc.current; rasc.current = null;
    if (r && valido(r.el) && e.type === 'pointerup') { if (r.novo) poe([...atual().els, { ...r.el, id: N.uid() }]); else mudaEl(r.el.id, r.el); } else if (!g.andou && e.type === 'pointerup') toque(...g.w);
    g.modo = ''; cam.redesenha();
  };
  const toque = (x, y) => {
    const folga = 12 / cam.v.current.s;
    if (f === 'medir') {
      const [a, b] = enc(x, y, true);
      setMedida((atual) => (!atual || atual.length >= 2 ? [[a, b]] : [...atual, [a, b]]));
      return;
    }
    if (!editando || f === 'ver') { const t = toca(m, x, y, folga, verSeg); if (t && t.t === 'mark') { const r = N.pega(t.ref); if (r) espia(r); else if (editando) editaEl(t.id); } return; }
    if (f === 'sel') { const t = toca(m, x, y, folga, verSeg); setSel(t ? t.id : null); return; }
    if (f === 'apaga') { const t = toca(m, x, y, folga, verSeg); if (t) { poe(atual().els.filter((k) => k.id !== t.id)); N.avisar(`${nomeEl(t)}: apagado`, ['Desfazer', () => passo('a', 'r')]); } return; }
    const [W, H] = dims(m); if (x < 0 || y < 0 || x > W || y > H) return;
    if (f === 'door') poe([...atual().els, { id: N.uid(), t: 'door', s: pt, hid: seg, ...encaixaPorta(m, x, y) }]);
    if (f === 'window') poe([...atual().els, { id: N.uid(), t: 'window', hid: seg, ...encaixaPorta(m, x, y) }]);
    if (f === 'sym') { const [a, b] = enc(x, y, true); poe([...atual().els, { id: N.uid(), t: 'sym', k: simb, x: a, y: b, a: 0, z: 1, hid: seg }]); }
    if (f === 'text') { const n = { id: N.uid(), t: 'text', x, y, z: 0.6, text: 'Texto', hid: seg }; poe([...atual().els, n]); editaEl(n.id); }
    if (f === 'mark') { const [a, b] = enc(x, y, true), n = { id: N.uid(), t: 'mark', k: marca, x: a, y: b, name: '', ref: '', hid: true }; poe([...atual().els, n]); editaEl(n.id); }
  };
  const TIPO_REF = { npc: ['npc'], criatura: ['npc'], item: ['item'], local: ['place'], pista: ['item', 'scene', 'place', 'npc'], armadilha: ['place', 'rule'] };
  const editaEl = (eid) => {
    const alvo = atual().els.find((k) => k.id === eid);
    guarda();
    N.abre(function E() {
      const e = (atual() || { els: [] }).els.find((k) => k.id === eid);
      if (!e) return html`<p class="vazio">Este elemento foi apagado.</p>`;
      const s = (d) => mudaEl(eid, d, true), r = N.pega(e.ref);
      return html`
        ${e.t === 'mark' && html`<div class="chips" style="margin-bottom:1rem">${Object.entries(MARCAS).map(([k, x]) => html`<${Chip} on=${e.k === k} onClick=${() => s({ k })}>${x[0]}<//>`)}</div>
          <div class="campo"><span>Ficha ligada</span>${r ? html`<div class="linha"><${Bt} ic=${icDe(r)} onClick=${() => espia(r)}>${r.title}<//><${Bt} k="liso" onClick=${() => s({ ref: '' })}>Desligar<//></div>`
    : html`<${Bt} ic="elo" onClick=${() => escolhe({ c, titulo: 'Ligar o marcador a…', tipos: TIPO_REF[e.k] || ['npc', 'item'], fechaAoTocar: true, toca: (x) => s({ ref: x.id }) })}>Escolher ficha<//>`}</div>
          ${!r && html`<${Campo} rotulo="Nome do marcador" v=${e.name} set=${(v) => s({ name: v })}/>`}`}
        ${['room', 'hall', 'area'].includes(e.t) && html`<${Campo} rotulo="Nome" v=${e.name} set=${(v) => s({ name: v })}/><${Liga} rotulo="Jogadores podem ler o nome" v=${e.pub} set=${(v) => s({ pub: v })}/>`}
        ${e.t === 'fog' && html`<${Campo} rotulo="Nome da área de névoa" v=${e.name} set=${(v) => s({ name: v })} ph="Ex.: Sala do trono"/><${Liga} rotulo="Revelada aos jogadores" dica="Na apresentação, dá para revelar e ocultar com um toque" v=${e.revealed} set=${(v) => s({ revealed: v })}/>`}
        ${e.t === 'text' && html`<${Campo} rotulo="Texto" v=${e.text} set=${(v) => s({ text: v })}/>`}
        ${e.t === 'door' && html`<div class="chips" style="margin-bottom:1rem">${Object.entries(PORTAS).map(([k, l]) => html`<${Chip} on=${e.s === k} onClick=${() => s({ s: k })}>${l}<//>`)}</div>`}
        ${(e.t === 'sym' || e.t === 'text') && html`<label class="campo"><span>Tamanho</span><input type="range" min="0.3" max="4" step="0.1" value=${e.z || 1} onInput=${(k) => s({ z: Number(k.target.value) })}/></label>`}
        ${e.t === 'fog' ? html`<p class="sub">A névoa cobre a área na apresentação e na versão dos jogadores até você revelar.</p>`
    : e.t === 'door' && e.s === 'secreta' ? html`<p class="sub">Porta secreta nunca aparece para os jogadores. Para revelar, mude para aberta ou fechada.</p>`
    : html`<${Liga} rotulo="Só o mestre vê" dica=${e.t === 'area' ? 'Tapa tudo o que está dentro dela até você revelar' : 'Não aparece na apresentação nem na versão dos jogadores'} v=${e.hid} set=${(v) => s({ hid: v })}/>`}`;
    }, { titulo: { mark: 'Marcador', text: 'Texto' }[alvo.t] || nomeEl(alvo) });
  };
  const copia = (e) => { const d = 1, n = { ...e, id: N.uid(), ...(e.t === 'wall' ? { x1: e.x1 + d, y1: e.y1 + d, x2: e.x2 + d, y2: e.y2 + d } : { x: e.x + d, y: e.y + d }) }; poe([...atual().els, n]); setSel(n.id); };
  const troca = (x) => { setF(x); if (x !== 'sel') setSel(null); };
  const mais = () => menu(m.title, [
    ['ajustes', 'Grade, tamanho e fundo', () => config(id)], ['elo', 'Ligar a cenas e locais', () => abreLigar(atual())], ['baixa', 'Exportar ou imprimir', () => exporta(id)],
    ['painel', 'Enquadrar o mapa', cam.enquadra], ['livro', 'Guardar na biblioteca do mestre', () => guardaNaBiblioteca(atual())], ['copia', 'Duplicar mapa', () => { const n = N.duplica(id); N.vai(N.rotaDe(n)); N.avisar(`Criado: ${n.title}`); }],
    ['lixo', 'Excluir mapa', async () => { if (await pergunta({ titulo: `Excluir “${m.title}”?`, texto: 'O mapa e o que foi desenhado nele serão apagados. As fichas ligadas continuam.', ok: 'Excluir', perigo: true })) { N.vai(`#/c/${c}/mapas`, true); N.exclui(id); } }, true]]);
  const op = f === 'sym' ? Object.entries(SIMBOLOS).map(([k, s]) => html`<button type="button" class=${simb === k ? 'on' : ''} aria-pressed=${simb === k} onClick=${() => setSimb(k)}><svg class="sim" viewBox="0 0 100 100"><path d=${s[1]}/></svg>${s[0]}</button>`)
    : f === 'mark' ? Object.entries(MARCAS).map(([k, s]) => html`<button type="button" class=${marca === k ? 'on' : ''} aria-pressed=${marca === k} onClick=${() => setMarca(k)}><b>${s[1]}</b>${s[0]}</button>`)
      : f === 'door' ? Object.entries(PORTAS).map(([k, l]) => html`<button type="button" class=${pt === k ? 'on' : ''} aria-pressed=${pt === k} onClick=${() => setPt(k)}>${l}</button>`) : null;
  const podeSeg = !['ver', 'sel', 'apaga', 'mark', 'fog', 'medir'].includes(f);
  return html`<div class="mapa-tela">
    <${Topo} titulo=${m.title} volta=${`#/c/${c}/mapas`}>
      ${editando && html`<${BtIc} n="desfaz" rot="Desfazer" disabled=${!hist.current.a.length} onClick=${() => passo('a', 'r')}/><${BtIc} n="refaz" rot="Refazer" disabled=${!hist.current.r.length} onClick=${() => passo('r', 'a')}/>`}
      <${Bt} rot="Diminuir zoom" onClick=${() => cam.zoom(0.8, cam.cv.current.clientWidth / 2, cam.cv.current.clientHeight / 2)}>−<//><${Bt} rot="Aumentar zoom" onClick=${() => cam.zoom(1.25, cam.cv.current.clientWidth / 2, cam.cv.current.clientHeight / 2)}>+<//>
      <${BtIc} n=${verSeg ? 'olho' : 'olhoN'} rot=${verSeg ? 'Esconder camada secreta' : 'Mostrar camada secreta'} aria-pressed=${verSeg} onClick=${() => setVerSeg(!verSeg)}/>
      <${BtIc} n="tela" rot="Apresentar aos jogadores" onClick=${() => apresentar(id)}/><${BtIc} n="pontos" rot="Mais ações" onClick=${mais}/>
    <//>
    <div class="palco"><canvas ref=${cam.cv} role="application" aria-label=${`Editor do mapa ${m.title}`} onPointerDown=${desce} onPointerMove=${anda} onPointerUp=${solta} onPointerCancel=${solta} onWheel=${(e) => { e.preventDefault(); cam.zoom(e.deltaY < 0 ? 1.12 : 0.89, ...cam.ponto(e)); }}></canvas>
      ${f === 'medir' && medida && medida.length === 2 ? html`<div class="dica-m"><span>${(Math.hypot(medida[1][0] - medida[0][0], medida[1][1] - medida[0][1]) * (m.scaleNum || 1.5)).toFixed(1).replace('.', ',')} ${m.scaleUnit || 'm'} (${Math.hypot(medida[1][0] - medida[0][0], medida[1][1] - medida[0][1]).toFixed(1).replace('.', ',')} casas × ${String(m.scaleNum || 1.5).replace('.', ',')} ${m.scaleUnit || 'm'})</span></div>`
        : DICA[f] && !sel && html`<div class="dica-m"><span>${DICA[f]}</span></div>`}</div>
    ${!editando ? html`<div class="ferr"><div class="linha" style="flex-wrap:wrap">
      <${Bt} ic="tela" k="forte" onClick=${() => apresentar(id)}>Mostrar aos jogadores<//>
      <${Bt} ic="lapis" onClick=${() => { setEditando(true); setF('sel'); }}>Editar mapa<//>
      ${!m.bg && html`<${Bt} ic="camera" onClick=${() => config(id)}>Imagem de fundo<//>`}
      <${Bt} ic="painel" onClick=${cam.enquadra}>Enquadrar<//>
      <${Bt} ic="mapa" onClick=${() => { setF(f === 'medir' ? 'ver' : 'medir'); setMedida(null); }}>${f === 'medir' ? 'Parar de medir' : 'Medir distância'}<//></div>
      <p class="sub" style="margin:.45rem 0 0">Consulta: arraste para mover, pinça ou +/− para zoom. Nada muda sem tocar em “Editar mapa”.</p></div>`
    : html`<div class="ferr">
      <div class="linha" style="margin-bottom:.45rem"><${Bt} ic="certo" k="forte" onClick=${() => { setEditando(false); setF('ver'); setSel(null); }}>Concluir edição<//>${!m.bg && html`<${Bt} ic="camera" onClick=${() => config(id)}>Imagem de fundo<//>`}</div>
      ${sel && html`<div class="selb"><span class="cresce"><strong>${nomeEl(sel)}</strong>${oculto(sel) && html`<small style="color:var(--sec);display:block">Só o mestre vê</small>`}</span>
        ${(sel.t === 'sym' || sel.t === 'door' || sel.t === 'window') && html`<${BtIc} n="gira" rot="Girar" onClick=${() => mudaEl(sel.id, { a: ((sel.a || 0) + (sel.t === 'sym' ? 45 : 90)) % 360 })}/>`}
        ${sel.t === 'fog' ? html`<${BtIc} n=${sel.revealed ? 'olho' : 'olhoN'} rot=${sel.revealed ? 'Cobrir com névoa' : 'Revelar aos jogadores'} onClick=${() => mudaEl(sel.id, { revealed: !sel.revealed })}/>`
        : !(sel.t === 'door' && sel.s === 'secreta') && html`<${BtIc} n=${sel.hid ? 'olhoN' : 'olho'} rot=${sel.hid ? 'Revelar aos jogadores' : 'Esconder dos jogadores'} onClick=${() => mudaEl(sel.id, { hid: !sel.hid })}/>`}
        <${BtIc} n="lapis" rot="Editar elemento" onClick=${() => editaEl(sel.id)}/><${BtIc} n="copia" rot="Duplicar elemento" onClick=${() => copia(sel)}/><${BtIc} n="lixo" rot="Apagar elemento" onClick=${() => { poe(atual().els.filter((k) => k.id !== sel.id)); setSel(null); }}/></div>`}
      ${(op || podeSeg) && html`<div class="fila op">${podeSeg && html`<button type="button" class=${'seg' + (seg ? ' on' : '')} aria-pressed=${seg} onClick=${() => setSeg(!seg)}><${Ic} n=${seg ? 'olhoN' : 'olho'} t="20"/>${seg ? 'Secreto' : 'Visível'}</button>`}${op}</div>`}
      <div class="fila" role="toolbar" aria-label="Ferramentas do mapa">${FERR.map(([k, l]) => html`<button type="button" class=${f === k ? 'on' : ''} aria-pressed=${f === k} onClick=${() => troca(k)}><svg class="ic" width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d=${FIC[k]}/></svg>${l}</button>`)}</div>
    </div>`}
  </div>`;
}

function config(id) {
  N.abre(function C() {
    const m = N.pega(id), s = (d) => N.muda(id, d), num = (k) => (v) => { if (v >= 4 && v <= 80) s({ [k]: Math.round(v) }); };
    const [c, setC] = useState(m.cols), [l, setL] = useState(m.rows);
    useEffect(() => { setC(m.cols); setL(m.rows); }, [m.bg]);
    return html`<${Campo} rotulo="Nome do mapa" v=${m.title} set=${(v) => s({ title: v })}/>
      <${Escolha} rotulo="Grade" v=${m.grid} set=${(v) => s({ grid: v })} ops=${[['quadrada', 'Quadrada'], ['hexagonal', 'Hexagonal'], ['nenhuma', 'Sem grade']]}/>
      <div class="grade"><${Campo} rotulo="Colunas" num v=${c} set=${(v) => { setC(v); num('cols')(v); }} min="4" max="80"/><${Campo} rotulo="Linhas" num v=${l} set=${(v) => { setL(v); num('rows')(v); }} min="4" max="80"/><${Campo} rotulo="Cada casa vale (texto)" v=${m.scaleTxt} set=${(v) => s({ scaleTxt: v })}/>
      <${Campo} num rotulo="Escala para medir" v=${m.scaleNum} set=${(v) => s({ scaleNum: Math.max(0.1, Number(v) || 1.5), scaleTxt: `${String(Math.max(0.1, Number(v) || 1.5)).replace('.', ',')} ${m.scaleUnit || 'm'}` })} step="0.5"/>
      <${Escolha} rotulo="Unidade" v=${m.scaleUnit || 'm'} set=${(v) => s({ scaleUnit: v, scaleTxt: `${String(m.scaleNum || 1.5).replace('.', ',')} ${v}` })} ops=${['m', 'pés', 'km', 'passos']}/></div>
      <p class="sub" style="margin:0 0 .8rem">De 4 a 80. Diminuir o mapa não apaga o que ficou de fora.</p>
      <${Liga} rotulo="Encaixar na grade" v=${m.snap} set=${(v) => s({ snap: v })}/>
      <div class="linha" style="margin:.6rem 0"><${Bt} ic="camera" onClick=${() => escolheArquivo('image/*', async (a) => { try { const im = await N.guardaImg(a, 2400); s({ bg: im.id, rows: Math.min(80, Math.max(4, Math.round((m.cols * im.h) / im.w))) }); N.avisar('Fundo aplicado. As linhas foram ajustadas à proporção da imagem.'); } catch { N.avisar('Não consegui abrir essa imagem. Tente JPG ou PNG.'); } })}>${m.bg ? 'Trocar imagem de fundo' : 'Usar imagem de fundo'}<//>${m.bg && html`<${Bt} k="liso" onClick=${() => s({ bg: '' })}>Tirar fundo<//>`}</div>
      ${m.bg && html`<label class="campo"><span>Força do fundo</span><input type="range" min="0.15" max="1" step="0.05" value=${m.bgOp} onInput=${(e) => s({ bgOp: Number(e.target.value) })}/></label>
        <p class="sub">Segredos que fazem parte da foto não são detectados: cubra-os com uma área secreta.</p>`}`;
  }, { titulo: 'Configurar mapa' });
}

/* ───────── Exportação ───────── */
function exporta(id) {
  N.abre(function X() {
    const m = N.pega(id), [modo, setModo] = useState('jogadores'), [cm, setCm] = useState(2.5), [oc, setOc] = useState('');
    const [W, H] = dims(m), pl = plano(W, H, cm || 2.5), ok = cm >= 0.5 && cm <= 9;
    const faz = async (tipo) => {
      setOc(tipo);
      await new Promise((r) => setTimeout(r, 30));
      try {
        const fundo = m.bg ? await carrega(m.bg) : null;
        await document.fonts.load("700 20px 'Alegreya Sans'");
        const nome = `${nomeArq(m.title)}-${modo}`;
        const op = { modo, fundo, nomeDe: nomeMarca };
        if (tipo === 'png') {
          const px = Math.min(100, 4000 / Math.max(W, H)), cv = document.createElement('canvas');
          cv.width = Math.round(W * px); cv.height = Math.round(H * px);
          desenha(cv.getContext('2d'), m, { ...op, px });
          const b = await new Promise((r) => cv.toBlob(r, 'image/png'));
          setOc(''); entrega(b, nome + '.png');
        } else { const b = pdfMapa(m, cm, op); setOc(''); entrega(b, nome + '.pdf', 'Imprima em “tamanho real” (100%), sem ajustar à página. No rodapé há uma régua de 5 cm para conferir.'); }
      } catch (e) { setOc(''); N.avisar('Não consegui gerar o arquivo. Tente uma escala menor.'); }
    };
    return html`<div class="rot">Versão</div><div class="linha" style="margin-bottom:1rem"><${Chip} on=${modo === 'jogadores'} onClick=${() => setModo('jogadores')}>Dos jogadores, sem segredos<//><${Chip} on=${modo === 'mestre'} onClick=${() => setModo('mestre')}>Do mestre, completa<//></div>
      <${Campo} rotulo="Tamanho impresso de cada casa (cm)" num step="0.1" min="0.5" max="9" inputmode="decimal" v=${cm} set=${setCm} dica=${ok ? `${N.plural(pl.n, 'folha A4', 'folhas A4')} (${pl.nx} × ${pl.ny}), ${pl.deitada ? 'deitadas' : 'em pé'}.` : 'Use um valor entre 0,5 e 9.'}/>
      <div class="linha fim"><${Bt} onClick=${() => faz('png')} disabled=${!!oc}>${oc === 'png' ? 'Gerando…' : 'Imagem PNG'}<//><${Bt} k="forte" onClick=${() => faz('pdf')} disabled=${!!oc || !ok}>${oc === 'pdf' ? 'Gerando…' : 'PDF para imprimir'}<//></div>`;
  }, { titulo: 'Exportar mapa' });
}
/** Divide o mapa em folhas A4, sem cortar uma casa ao meio. */
export function plano(W, H, cm) {
  const f = (lw, lh) => { const cx = Math.max(1, Math.floor((lw - 1.6) / cm + 1e-6)), cy = Math.max(1, Math.floor((lh - 2.4) / cm + 1e-6)); const nx = Math.ceil(W / cx - 1e-6), ny = Math.ceil(H / cy - 1e-6); return { cx, cy, nx, ny, n: nx * ny }; };
  const a = f(21, 29.7), b = f(29.7, 21);
  return b.n < a.n ? { ...b, deitada: true } : { ...a, deitada: false };
}
export function pdfMapa(m, cm, op) {
  const [W, H] = dims(m), p = plano(W, H, cm), pdf = new Pdf(), px = Math.max(24, Math.round((cm / 2.54) * 150)), mg = 0.8 * CM;
  for (let j = 0; j < p.ny; j++) for (let i = 0; i < p.nx; i++) {
    const w = Math.min(p.cx, W - i * p.cx), h = Math.min(p.cy, H - j * p.cy), cv = document.createElement('canvas');
    cv.width = Math.round(w * px); cv.height = Math.round(h * px);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.translate(-i * p.cx * px, -j * p.cy * px);
    desenha(g, m, { ...op, px, papel: true });
    if (p.deitada) pdf.pagina(841.89, 595.28); else pdf.pagina();
    pdf.imagem(cv, mg, mg, w * cm * CM, h * cm * CM);
    const y = pdf.p.h - 0.75 * CM;
    pdf.linha(mg, y, mg + 5 * CM, y); pdf.linha(mg, y - 4, mg, y + 4); pdf.linha(mg + 5 * CM, y - 4, mg + 5 * CM, y + 4);
    pdf.texto(`5 cm.  ${m.title}. Casa: ${String(cm).replace('.', ',')} cm${m.scaleTxt ? ` = ${m.scaleTxt}` : ''}.  Folha ${j * p.nx + i + 1} de ${p.n} (linha ${j + 1}, coluna ${i + 1})`, mg + 5 * CM + 8, y + 3, 8.5);
  }
  return pdf.blob();
}
