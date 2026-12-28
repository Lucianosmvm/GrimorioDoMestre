// Desenho do mapa em canvas. Usado pelo editor, pela apresentação e pela exportação.
// Unidade: 1 = um quadrado (ou hexágono) da grade.

// Símbolos em uma caixa de 100 x 100
export const SIMBOLOS = {
  escada: ['Escada', 'M15 10H85V90H15ZM15 26H85M15 42H85M15 58H85M15 74H85M50 82V22M40 32L50 20L60 32'],
  cama: ['Cama', 'M20 8H80V92H20ZM20 38H80M30 14H70V30H30Z'], mesa: ['Mesa', 'M10 25H90V75H10ZM18 33H82V67H18Z'], mesaR: ['Mesa redonda', 'M50 12A38 38 0 1 0 50 88A38 38 0 1 0 50 12Z'],
  cadeira: ['Cadeira', 'M25 35H75V85H25ZM25 18H75V30H25Z'], sofa: ['Sofá', 'M8 25H92V78H8ZM22 42H78V78M22 42V78M50 42V78'], estante: ['Estante', 'M8 32H92V68H8ZM22 32V68M34 32V68M42 32V68M58 32V68M70 32V68M80 32V68'],
  bau: ['Baú', 'M12 28H88V78H12ZM12 46H88M43 40H57V56H43Z'], barril: ['Barril', 'M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14ZM50 28A22 22 0 1 0 50 72A22 22 0 1 0 50 28Z'], caixa: ['Caixa', 'M14 14H86V86H14ZM14 14L86 86M86 14L14 86'],
  arvore: ['Árvore', 'M50 6C68 6 72 20 82 26C96 36 92 54 86 62C84 80 70 88 56 86C44 98 24 90 20 76C4 70 4 48 16 40C12 22 32 6 50 6ZM50 42A8 8 0 1 0 50 58A8 8 0 1 0 50 42Z'], arbusto: ['Arbusto', 'M30 78C12 78 10 56 24 50C20 32 40 24 50 34C62 22 82 34 76 50C92 56 88 78 70 78Z'],
  pedra: ['Pedra', 'M16 68L26 36L52 20L80 34L88 66L66 82L32 82ZM26 36L48 48L52 20M48 48L66 82'], agua: ['Água', 'M8 32Q22 18 36 32T64 32T92 32M8 52Q22 38 36 52T64 52T92 52M8 72Q22 58 36 72T64 72T92 72'],
  fogueira: ['Fogueira', 'M18 88L82 72M18 72L82 88M50 10C54 28 74 36 70 54C68 66 60 70 50 70C38 70 30 62 32 50C34 42 40 42 42 34C46 28 48 20 50 10Z'], lareira: ['Lareira', 'M8 20H92V80H72V44H28V80H8ZM50 50C54 60 60 64 56 74C52 80 46 80 43 74C41 66 48 62 50 50Z'],
  poco: ['Poço', 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10ZM50 26A24 24 0 1 0 50 74A24 24 0 1 0 50 26ZM22 22L34 34M78 22L66 34M22 78L34 66M78 78L66 66'], coluna: ['Coluna', 'M50 22A28 28 0 1 0 50 78A28 28 0 1 0 50 22Z', 1],
  estatua: ['Estátua', 'M18 18H82V82H18ZM50 28A10 10 0 1 0 50 48A10 10 0 1 0 50 28ZM32 74C32 58 40 52 50 52S68 58 68 74Z'], altar: ['Altar', 'M10 30H90V70H10ZM50 36V64M38 46H62M20 30V16M80 30V16'],
  circulo: ['Círculo ritual', 'M50 6A44 44 0 1 0 50 94A44 44 0 1 0 50 6ZM50 16L80 68H20ZM50 84L20 32H80Z'], mancha: ['Mancha', 'M46 22C58 16 60 30 70 32C86 34 88 52 76 58C74 74 60 72 52 80C42 88 30 76 30 66C14 64 12 46 26 42C28 30 36 28 46 22ZM84 74A5 5 0 1 0 84 84A5 5 0 1 0 84 74ZM16 20A4 4 0 1 0 16 28A4 4 0 1 0 16 20Z', 1],
  corpo: ['Corpo', 'M50 10A11 11 0 1 0 50 32A11 11 0 1 0 50 10ZM50 32V64M50 42L22 54M50 42L78 50M50 64L32 90M50 64L70 88'], vela: ['Vela', 'M38 46H62V88H38ZM50 46V36M50 10C58 22 60 28 50 36C40 28 42 22 50 10Z'],
  pc: ['Computador', 'M14 16H86V64H14ZM40 64V78M60 64V78M28 82H72M24 26H76V54H24Z'], pia: ['Pia', 'M14 14H86V86H14ZM50 32A20 20 0 1 0 50 74A20 20 0 1 0 50 32ZM50 14V42'], vaso: ['Vaso sanitário', 'M28 8H72V30H28ZM50 30C74 30 76 60 66 78C60 90 40 90 34 78C24 60 26 30 50 30Z'],
  tesouro: ['Tesouro', 'M12 38h76v48H12ZM12 38c0-16 17-26 38-26s38 10 38 26M44 52h12v16H44Z'], chave: ['Chave', 'M30 50a18 18 0 1 0 0 .1M44 38L86 12M70 22l10 12M56 30l8 10'],
  portal: ['Portal', 'M22 92V42a28 28 0 0 1 56 0v50M34 92V46a16 16 0 0 1 32 0v46'], tenda: ['Tenda', 'M50 12L94 88H6ZM50 44L72 88H28Z'],
  ponte: ['Ponte', 'M4 70c16-24 76-24 92 0M12 70v18M50 58v30M88 70v18M4 82h92'], bandeira: ['Bandeira', 'M26 96V8M26 12h52l-12 14 12 14H26'],
  caveira: ['Caveira', 'M50 8a30 26 0 0 1 30 26c0 12-6 18-12 22v14H32V56C26 52 20 46 20 34A30 26 0 0 1 50 8ZM38 40h.1M62 40h.1M42 70v-8M50 70v-8M58 70v-8'],
  armadilha: ['Armadilha', 'M10 86l14-34 12 22 14-40 14 40 12-22 14 34ZM6 90h88'], fogueira2: ['Acampamento', 'M50 8L92 88H8ZM50 34L74 88H26M38 74h24'],
  carro: ['Carro', 'M28 6Q50 0 72 6L78 30V88Q50 100 22 88V30ZM30 34H70L66 48H34ZM32 80H68L64 70H36Z'], cerca: ['Cerca', 'M5 40H95M5 60H95M15 28V74M38 28V74M62 28V74M85 28V74'], grade: ['Grade', 'M10 10H90V90H10ZM30 10V90M50 10V90M70 10V90M10 50H90'],
};
export const MARCAS = { npc: ['NPC', 'N', '#2f5d8a'], criatura: ['Criatura', 'C', '#9b2f2f'], item: ['Item', 'I', '#8a6410'], pista: ['Pista', '?', '#6b3a86'], armadilha: ['Armadilha', '!', '#a8480f'], local: ['Local', 'L', '#3a642b'] };
export const PORTAS = { fechada: 'Fechada', aberta: 'Aberta', trancada: 'Trancada', secreta: 'Secreta' };

const RH = Math.sqrt(3) / 2; // distância entre linhas de hexágonos de largura 1
export const dims = (m) => (m.grid === 'hexagonal' ? [m.cols + 0.5, m.rows * RH + 0.29] : [m.cols, m.rows]);
export const oculto = (e) => !!e.hid || (e.t === 'door' && e.s === 'secreta');
export const centroHex = (c, l) => [c + 0.5 + (l % 2) / 2, l * RH + 0.577];
export function encaixaHex(x, y) {
  let m = null, d = 1e9;
  const l0 = Math.round((y - 0.577) / RH);
  for (let l = l0 - 1; l <= l0 + 1; l++) for (let c = Math.floor(x) - 1; c <= Math.floor(x) + 1; c++) { const [a, b] = centroHex(c, Math.abs(l)); const by = l * RH + 0.577; const q = (a - x) ** 2 + (by - y) ** 2; if (q < d) { d = q; m = [a, by]; } }
  return m;
}
const PAR = 0.16;
const TELA = { fora: '#c9bb9b', chao: '#f3ead6', corredor: '#eadfc6', parede: '#2b2118', grade: 'rgba(60,40,20,.24)', seg: '#7b3fa0', txt: '#2b2118' };
const PAPEL = { ...TELA, fora: '#ffffff', chao: '#ffffff', corredor: '#ffffff', grade: 'rgba(0,0,0,.28)', txt: '#000' };
const caminhos = {};
const p2d = (k) => (caminhos[k] = caminhos[k] || new Path2D(SIMBOLOS[k][1]));

const caixa = (e) => (e.t === 'wall' ? [Math.min(e.x1, e.x2), Math.min(e.y1, e.y2), Math.max(e.x1, e.x2), Math.max(e.y1, e.y2)] : 'w' in e ? [e.x, e.y, e.x + e.w, e.y + e.h] : [e.x, e.y, e.x, e.y]);
const dentroDe = (e, a) => { const [x, y, X, Y] = caixa(e), f = 0.05; return x >= a.x - f && y >= a.y - f && X <= a.x + a.w + f && Y <= a.y + a.h + f; };

/**
 * Desenha o mapa no contexto já posicionado (1 unidade = "px" pixels).
 * modo 'jogadores' nunca recebe segredos: eles são filtrados antes de qualquer traço.
 */
export function desenha(g, m, { px, modo = 'mestre', fundo = null, papel = false, sel = null, segredos = true, nomeDe = () => '' }) {
  const cor = papel ? PAPEL : TELA, [W, H] = dims(m);
  const publico = modo === 'jogadores';
  const veus = m.els.filter((e) => (e.t === 'area' && e.hid) || (e.t === 'fog' && !e.revealed));
  const els = publico ? m.els.filter((e) => !oculto(e) && !veus.some((a) => dentroDe(e, a))) : segredos ? m.els : m.els.filter((e) => !oculto(e));
  const q = (t) => els.filter((e) => e.t === t);
  g.save();
  g.scale(px, px);
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.fillStyle = cor.fora; g.fillRect(0, 0, W, H);
  if (fundo) { g.globalAlpha = m.bgOp; g.drawImage(fundo, 0, 0, W, H); g.globalAlpha = 1; }
  // com foto de fundo, a sala secreta também precisa ser coberta
  if (publico && fundo) { g.fillStyle = cor.fora; m.els.filter((e) => e.t === 'room' && e.hid).forEach((e) => g.fillRect(e.x - PAR / 2, e.y - PAR / 2, e.w + PAR, e.h + PAR)); }
  g.lineJoin = 'miter'; g.lineCap = 'butt';
  const chao = fundo ? null : 1;
  const salas = (t, c) => {
    const l = q(t);
    l.forEach((e) => { g.strokeStyle = oculto(e) ? cor.seg : cor.parede; g.lineWidth = PAR; g.setLineDash(oculto(e) ? [0.3, 0.2] : []); g.strokeRect(e.x, e.y, e.w, e.h); });
    g.setLineDash([]);
    if (chao) l.forEach((e) => { g.fillStyle = oculto(e) ? '#eadff0' : c; g.fillRect(e.x + PAR / 2, e.y + PAR / 2, e.w - PAR, e.h - PAR); });
  };
  // corredor por baixo, sala por cima e depois o miolo do corredor: as passagens ficam abertas
  salas('hall', cor.corredor); salas('room', cor.chao);
  if (chao) q('hall').forEach((e) => { g.fillStyle = oculto(e) ? '#eadff0' : cor.corredor; g.fillRect(e.x + PAR / 2, e.y + PAR / 2, e.w - PAR, e.h - PAR); });
  q('area').forEach((e) => {
    if (e.hid) { g.fillStyle = 'rgba(123,63,160,.2)'; g.fillRect(e.x, e.y, e.w, e.h); }
    g.strokeStyle = e.hid ? cor.seg : 'rgba(60,40,20,.55)'; g.lineWidth = 0.07; g.setLineDash([0.28, 0.2]); g.strokeRect(e.x, e.y, e.w, e.h); g.setLineDash([]);
  });
  if (!publico) q('fog').forEach((e) => {
    g.fillStyle = e.revealed ? 'rgba(90,120,90,.14)' : 'rgba(40,36,60,.45)'; g.fillRect(e.x, e.y, e.w, e.h);
    g.strokeStyle = e.revealed ? '#5a7a5a' : cor.seg; g.lineWidth = 0.07; g.setLineDash([0.28, 0.2]); g.strokeRect(e.x, e.y, e.w, e.h); g.setLineDash([]);
  });
  // grade
  g.strokeStyle = cor.grade; g.lineWidth = Math.max(0.02, 0.7 / px);
  g.beginPath();
  if (m.grid === 'quadrada') { for (let x = 0; x <= m.cols; x++) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y <= m.rows; y++) { g.moveTo(0, y); g.lineTo(W, y); } }
  if (m.grid === 'hexagonal') for (let l = 0; l < m.rows; l++) for (let c = 0; c < m.cols; c++) {
    const [x, y] = centroHex(c, l), r = 0.5774;
    g.moveTo(x - 0.5, y - r / 2); g.lineTo(x, y - r); g.lineTo(x + 0.5, y - r / 2); g.lineTo(x + 0.5, y + r / 2); g.lineTo(x, y + r); g.lineTo(x - 0.5, y + r / 2); g.closePath();
  }
  g.stroke();
  // paredes
  g.lineCap = 'square'; g.lineWidth = PAR;
  q('wall').forEach((e) => { g.strokeStyle = oculto(e) ? cor.seg : cor.parede; g.beginPath(); g.moveTo(e.x1, e.y1); g.lineTo(e.x2, e.y2); g.stroke(); });
  g.lineCap = 'butt';
  q('window').forEach((e) => gira(g, e, () => { g.fillStyle = cor.chao; g.fillRect(-0.45, -PAR / 2, 0.9, PAR); g.strokeStyle = oculto(e) ? cor.seg : cor.parede; g.lineWidth = 0.045; g.strokeRect(-0.45, -PAR / 2, 0.9, PAR); g.beginPath(); g.moveTo(-0.45, 0); g.lineTo(0.45, 0); g.stroke(); }));
  q('door').forEach((e) => gira(g, e, () => porta(g, e, cor)));
  q('sym').forEach((e) => { if (SIMBOLOS[e.k]) gira(g, e, () => { const z = e.z || 1; g.scale(z / 100, z / 100); g.translate(-50, -50); const cc = oculto(e) ? cor.seg : cor.parede; g.lineJoin = g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = cc; if (SIMBOLOS[e.k][2]) { g.fillStyle = cc; g.fill(p2d(e.k)); } g.stroke(p2d(e.k)); }); });
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const letra = (t, x, y, z, c, peso = 700) => { g.save(); g.translate(x, y); g.scale(1 / 50, 1 / 50); g.font = `${peso} ${z * 50}px 'Alegreya Sans',sans-serif`; g.lineJoin = 'round'; g.lineWidth = z * 9; g.strokeStyle = 'rgba(255,255,255,.85)'; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
  ['room', 'hall', 'area', 'fog'].forEach((t) => q(t).forEach((e) => { if (e.name && (t !== 'fog' || !publico) && (!publico || e.pub)) letra(e.name, e.x + e.w / 2, e.y + (e.h > 1.6 ? 0.55 : e.h / 2), 0.52, oculto(e) ? cor.seg : cor.txt); }));
  q('text').forEach((e) => letra(e.text || '', e.x, e.y, e.z || 0.6, oculto(e) ? cor.seg : cor.txt));
  q('mark').forEach((e) => {
    const [, L, c] = MARCAS[e.k] || MARCAS.pista;
    g.beginPath(); g.arc(e.x, e.y, 0.38, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 0.06; g.strokeStyle = e.hid ? '#d9b8ee' : '#fff'; g.stroke();
    g.save(); g.translate(e.x, e.y + 0.03); g.scale(1 / 50, 1 / 50); g.font = "700 25px 'Alegreya Sans',sans-serif"; g.fillStyle = '#fff'; g.fillText(L, 0, 0); g.restore();
    const n = publico ? '' : nomeDe(e); if (n) letra(n, e.x, e.y + 0.63, 0.34, c);
  });
  // áreas ainda não reveladas: tapadas por último, sem deixar rastro
  if (publico) { g.fillStyle = cor.fora; veus.forEach((e) => (e.t === 'fog' ? g.fillRect(e.x, e.y, e.w, e.h) : g.fillRect(e.x + PAR / 2, e.y + PAR / 2, e.w - PAR, e.h - PAR))); }
  if (sel) realce(g, sel, px);
  g.restore();
}
function gira(g, e, f) { g.save(); g.translate(e.x, e.y); g.rotate(((e.a || 0) * Math.PI) / 180); f(); g.restore(); }
function porta(g, e, cor) {
  const c = e.s === 'secreta' || e.hid ? cor.seg : cor.parede;
  g.fillStyle = cor.chao; g.fillRect(-0.45, -PAR / 2 - 0.01, 0.9, PAR + 0.02);
  g.strokeStyle = c; g.lineWidth = 0.06;
  if (e.s === 'aberta') { g.beginPath(); g.moveTo(-0.45, 0); g.lineTo(-0.45, -0.88); g.arc(-0.45, 0, 0.88, -Math.PI / 2, 0); g.stroke(); return; }
  g.fillStyle = e.s === 'secreta' ? '#eadff0' : '#b98b45'; g.fillRect(-0.42, -0.13, 0.84, 0.26); g.setLineDash(e.s === 'secreta' ? [0.12, 0.08] : []); g.strokeRect(-0.42, -0.13, 0.84, 0.26); g.setLineDash([]);
  if (e.s === 'trancada') { g.beginPath(); g.moveTo(-0.09, -0.09); g.lineTo(0.09, 0.09); g.moveTo(0.09, -0.09); g.lineTo(-0.09, 0.09); g.stroke(); }
  if (e.s === 'secreta') { g.save(); g.scale(1 / 50, 1 / 50); g.font = "700 13px 'Alegreya Sans',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText('S', 0, 1); g.restore(); }
}
export const alcas = (e) => (e.t === 'wall' ? [[e.x1, e.y1], [e.x2, e.y2]] : 'w' in e ? [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]] : []);
function realce(g, e, px) {
  g.strokeStyle = '#0a7cc2'; g.lineWidth = 2.5 / px; g.setLineDash([6 / px, 4 / px]);
  const [x, y, X, Y] = caixa(e), f = 'w' in e || e.t === 'wall' ? 0.15 : 0.6 * Math.max(1, e.z || 1);
  g.strokeRect(x - f, y - f, X - x + 2 * f, Y - y + 2 * f); g.setLineDash([]);
  alcas(e).forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 8 / px, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); });
}

