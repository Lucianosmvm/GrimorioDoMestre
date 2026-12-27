// Páginas do livro a partir do PDF do próprio mestre.
// O PDF é guardado só neste aparelho: não sai daqui, não vai para o site nem para o backup.
import { html, useState, useEffect, useRef } from './preact.js';
import * as N from './core.js';
import { FIGURAS } from './figuras.js';
import { Ic, Bt, BtIc, escolheArquivo } from './ui.js';

// Como a referência da ficha aparece e quanto somar à página impressa para achar a folha do PDF
const LIVROS = [
  { id: 'livro-ordem-basico', ref: 'Livro básico 0.2', nome: 'Livro básico', folhas: 192, ajuste: [[177, -4], [67, 0], [0, 2]] },
  { id: 'livro-sah', ref: 'Sobrevivendo ao Horror', nome: 'Sobrevivendo ao Horror', folhas: 226, ajuste: [[0, 1]] },
];
export function paginaDe(r) {
  const m = /^(?:Referência: )?(.+), p\. (\d+)$/m.exec(r.t === 'rule' ? r.ref || '' : r.notes || '');
  const l = m && LIVROS.find((x) => x.ref === m[1]);
  if (!l) return null;
  const imp = Number(m[2]);
  return { l, imp, folha: imp + l.ajuste.find(([de]) => imp >= de)[1] };
}

const abertos = new Map();
async function documento(id) {
  if (!abertos.has(id)) abertos.set(id, (async () => {
    const [lib, reg] = await Promise.all([import('./pdfjs.mjs'), N.pegaPdf(id)]);
    if (!reg) throw new Error('sem pdf');
    return abreBlob(lib, reg.blob);
  })().catch((e) => { abertos.delete(id); throw e; }));
  return abertos.get(id);
}
function abreBlob(lib, blob) {
  lib.GlobalWorkerOptions.workerSrc = new URL('./pdfjs-worker.mjs', import.meta.url).href;
  // lê o arquivo aos pedaços: um PDF de 70 MB não precisa caber inteiro na memória
  const faixa = new lib.PDFDataRangeTransport(blob.size, null);
  faixa.requestDataRange = (a, b) => { blob.slice(a, b).arrayBuffer().then((x) => faixa.onDataRange(a, new Uint8Array(x))); };
  return lib.getDocument({ range: faixa, rangeChunkSize: 262144, disableAutoFetch: true, disableStream: true, isEvalSupported: false }).promise;
}
async function pinta(id, folha, canvas, larg, vivo) {
  const d = await documento(id), p = await d.getPage(Math.min(d.numPages, Math.max(1, folha)));
  const v1 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: larg / v1.width });
  const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
  await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
  p.cleanup();
  if (!vivo()) return 0;
  canvas.width = c.width; canvas.height = c.height; canvas.getContext('2d').drawImage(c, 0, 0);
  return d.numPages;
}

/** Tira do PDF as figuras de todas as fichas do livro, de uma vez, e guarda no aparelho. */
async function tiraFiguras(d, id) {
  const n = LIVROS.findIndex((x) => x.id === id), porFolha = new Map(); let feitas = 0;
  for (const [k, [l, f, ...cx]] of Object.entries(FIGURAS)) if (l === n) porFolha.set(f, [...(porFolha.get(f) || []), [k, cx]]);
  const total = [...porFolha.values()].flat().length;
  for (const [f, lst] of porFolha) {
    N.avisar(`Preparando as imagens: ${feitas} de ${total}`, null, 60000);
    const p = await d.getPage(f), v = p.getViewport({ scale: 1700 / p.getViewport({ scale: 1 }).width });
    const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
    await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; p.cleanup();
    for (const [k, [x, y, w, h]] of lst) {
      const lw = w * c.width, lh = h * c.height, e = Math.min(1, 1000 / Math.max(lw, lh)), o = document.createElement('canvas');
      o.width = Math.round(lw * e); o.height = Math.round(lh * e);
      o.getContext('2d').drawImage(c, x * c.width, y * c.height, lw, lh, 0, 0, o.width, o.height);
      await N.guardaPdf({ id: 'fig-' + k, blob: await new Promise((ok) => o.toBlob(ok, 'image/jpeg', 0.85)) });
      feitas++;
    }
    c.width = 0;
  }
  return feitas;
}

