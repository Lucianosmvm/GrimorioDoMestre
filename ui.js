// Componentes compartilhados
import { html, useState, useEffect, useRef, useLayoutEffect } from './preact.js';
import * as N from './core.js';

const P = {
  volta: 'M15 5l-7 7 7 7', busca: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L20 20', mais: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', pontos: 'M12 5.5v.01M12 12v.01M12 18.5v.01', lapis: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  lixo: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5', copia: 'M9 9h11v11H9zM15 9V4H4v11h5', elo: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.700l1-1',
  painel: 'M12 3l9 9-9 9-9-9zM12 15a3 3 0 100-6 3 3 0 000 6z', historia: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6', fichas: 'M4 6h11v14H4zM8 6V3h12v14h-5M7.500 11h4M7.500 15h4',
  mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', sessao: 'M8 5v14l11-7z',
  olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', olhoN: 'M4 4l16 16M9 5.500A10 10 0 0112 5c6 0 10 7 10 7a18 18 0 01-3 3.700M6 7.500A18 18 0 002 12s4 7 10 7a9.500 9.500 0 004-.9',
  scene: 'M4 9h16v11H4zM4 9l2-5 15 2-1 3M9 4.500L8 9M15 5.300L14 9', place: 'M12 21s7-6.500 7-12a7 7 0 00-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  npc: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 3.500-7 8-7s8 2 8 7', criatura: 'M5 4l3 4h8l3-4v9a7 7 0 01-14 0zM9 12v.01M15 12v.01M9 16l1.500-1L12 16l1.500-1 1.500 1',
  ritual: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 5l6 10.500H6z', poder: 'M13 3L5 14h6l-1 7 8-11h-6z', classe: 'M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2 2 4-4', livro: 'M4 5c3-1 6-.5 8 1 2-1.500 5-2 8-1v14c-3-1-6-.5-8 1-2-1.500-5-2-8-1zM12 6v14',
  item: 'M8 11a4 4 0 100-8 4 4 0 000 8zM11 10l9 9M16 15l2-2M18.500 17.500l2-2', rule: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', encounter: 'M5 4l11 11M19 4L8 15M13 18l5-5M11 18l-5-5M17 17l3 3M7 17l-3 3',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 3', diary: 'M6 3h13v18H6zM6 3v18M10 8h5M10 12h5', lib: 'M4 5c3-1 6-.5 8 1 2-1.500 5-2 8-1v14c-3-1-6-.5-8 1-2-1.500-5-2-8-1zM12 6v14', cima: 'M6 15l6-6 6 6', baixo: 'M6 9l6 6 6-6', dir: 'M9 5l7 7-7 7', certo: 'M5 13l4 4L19 7', alca: 'M8 7v.01M8 12v.01M8 17v.01M15 7v.01M15 12v.01M15 17v.01',
  desfaz: 'M9 7L4 12l5 5M4 12h10a6 6 0 010 12', refaz: 'M15 7l5 5-5 5M20 12H10a6 6 0 000 12', gira: 'M20 12a8 8 0 11-2.500-5.800M20 3v5h-5', envia: 'M4 12l16-8-6 16-3-6z', tela: 'M3 5h18v12H3zM9 21h6M12 17v4', baixa: 'M12 4v11M7 11l5 5 5-5M5 20h14', camera: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 16.500a3.500 3.500 0 100-7 3.500 3.500 0 000 7z', chave: 'M8 11a4 4 0 100-8 4 4 0 000 8zM11 10l9 9M16 15l2-2',
};
export const Ic = ({ n, t = 22 }) => html`<svg class="ic" width=${t} height=${t} viewBox="0 0 24 24" aria-hidden="true"><path d=${P[n] || P.painel} /></svg>`;
export const Estrela = ({ on, t = 22 }) => html`<svg class=${'ic' + (on ? ' cheia' : '')} width=${t} height=${t} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z"/></svg>`;
/** Aba (e ícone) de cada ficha: criaturas, rituais, habilidades e classes têm lugar próprio. */
const ABA_REGRA = { Ritual: 'ritual', Poder: 'poder', Classe: 'classe', Trilha: 'classe', Origem: 'classe' };
export const icDe = (r) => (r.t === 'npc' && r.kind === 'criatura' ? 'criatura' : r.t === 'rule' ? ABA_REGRA[r.kind] || 'rule' : r.t);
export const baseDe = (aba) => (aba === 'criatura' ? 'npc' : ['ritual', 'poder', 'classe'].includes(aba) ? 'rule' : aba);