const distSeg = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy; const t = n ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n)) : 0; return [Math.hypot(x - x1 - t * dx, y - y1 - t * dy), x1 + t * dx, y1 + t * dy]; };
/** Acha o elemento sob o dedo, do que está por cima para o que está por baixo. */
export function toca(m, x, y, folga = 0.3, segredos = true) {
  const niveis = [['mark', 'text'], ['door', 'window', 'sym'], ['wall'], ['fog', 'area'], ['room', 'hall']];
  for (const n of niveis) for (const e of [...m.els].reverse()) {
    if (!n.includes(e.t) || (!segredos && oculto(e))) continue;
    if (e.t === 'wall') { if (distSeg(x, y, e.x1, e.y1, e.x2, e.y2)[0] < 0.15 + folga) return e; }
    else if ('w' in e) { if (x > e.x && y > e.y && x < e.x + e.w && y < e.y + e.h) return e; }
    else if (Math.hypot(x - e.x, y - e.y) < 0.4 * (e.t === 'sym' ? e.z || 1 : 1) + folga) return e;
  }
  return null;
}
/** Encaixa porta ou janela na parede mais próxima (ou na linha da grade, se não houver parede). */
export function encaixaPorta(m, x, y) {
  const segs = m.els.flatMap((e) => (e.t === 'wall' ? [[e.x1, e.y1, e.x2, e.y2]] : e.t === 'room' || e.t === 'hall' ? [[e.x, e.y, e.x + e.w, e.y], [e.x, e.y + e.h, e.x + e.w, e.y + e.h], [e.x, e.y, e.x, e.y + e.h], [e.x + e.w, e.y, e.x + e.w, e.y + e.h]] : []));
  let mel = null, d = 1;
  for (const s of segs) { const r = distSeg(x, y, ...s); if (r[0] < d) { d = r[0]; mel = { s, x: r[1], y: r[2] }; } }
  if (mel) {
    const [x1, y1, x2, y2] = mel.s, n = Math.hypot(x2 - x1, y2 - y1) || 1;
    let t = Math.hypot(mel.x - x1, mel.y - y1);
    if (n >= 1) { if (m.snap) t = Math.floor(t) + 0.5; t = Math.max(0.5, Math.min(n - 0.5, t)); } else t = n / 2;
    return { x: x1 + ((x2 - x1) * t) / n, y: y1 + ((y2 - y1) * t) / n, a: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI };
  }
  const fx = x - Math.round(x), fy = y - Math.round(y);
  return Math.abs(fx) < Math.abs(fy) ? { x: Math.round(x), y: Math.floor(y) + 0.5, a: 90 } : { x: Math.floor(x) + 0.5, y: Math.round(y), a: 0 };
}
