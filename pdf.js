// Gerador de PDF mínimo: funciona sem internet e sem biblioteca externa.
import LARG from './pdf-larguras.js';
const CP = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159, '−': 45, '×': 215 };
const cod = (c) => { const n = c.codePointAt(0); return CP[c] || (n < 127 || (n > 159 && n < 256) ? n : 63); };
const largura = (s, z, b) => { let t = 0; for (const c of s) t += LARG[b ? 'b' : 'n'][Math.max(0, cod(c) - 32)]; return (t * z) / 1000; };
const escapa = (s) => { let o = ''; for (const c of s) { const n = cod(c); o += n === 40 || n === 41 || n === 92 ? '\\' + String.fromCharCode(n) : n < 32 ? ' ' : String.fromCharCode(n); } return o; };
const bytes = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
export const CM = 72 / 2.54;

export class Pdf {
  constructor() { this.pags = []; this.imgs = []; }
  pagina(w = 595.28, h = 841.89) { this.p = { w, h, c: '', im: [] }; this.pags.push(this.p); return this; }
  texto(s, x, y, z = 11, b = false, cinza = 0) { this.p.c += `BT /${b ? 'B' : 'N'} ${z} Tf ${cinza} g ${x.toFixed(2)} ${(this.p.h - y).toFixed(2)} Td (${escapa(s)}) Tj ET\n`; }
  linha(x1, y1, x2, y2, e = 0.7) { this.p.c += `${e} w 0 G ${x1.toFixed(2)} ${(this.p.h - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.p.h - y2).toFixed(2)} l S\n`; }
  imagem(canvas, x, y, w, h) {
    const d = atob(canvas.toDataURL('image/jpeg', 0.88).split(',')[1]);
    this.imgs.push({ d: bytes(d), w: canvas.width, h: canvas.height });
    const n = this.imgs.length; this.p.im.push(n);
    this.p.c += `q ${w.toFixed(3)} 0 0 ${h.toFixed(3)} ${x.toFixed(3)} ${(this.p.h - y - h).toFixed(3)} cm /I${n} Do Q\n`;
  }
  blob() {
    const partes = [], pos = []; let tam = 0;
    const poe = (x) => { const u = typeof x === 'string' ? bytes(x) : x; partes.push(u); tam += u.length; };
    const obj = (n, f) => { pos[n] = tam; poe(`${n} 0 obj\n`); f(); poe('\nendobj\n'); };
    const I0 = 5, P0 = I0 + this.imgs.length;
    poe('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    obj(1, () => poe('<</Type/Catalog/Pages 2 0 R>>'));
    obj(2, () => poe(`<</Type/Pages/Count ${this.pags.length}/Kids[${this.pags.map((_, i) => `${P0 + i * 2} 0 R`).join(' ')}]>>`));
    obj(3, () => poe('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'));
    obj(4, () => poe('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'));
    this.imgs.forEach((m, i) => obj(I0 + i, () => { poe(`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${m.d.length}>>stream\n`); poe(m.d); poe('\nendstream'); }));
    this.pags.forEach((p, i) => {
      obj(P0 + i * 2, () => poe(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Contents ${P0 + i * 2 + 1} 0 R/Resources<</Font<</N 3 0 R/B 4 0 R>>/XObject<<${p.im.map((n) => `/I${n} ${I0 + n - 1} 0 R`).join('')}>>>>>>`));
      obj(P0 + i * 2 + 1, () => poe(`<</Length ${p.c.length}>>stream\n${p.c}\nendstream`));
    });
    const x = tam;
    poe(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(partes, { type: 'application/pdf' });
  }
}

/** Texto corrido com quebra de linha e de página. */
export class Texto extends Pdf {
  constructor(rodape) { super(); this.rod = rodape; this.m = 56; this.nova(); }
  nova() { this.pagina(); this.y = this.m; }
  cabe(h) { if (this.y + h > this.p.h - this.m) this.nova(); }
  escreve(s, z = 11, b = false, { antes = 0, x = 0, junto = 0 } = {}) {
    if (!s) return;
    const util = this.p.w - 2 * this.m - x, alt = z * 1.38;
    this.y += this.y > this.m ? antes : 0;
    this.cabe(alt + junto);
    for (const par of String(s).split('\n')) {
      let l = '';
      const solta = () => { this.cabe(alt); this.y += alt; this.texto(l, this.m + x, this.y - z * 0.3, z, b); l = ''; };
      for (let w of par.split(/\s+/)) {
        while (largura(w, z, b) > util) { let n = w.length; while (largura(w.slice(0, n), z, b) > util) n--; if (l) solta(); l = w.slice(0, n); solta(); w = w.slice(n); }
        if (l && largura(l + ' ' + w, z, b) > util) solta();
        l = l ? l + ' ' + w : w;
      }
      if (l) solta(); else this.y += alt * 0.5;
    }
  }
  fecha() { this.pags.forEach((p, i) => { this.p = p; this.texto(this.rod, this.m, p.h - 28, 8.5, false, 0.35); const n = `${i + 1} de ${this.pags.length}`; this.texto(n, p.w - this.m - largura(n, 8.5), p.h - 28, 8.5, false, 0.35); }); return this.blob(); }
}