/** Pede o PDF e guarda no aparelho. */
export const juntaPdf = (id, depois) => escolheArquivo('application/pdf', async (arq) => {
  const l = LIVROS.find((x) => x.id === id);
  N.avisar('Lendo o PDF…', null, 60000);
  try {
    const d = await abreBlob(await import('./pdfjs.mjs'), arq), n = d.numPages, certo = n === l.folhas;
    await N.guardaPdf({ id, blob: new Blob([arq], { type: 'application/pdf' }), folhas: n });
    abertos.delete(id);
    const q = certo ? await tiraFiguras(d, id) : 0;
    d.destroy();
    N.avisar(certo ? `Pronto: ${q} fichas com imagem.` : `PDF guardado, mas ele tem ${n} páginas e eu esperava ${l.folhas}. As imagens não foram colocadas, e as fichas podem abrir em outra página.`, null, 6000);
    if (depois) depois();
  } catch (e) { N.avisar(e && e.name === 'QuotaExceededError' ? 'Não há espaço neste aparelho para guardar o PDF.' : 'Não consegui abrir esse arquivo. Escolha o PDF do livro.', null, 6000); }
});
export const tiraPdf = (id) => { abertos.delete(id); const n = LIVROS.findIndex((x) => x.id === id); return N.apagaPdfs([id, ...Object.keys(FIGURAS).filter((k) => FIGURAS[k][0] === n).map((k) => 'fig-' + k)]); };
export const temPdf = (id) => N.pdfs.has(id);
export const livroPdf = (id) => LIVROS.find((x) => x.id === id);

