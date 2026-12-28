// Escolhe a ilustração de cada ficha. Ordem: foto do mestre, figura do PDF dele, desenho do app.
import { html, useMemo } from './preact.js';
import { semAcento } from './core.js';
import { svgDe, sigilo } from './desenhos.js';
import { DO_LIVRO } from './desenhos-mapa.js';

// Para o que o mestre cria: o nome (e depois as etiquetas) sugere o desenho
const OBJETOS = [
  ['katana', /katana|sabre/], ['adagaluz', /adaga/], ['punhal', /punhal|canivete/], ['faca', /\bfacas?\b|facao/], ['espada', /espada|lamina/], ['machado', /machad/], ['martelo', /martelo|maca\b/], ['lanca', /\blanca\b|tridente|alabarda/], ['arco', /\barco\b/], ['besta', /\bbesta\b/], ['cajado', /cajado|varinha|bengala|bordao/], ['bastao', /bastao|porrete|taco/],
  ['escudo', /escudo/], ['armadura', /armadura|cota|couraca/], ['colete', /colete/], ['revolver', /revolver/], ['pistola', /pistola|\barma\b/], ['espingarda', /espingarda|escopeta/], ['fuzil', /fuzil|rifle|carabina|metralha/], ['balas', /municao|\bbalas?\b/], ['granada', /granada|bomba/], ['dinamite', /dinamite|explosiv/],
  ['chaves', /\bchaves?\b/], ['livro', /diario|livro|caderno|grimorio|tomo|manual/], ['pergaminho', /pergaminho|carta|bilhete|contrato|testamento/], ['mapa', /\bmapa/], ['documento', /documento|crach|passaporte|identidade|ficha/], ['foto', /foto|retrato/], ['lanterna', /lanterna|lampi|lampada/], ['chama', /tocha|fogo|vela/], ['frasco', /pocao|elixir|frasco|veneno|garrafa/], ['seringa', /seringa|injec/], ['comprimidos', /remedio|pilula|medic/],
  ['amuleto', /amuleto|colar|medalha|cruz|crucifixo|terco|pingente/], ['disco', /\banel\b|aneis|coroa|disco/], ['mascara', /mascara/], ['espelho', /espelho/], ['relogio', /relogio/], ['ampulheta', /ampulheta/], ['cranio', /cranio|caveira|osso/], ['coracao', /coracao/], ['cristal', /cristal|gema|joia|pedra/], ['caixa', /caixa|bau|cofre/], ['moeda', /moeda|dinheiro|ouro|tesouro/], ['radio', /radio|gravador|fita/], ['camera', /camera|filmadora/], ['celular', /celular|telefone/], ['notebook', /computador|notebook|laptop/], ['roupa', /roupa|casaco|manto|capa|vestido|jaqueta/], ['bota', /\bbotas?\b|sapato/], ['oculos', /oculos/], ['mochila', /mochila|bolsa|sacola/], ['maleta', /maleta|\bkit\b/], ['corrente', /corrente|algema/], ['galao', /gasolina|galao|combustivel/],
];
const SERES = [
  ['lobo', /lobo|lobis|canin/], ['cao', /\bcao\b|cachorro|\bcaes\b/], ['urso', /\bursos?\b/], ['leao', /\bleao\b|felino|tigre|onca/], ['aranha', /aranha|inseto|escorpi/], ['formiga', /formiga|enxame|abelha/], ['cavalo', /cavalo|egua/], ['touro', /touro|minotauro|\bboi\b/], ['gorila', /gorila|macaco/], ['caveiravelha', /esqueleto|caveira|lich|mumia/], ['espectro', /fantasma|espectro|vulto|espirito|aparicao|sombra/], ['zumbi', /zumbi|morto|cadaver|afogado|carnical/], ['chifres', /demoni|diab|chifre/], ['tentaculos', /tentacul|polvo|kraken/], ['gosma', /gosma|limo|gelatina|lodo/], ['corvo', /corvo|ceifador|peste/], ['medusa', /medusa|gorgona/], ['profundo', /peixe|sereia|marinh|abiss/], ['bruto', /gigante|ogro|troll|golem|orc\b|carne/], ['cristal', /elemental/], ['fera', /dragao|besta|fera|monstro|criatura/],
];
const GENTE = [
  ['medico', /medic|doutor|enferm|legista|cirurgi/], ['padre', /padre|pastor|freira|sacerdot|bispo|clerig/], ['policial', /polici|delegad|guarda|xerife/], ['detetive', /detetive|investigador|inspetor/], ['soldado', /soldad|capita|sargento|militar|general|cavaleir/], ['cultista', /cult|ocultist|brux|feiticeir|mago|maga\b|xama/], ['capuz', /ladr|assassin|encapuz|misterios|espi/], ['chapeu', /fazendeir|campones|pescador|vaqueir/], ['terno', /prefeit|advogad|empresari|politic|diretor|executiv|nobre|\brei\b|barao/], ['nerd', /professor|cientist|hacker|estudant|bibliotec/], ['velho', /velh|anci|farol|\bseu\b|avo\b/], ['mulher', /\bdona\b|senhora|menina|garota|rainha|irma\b|mae\b|mulher/],
];
const LUGARES = [['taverna', /taverna|\bbar\b|estalagem|pousada/], ['floresta', /florest|mata|bosque|parque|jardim/], ['cidade', /cidade|vila|castelo|reino|torre|ruina|bairro/], ['catacumba', /cripta|catacumb|cemiteri|porao|caverna|tunel|subterran|masmorra|tumba/], ['farol', /farol/], ['cela', /pris|cela\b|cadeia/], ['leito', /hospital|clinica|enfermaria/], ['altar', /templo|igreja|capela|altar|santuario|biblioteca/], ['servidores', /laborat|servidor/], ['balcao', /loja|mercado|armazem|farmacia|oficina/], ['predio', /predio|escola|base|delegacia|hotel|apartamento|escritorio|edificio/], ['casa', /casa|mansao|cabana|sala|quarto/]];
const POR_TIPO = { Arma: 'espadas', Munição: 'balas', Proteção: 'colete', Acessório: 'maleta', Explosivo: 'granada', 'Item operacional': 'mochila', 'Item paranormal': 'talisma', 'Item amaldiçoado': 'cranio', Modificação: 'engrenagem', Documento: 'documento', Armadura: 'armadura', Escudo: 'escudo', Poção: 'frasco', Pergaminho: 'pergaminho', Anel: 'disco', 'Varinha ou cajado': 'cajado', Ferramenta: 'alicate' };
const POR_REGRA = { Poder: 'raio', Classe: 'estrela', Trilha: 'estrela', Origem: 'pessoa', Condição: 'tonto', Perícia: 'alvo', Organização: 'grupo', Regra: 'livro' };
const POR_CENA = { Combate: 'espadas', Investigação: 'lupa', Interação: 'conversa', Perseguição: 'passos', Exploração: 'mapa', Furtividade: 'capuz' };
const acha = (l, t) => (l.find(([, x]) => x.test(t)) || [])[0];