/** Ícones por tipo de item e cor por elemento, desenhados para este app. */
const DESENHO = {
  corte: 'M20 4l-1 5L9 19l-4-4L15 5zM4 14l6 6M7 17l-3 3', impacto: 'M12 4h8v6h-8zM12 8L4 19M8 20l-4-3', disparo: 'M7 3c9 2 12 9 14 14M7 3l14 14M4 20L16 8M12 8h4v4M4 20l1-4M4 20l4-1',
  fogo: 'M3 8h17v4h-8l-1 3H8l-1 5H3l2-8H3zM16 8V6', pesada: 'M2 9h16v5H2zM18 7h3v9h-3zM7 14l-1 5h3l1-5M12 14l3 5M5 9V6h4v3', Munição: 'M6 20V10c0-3 1-5 2-6 1 1 2 3 2 6v10zM14 20V10c0-3 1-5 2-6 1 1 2 3 2 6v10zM6 16h4M14 16h4',
  Proteção: 'M12 3l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6zM12 3v18', Acessório: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16M12 12v3', Explosivo: 'M11 21a7 7 0 100-14 7 7 0 000 14zM14 8l2-3 3 1M19 6l2-2M11 11a3 3 0 00-3 3',
  'Item operacional': 'M14 7a4 4 0 015-4l-2.500 2.500 2 2L21 5a4 4 0 01-5 5L7 20l-3-3 10-9z', 'Item paranormal': 'M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z', 'Item amaldiçoado': 'M12 3c5 0 8 3 8 8 0 3-1 4-3 5v4H7v-4c-2-1-3-2-3-5 0-5 3-8 8-8zM9 11v1M15 11v1M10 20v-3M14 20v-3',
  Modificação: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.500 5.500l2 2M16.500 16.500l2 2M18.500 5.500l-2 2M7.500 16.500l-2 2', Maldição: 'M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6zM12 8v8M12 18v3M7 17l-1 3M17 17l1 3', Documento: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h3',
};
function desenhoDe(r) {
  if (r.t !== 'item' || !r.stats) return '';
  const { tipo } = r.stats, g = `${r.tags || ''}`;
  if (tipo !== 'Arma') return DESENHO[tipo] || '';
  if (/pesada/.test(g)) return DESENHO.pesada;
  if (/fogo/.test(g) || r.stats.tdano === 'Balístico') return DESENHO.fogo;
  if (/disparo/.test(g)) return DESENHO.disparo;
  return r.stats.tdano === 'Impacto' ? DESENHO.impacto : DESENHO.corte;
}
/** Figura tirada do PDF do mestre. */
export function Fig({ r, k }) {
  const id = N.figDe(r), [u, setU] = useState('');
  useEffect(() => { let v = true; setU(''); if (id) N.urlFig(id).then((x) => v && setU(x)); return () => { v = false; }; }, [id]);
  return html`<img class=${k} src=${u || 'data:,'} alt=${k === 'mini' ? '' : r.title} data-fig=${r.t === 'rule' && r.kind === 'Ritual' ? 'ritual' : null}/>`;
}
export function Selo({ r }) {
  if (N.figDe(r)) return html`<${Fig} r=${r} k="mini"/>`;
  const d = desenhoDe(r), el = r.stats && r.stats.elemento;
  return html`<span class="semimg" data-el=${el ? N.semAcento(el) : null}>${d ? html`<svg class="ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d=${d}/></svg>` : html`<${Ic} n=${icDe(r)}/>`}</span>`;
}
export const TIPOS = {
  scene: { um: 'Cena', varios: 'Cenas', nova: 'Nova cena' }, npc: { um: 'NPC', varios: 'NPCs', nova: 'Novo NPC' }, criatura: { um: 'Criatura', varios: 'Criaturas', nova: 'Nova criatura' },
  place: { um: 'Local', varios: 'Locais', nova: 'Novo local' }, item: { um: 'Item', varios: 'Itens', nova: 'Novo item' },
  ritual: { um: 'Ritual', varios: 'Rituais', nova: 'Novo ritual' }, poder: { um: 'Habilidade', varios: 'Habilidades', nova: 'Nova habilidade' }, classe: { um: 'Classe', varios: 'Classes e origens', nova: 'Nova trilha ou origem' }, rule: { um: 'Regra', varios: 'Regras', nova: 'Nova regra' },
  encounter: { um: 'Encontro', varios: 'Encontros', nova: 'Novo encontro' }, map: { um: 'Mapa', varios: 'Mapas', nova: 'Novo mapa' },
};
export const tipoDe = (r) => (r.t === 'rule' ? { ...TIPOS[icDe(r)], um: r.kind } : TIPOS[icDe(r)]);