/** Convite no painel, enquanto falta algum PDF. */
export function FaltaPdf({ sistema }) {
  const [fora, setFora] = useState(() => { try { return localStorage.getItem('gm-sempdf') === '1'; } catch { return false; } });
  const l = N.livrosDe(sistema).map((k) => livroPdf(k.id)).filter((x) => x && !temPdf(x.id));
  if (fora || !l.length) return null;
  return html`<div class="aviso" style="margin-top:1rem"><p><strong>Imagens do livro</strong></p><p>Escolha o PDF que você tem. O app tira as figuras dele e coloca nas fichas. Tudo fica só neste aparelho.</p>
    <div class="linha" style="margin-top:.6rem">${l.map((x) => html`<${Bt} ic="livro" onClick=${() => juntaPdf(x.id)}>${x.nome}<//>`)}<${Bt} k="liso" onClick=${() => { try { localStorage.setItem('gm-sempdf', '1'); } catch { /* sem armazenamento */ } setFora(true); }}>Agora não<//></div></div>`;
}
function Folha({ id, folha, larg, k }) {
  const ref = useRef(), [e, setE] = useState('lendo');
  useEffect(() => { let v = true; setE('lendo'); pinta(id, folha, ref.current, larg, () => v).then(() => v && setE('')).catch(() => v && setE('erro')); return () => { v = false; }; }, [id, folha, larg]);
  return html`<canvas ref=${ref} class=${k + (e ? ' ' + e : '')} aria-hidden="true"></canvas>`;
}
/** Convite na ficha: miniatura da página, ou o pedido do PDF. */
export function NoLivro({ r }) {
  const p = paginaDe(r);
  if (!p) return null;
  const tem = temPdf(p.l.id), abre = () => N.abre(Leitor, { titulo: r.title, r, p });
  return html`<button type="button" class="nolivro" onClick=${tem ? abre : () => juntaPdf(p.l.id, abre)}>${tem ? html`<${Folha} id=${p.l.id} folha=${p.folha} larg=${220} k="folhinha"/>` : html`<span class="folhinha semf"><${Ic} n="livro" t="30"/></span>`}
    <span class="cresce"><strong>Ver no livro, página ${p.imp}</strong><small>${tem ? 'Texto completo e ilustração. Dá para recortar a figura para esta ficha.' : `Escolha o PDF de ${p.l.nome} no seu celular. Ele fica só neste aparelho.`}</small></span></button>`;
}
function Leitor({ r, p }) {
  const [f, setF] = useState(p.folha), [z, setZ] = useState(1), [rec, setRec] = useState(false), [cx, setCx] = useState(null), [oc, setOc] = useState(false);
  const cv = useRef(), ini = useRef(null), [est, setEst] = useState('lendo'), tot = useRef(p.l.folhas);
  useEffect(() => { let v = true; setEst('lendo'); setCx(null); pinta(p.l.id, f, cv.current, z > 1.2 ? 1900 : 1200, () => v).then((n) => { if (v) { tot.current = n; setEst(''); } }).catch(() => v && setEst('erro')); return () => { v = false; }; }, [f, z > 1.2]);
  const pos = (e) => { const b = cv.current.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))]; };
  const anda = (e) => { if (!ini.current) return; const [a, b] = ini.current, [c, d] = pos(e); setCx([Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)]); };
  const usa = async () => {
    setOc(true);
    try {
      const g = document.createElement('canvas'), s = cv.current; await pinta(p.l.id, f, g, 2200, () => true);
      const o = document.createElement('canvas'); o.width = Math.round(cx[2] * g.width); o.height = Math.round(cx[3] * g.height);
      o.getContext('2d').drawImage(g, cx[0] * g.width, cx[1] * g.height, o.width, o.height, 0, 0, o.width, o.height);
      const im = await N.guardaImg(await new Promise((ok) => o.toBlob(ok, 'image/png')), 1100);
      const alvo = r.livro ? N.traz(r) : r; N.muda(alvo.id, { img: im.id });
      N.fecha(() => N.avisar(r.livro ? `${alvo.title}: na campanha, com imagem.` : 'Imagem na ficha.', r.livro ? ['Abrir', () => N.vai(N.rotaDe(alvo))] : null));
    } catch { N.avisar('Não consegui recortar. Tente de novo.'); }
    setOc(false);
  };
  const podeRec = r.t !== 'scene', bom = cx && cx[2] > 0.03 && cx[3] > 0.02;
  return html`<div class="leitor-b"><${BtIc} n="volta" rot="Página anterior" disabled=${f <= 1} onClick=${() => setF(f - 1)}/><span>${est === 'lendo' ? 'Abrindo…' : `Folha ${f}`}</span><${BtIc} n="dir" rot="Próxima página" disabled=${f >= tot.current} onClick=${() => setF(f + 1)}/>
      <span class="cresce"></span><${Bt} rot="Diminuir" disabled=${z <= 1} onClick=${() => setZ(Math.max(1, z - 0.5))}>−<//><${Bt} rot="Aumentar" disabled=${z >= 3} onClick=${() => setZ(Math.min(3, z + 0.5))}>+<//></div>
    ${est === 'erro' && html`<p class="aviso ruim">Não consegui abrir esta página do PDF.</p>`}
    <div class="leitor"><div style=${`width:${z * 100}%;position:relative`}><canvas ref=${cv} class=${rec ? 'recorta' : ''} role="img" aria-label=${`Página do livro sobre ${r.title}`}
      onPointerDown=${(e) => { if (!rec) return; e.currentTarget.setPointerCapture(e.pointerId); ini.current = pos(e); setCx(null); }} onPointerMove=${anda} onPointerUp=${() => { ini.current = null; }} onPointerCancel=${() => { ini.current = null; }}></canvas>
      ${cx && html`<i class="corte" style=${`left:${cx[0] * 100}%;top:${cx[1] * 100}%;width:${cx[2] * 100}%;height:${cx[3] * 100}%`}></i>`}</div></div>
    ${podeRec && html`<div class="linha fim leitor-p">${rec ? html`<span class="cresce sub">${bom ? '' : 'Arraste em volta da figura.'}</span><${Bt} onClick=${() => { setRec(false); setCx(null); }}>Cancelar<//><${Bt} k="forte" disabled=${!bom || oc} onClick=${usa}>${oc ? 'Recortando…' : 'Usar na ficha'}<//>` : html`<${Bt} ic="camera" onClick=${() => setRec(true)}>Recortar figura para a ficha<//>`}</div>`}`;
}