export function desenhoDe(r) {
  const id = r.cat || r.id || '', doLivro = /^(opb|sah)-/.test(id) && DO_LIVRO[id.slice(4, 10)];
  if (doLivro) return doLivro;
  const s = r.stats || {}, nome = semAcento(r.title), tudo = `${nome} ${semAcento(r.tags)}`;
  if (r.t === 'rule' && (r.kind === 'Ritual' || r.kind === 'Magia')) return '';
  if (r.t === 'item' && s.tipo === 'Maldição') return '';
  if (r.t === 'rule' && r.kind === 'Poder' && /ritua|element|esoteric|paranorma|premonit/.test(nome)) return '';
  if (r.t === 'item') return acha(OBJETOS, nome) || POR_TIPO[s.tipo] || 'caixa';
  if (r.t === 'npc') return r.kind === 'criatura' ? acha(SERES, tudo) || acha(GENTE, nome) || 'fera' : acha(GENTE, nome) || acha(GENTE, semAcento(r.description)) || 'pessoa';
  if (r.t === 'place') return acha(LUGARES, nome) || acha(LUGARES, semAcento(r.description)) || 'mapa';
  if (r.t === 'rule') return POR_REGRA[r.kind] || 'livro';
  if (r.t === 'scene') return POR_CENA[r.kind] || acha(LUGARES, nome) || 'teatro';
  return r.t === 'encounter' ? 'espadas' : 'mapa';
}
const ELS = ['sangue', 'morte', 'conhecimento', 'energia', 'medo'];
export const elementoDe = (r) => { const e = semAcento((r.stats || {}).elemento || ''); return ELS.find((x) => e.startsWith(x)) || ''; };

export function Desenho({ nome, el, k = '', sig }) {
  const s = useMemo(() => (nome ? svgDe(nome) : sigilo(sig || '', el)), [nome, el, sig]);
  return html`<span class=${'arte ' + k} data-cor=${el || null} aria-hidden="true"><svg viewBox="0 0 100 100" dangerouslySetInnerHTML=${{ __html: s }}></svg></span>`;
}
export const Arte = ({ r, k }) => html`<${Desenho} nome=${desenhoDe(r)} el=${elementoDe(r)} sig=${semAcento(r.title)} k=${k}/>`;