export const Bt = ({ children, onClick, k = '', ic, rot, ...p }) => html`<button type="button" class=${'bt ' + k} onClick=${onClick} aria-label=${rot} ...${p}>${ic && html`<${Ic} n=${ic}/>`}${children}</button>`;
export const BtIc = ({ n, rot, onClick, k = '', ...p }) => html`<button type="button" class=${'btic ' + k} aria-label=${rot} title=${rot} onClick=${onClick} ...${p}><${Ic} n=${n}/></button>`;
export const Ir = ({ h, k, children, ...p }) => html`<a class=${k} href=${h} onClick=${(e) => { e.preventDefault(); N.vai(h); }} ...${p}>${children}</a>`;
export const Chip = ({ on, onClick, children, k = '' }) => html`<button type="button" class=${'chip ' + k + (on ? ' on' : '')} aria-pressed=${!!on} onClick=${onClick}>${children}</button>`;
export const Vazio = ({ children }) => html`<p class="vazio">${children}</p>`;

export function Topo({ titulo, volta, children, sub }) {
  return html`<header class="topo">
    ${volta && html`<${Ir} h=${volta} k="btic" aria-label="Voltar"><${Ic} n="volta"/><//>`}
    <div class="topo-t"><strong>${titulo}</strong>${sub && html`<small>${sub}</small>`}</div>
    ${children}
  </header>`;
}
export function Abas({ c, atual }) {
  const a = [['painel', 'Painel', ''], ['historia', 'História', '/historia'], ['sessao', 'Sessão', '/sessao'], ['fichas', 'Fichas', '/fichas'], ['mapa', 'Mapas', '/mapas']];
  return html`<nav class="abas" aria-label="Seções da campanha">${a.map(([i, l, h]) => html`<${Ir} h=${`#/c/${c}${h}`} k=${(atual === i ? 'on ' : '') + (i === 'sessao' ? 'principal' : '')} aria-current=${atual === i ? 'page' : null}><${Ic} n=${i}/><span>${l}</span><//>`)}</nav>`;
}
/** Miniatura da ficha: imagem própria, figura do PDF do mestre ou ícone do tipo. */
export function Mini({ r }) {
  if (!r) return html`<span class="semimg"><${Ic} n="npc"/></span>`;
  if (r.img) return html`<${Foto} id=${r.img} k="mini"/>`;
  return html`<${Selo} r=${r}/>`;
}

/* ───────── Painéis ───────── */
export function Paineis() {
  const ps = N.usePaineis(), r = N.recadoAtual();
  useEffect(() => { document.body.classList.toggle('preso', ps.length > 0); });
  useEffect(() => { const f = (e) => { if (e.key === 'Escape' && ps.length) N.fecha(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  return html`${ps.map((p) => (p.props.cru ? html`<${p.comp} key=${p.id} ...${p.props}/>` : html`<${Painel} key=${p.id} p=${p}/>`))}
    ${r && html`<div class="recado" role="status"><span>${r.texto}</span>${r.acao && html`<button type="button" onClick=${() => { const f = r.acao[1]; N.limpaRecado(); f(); }}>${r.acao[0]}</button>`}</div>`}`;
}
function Painel({ p }) {
  const ref = useRef();
  useEffect(() => {
    const antes = document.activeElement;
    const alvo = ref.current.querySelector('[data-foco]') || ref.current;
    alvo.focus({ preventScroll: true });
    if (alvo.select) alvo.select();
    return () => antes && antes.focus && antes.focus({ preventScroll: true });
  }, []);
  const prende = (e) => {
    if (e.key !== 'Tab') return;
    const f = [...ref.current.querySelectorAll('button,a,input,textarea,select')].filter((x) => !x.disabled && x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
  };
  return html`<div class="fundo" onClick=${(e) => e.target === e.currentTarget && N.fecha()}>
    <section class="painel" role="dialog" aria-modal="true" aria-label=${p.props.titulo || 'Painel'} tabindex="-1" ref=${ref} onKeyDown=${prende}>
      <div class="painel-t"><h2>${p.props.titulo}</h2><${BtIc} n="x" rot="Fechar" onClick=${() => N.fecha()}/></div>
      <div class="painel-c"><${p.comp} ...${p.props}/></div>
    </section></div>`;
}

/** Pergunta com confirmação. Resolve true só se a pessoa tocar no botão de ação. */
export const pergunta = ({ titulo, texto, ok, perigo }) => new Promise((res) => {
  let r = false;
  N.abre(() => html`<p>${texto}</p><div class="linha fim"><${Bt} onClick=${() => N.fecha()}>Cancelar<//><${Bt} k=${perigo ? 'perigo' : 'forte'} onClick=${() => { r = true; N.fecha(); }}>${ok}<//></div>`, { titulo, aoSair: () => setTimeout(() => res(r)) });
});
export const pedeTexto = ({ titulo, rotulo = 'Nome', valor = '', ok = 'Criar', ph }) => new Promise((res) => {
  let r = null;
  N.abre(function F() {
    const [v, set] = useState(valor);
    const vai = (e) => { e.preventDefault(); if (v.trim()) { r = v.trim(); N.fecha(); } };
    return html`<form onSubmit=${vai}><label class="campo"><span>${rotulo}</span><input data-foco value=${v} placeholder=${ph} onInput=${(e) => set(e.target.value)} enterkeyhint="done"/></label>
      <div class="linha fim"><${Bt} onClick=${() => N.fecha()}>Cancelar<//><button class="bt forte" disabled=${!v.trim()}>${ok}</button></div></form>`;
  }, { titulo, aoSair: () => setTimeout(() => res(r)) });
});
/** Menu de ações: [[icone, texto, função, perigo?]] */
export const menu = (titulo, itens) => N.abre(() => html`<div class="menu">${itens.filter(Boolean).map(([i, l, f, p]) => html`<button type="button" class=${p ? 'perigo' : ''} onClick=${() => N.fecha(f)}><${Ic} n=${i}/>${l}</button>`)}</div>`, { titulo });

/* ───────── Campos com gravação automática ───────── */
export function Campo({ rotulo, v, set, longo, num, ph, secreto, k = '', tipo, dica, ...p }) {
  const ref = useRef();
  useLayoutEffect(() => { const e = ref.current; if (longo && e) { e.style.height = 'auto'; e.style.height = Math.max(76, e.scrollHeight + 2) + 'px'; } }, [v]);
  const mexe = (e) => set(num ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value);
  return html`<label class=${`campo ${k} ${secreto ? 'secreto' : ''}`}><span>${secreto && html`<${Ic} n="olhoN" t="15"/>`}${rotulo}</span>
    ${longo ? html`<textarea ref=${ref} value=${v ?? ''} placeholder=${ph} onInput=${mexe} ...${p}></textarea>` : html`<input ref=${ref} type=${num ? 'number' : tipo || 'text'} inputmode=${num ? 'numeric' : null} value=${v ?? ''} placeholder=${ph} onInput=${mexe} ...${p}/>`}
    ${dica && html`<small>${dica}</small>`}</label>`;
}
export const Escolha = ({ rotulo, v, set, ops, vazio, k = '' }) => html`<label class=${'campo ' + k}><span>${rotulo}</span><select value=${v ?? ''} onChange=${(e) => set(e.target.value)}>
  ${vazio !== undefined && html`<option value="">${vazio}</option>`}${ops.map((x) => { const [a, b] = Array.isArray(x) ? x : [x, x]; return html`<option value=${a} selected=${a === v}>${b}</option>`; })}</select></label>`;
export const Liga = ({ rotulo, v, set, dica }) => html`<label class="liga"><input type="checkbox" checked=${!!v} onChange=${(e) => set(e.target.checked)}/><span>${rotulo}${dica && html`<small>${dica}</small>`}</span></label>`;

export function escolheArquivo(accept, f) {
  const i = document.createElement('input');
  i.type = 'file'; if (accept) i.accept = accept; i.style.display = 'none';
  i.onchange = () => { if (i.files[0]) f(i.files[0]); i.remove(); };
  document.body.append(i); i.click();
}
export function CampoImg({ r, k = 'img', rotulo = 'Imagem' }) {
  const d = N.useImg(r[k]);
  const [oc, setOc] = useState(false);
  const troca = () => escolheArquivo('image/*', async (a) => {
    setOc(true);
    try { const im = await N.guardaImg(a); N.muda(r.id, { [k]: im.id }); } catch { N.avisar('Não consegui abrir essa imagem. Tente um arquivo JPG ou PNG.'); }
    setOc(false);
  });
  return html`<div class="campo-img">${d && html`<img src=${d} alt=""/>`}<div class="linha"><${Bt} ic="camera" onClick=${troca} disabled=${oc}>${oc ? 'Preparando…' : r[k] ? `Trocar ${rotulo.toLowerCase()}` : `Adicionar ${rotulo.toLowerCase()}`}<//>
    ${r[k] && html`<${Bt} k="liso" onClick=${() => N.muda(r.id, { [k]: '' })}>Tirar<//>`}</div></div>`;
}
export const Foto = ({ id, k, alt = '' }) => { const d = N.useImg(id); return id ? html`<img class=${k} src=${d || 'data:,'} alt=${alt}/>` : null; };

/** Lista que se reordena arrastando a alça (ou com as setas do teclado). */
export function Ordena({ itens, linha, move, rotulo }) {
  const ref = useRef(), st = useRef(null);
  const [d, setD] = useState(null);
  const desce = (i) => (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const caixas = [...ref.current.children].map((x) => x.getBoundingClientRect());
    st.current = { i, y: e.clientY, caixas, para: i };
    setD({ i, dy: 0, para: i });
  };
  const anda = (e) => {
    const s = st.current; if (!s) return;
    const dy = e.clientY - s.y, meio = s.caixas[s.i].top + s.caixas[s.i].height / 2 + dy;
    let para = s.i;
    s.caixas.forEach((c, j) => { const m = c.top + c.height / 2; if (j < s.i && meio < m) para = Math.min(para, j); if (j > s.i && meio > m) para = Math.max(para, j); });
    s.para = para; setD({ i: s.i, dy, para });
  };
  const solta = () => { const s = st.current; st.current = null; setD(null); if (s && s.para !== s.i) move(s.i, s.para); };
  const tecla = (i) => (e) => { const p = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1; if (p >= 0 && p < itens.length) { e.preventDefault(); move(i, p); } };
  return html`<div class="ordena" ref=${ref}>${itens.map((r, i) => {
    let y = 0;
    if (d && st.current) { const h = st.current.caixas[d.i].height; y = i === d.i ? d.dy : i > d.i && i <= d.para ? -h : i < d.i && i >= d.para ? h : 0; }
    return html`<div class=${'ord' + (d && d.i === i ? ' pega' : '')} key=${r.id} style=${y ? `transform:translateY(${y}px)` : ''}>
      <button type="button" class="alca" aria-label=${`Mover ${rotulo(r)}. Arraste ou use as setas.`} onPointerDown=${desce(i)} onPointerMove=${anda} onPointerUp=${solta} onPointerCancel=${solta} onKeyDown=${tecla(i)}><${Ic} n="alca"/></button>
      ${linha(r)}</div>`;
  })}</div>`;
}
export function reordena(itens, de, para) {
  const a = [...itens]; a.splice(para, 0, a.splice(de, 1)[0]);
  a.forEach((r, i) => { if (r.order !== i) N.muda(r.id, { order: i }); });
}

/* ───────── Entregar arquivo: baixar ou compartilhar ───────── */
export function entrega(blob, nome, texto) {
  const url = URL.createObjectURL(blob);
  const arq = new File([blob], nome, { type: blob.type });
  const pode = navigator.canShare && navigator.canShare({ files: [arq] });
  N.abre(() => html`<p>${texto || 'O arquivo está pronto.'}</p><p class="nome-arq">${nome} <small>(${blob.size > 1e6 ? (blob.size / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(blob.size / 1000)) + ' KB'})</small></p>
    <div class="linha fim">${pode && html`<${Bt} ic="envia" onClick=${() => navigator.share({ files: [arq] }).catch(() => {})}>Compartilhar<//>`}<a class="bt forte" download=${nome} href=${url}><${Ic} n="baixa"/>Baixar</a></div>`,
  { titulo: 'Arquivo pronto', aoSair: () => setTimeout(() => URL.revokeObjectURL(url), 60000) });
}
export const nomeArq = (s) => N.semAcento(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'grimorio';
/** Mantém a tela acesa enquanto o componente estiver aberto. */
export function useTelaAcesa() {
  useEffect(() => {
    let t = null, vivo = true;
    const pede = () => { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((x) => { if (vivo) t = x; else x.release(); }).catch(() => {}); };
    pede(); document.addEventListener('visibilitychange', pede);
    return () => { vivo = false; document.removeEventListener('visibilitychange', pede); if (t) t.release(); };
  }, []);
}
