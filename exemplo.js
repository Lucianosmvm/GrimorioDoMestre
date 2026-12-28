// Campanhas de exemplo, fictícias. Nada aqui vem de livro oficial.
import { uid, normaliza } from './core.js';

export function exemplos() {
  const out = [];
  const nova = (c) => (t, d) => { const r = normaliza({ id: uid(), t, u: 0, ...(c ? { c } : {}), ...d }); out.push(r); return r.id; };
  const pista = (...l) => l.map((t) => ({ id: uid(), t, ok: false }));

  const A = nova()('campaign', { name: 'O Farol Apagado (exemplo)', system: 'ordem', status: 'ativa', opened: 2, desc: 'Uma cidade costeira onde o farol apagou sem explicação e os moradores evitam falar do assunto.', players: [{ id: uid(), name: 'Ana', ch: 'Íris' }, { id: uid(), name: 'Bruno', ch: 'Caetano' }, { id: uid(), name: 'Carla', ch: 'Dra. Lins' }] });
  const a = nova(A);
  const lig = (x, ...ys) => ys.forEach((y) => a('link', { a: x, b: y }));
  const vila = a('place', { title: 'Vila de Ponta Negra', description: 'Casas baixas, redes secando e nenhuma luz acesa depois das nove.', secrets: 'Todos sabem que o farol apagou na mesma noite em que o mar trouxe o primeiro corpo.' });
  const farol = a('place', { title: 'Farol da Ponta Negra', parent: vila, description: 'Torre de pedra de 30 metros, porta de ferro e escada em espiral.', exits: 'Porta de ferro para o cais. Escada até a lâmpada.', traps: 'O terceiro degrau da escada do porão cede.', secrets: 'Há um porão escondido atrás da estante da sala do faroleiro.', tags: 'costa, farol' });
  const porao = a('place', { title: 'Porão do farol', parent: farol, description: 'Úmido, com cheiro de maré e velas derretidas.', secrets: 'O círculo no chão foi desenhado de dentro para fora.' });
  const tomas = a('npc', { title: 'Seu Tomás, o faroleiro', fav: true, stats: { pv: 18, defesa: 12, vd: 5, ataques: 'Bengala: 1d6 de impacto' }, description: 'Velho calado que conhece cada pedra da costa.', personality: 'Desconfiado. Só relaxa quando falam do farol com respeito.', goals: 'Manter o farol apagado, custe o que custar.', quotes: '“Luz também chama.”', secrets: 'Está escondido no porão. Foi ele quem apagou o farol.', tags: 'vila' });
  const vulto = a('npc', { title: 'Vulto da Maré', kind: 'criatura', stats: { vd: 40, pv: 42, defesa: 16, elemento: 'Morte', tamanho: 'Grande', desl: '9 m', presenca: 'DT 15, 2d4 mental, NEX 25%+ imune', agi: 2, for: 3, int: 0, pre: 2, vig: 2, resist: 'Dano físico 5', vuln: 'Luz forte', ataques: 'Garras: 1d10+4 de corte' }, description: 'Figura alta e encharcada que surge da névoa.', secrets: 'Recua se o farol for aceso.', tags: 'mar' });
  const afog = a('npc', { title: 'Afogado', kind: 'criatura', stats: { vd: 10, pv: 14, defesa: 12, elemento: 'Morte', ataques: 'Agarrar: 1d6+1 de impacto' }, description: 'Pescador que voltou com a maré, os olhos cheios de areia.', tags: 'mar' });
  const diario = a('item', { title: 'Diário de bordo', key: true, stats: { tipo: 'Documento', cat: '0', esp: '1' }, description: 'Caderno com anotações das últimas noites do faroleiro.', effect: 'Revela o horário em que os sinos tocam sozinhos.', holder: { id: farol }, secrets: 'A última página foi arrancada. Está com Seu Tomás.', tags: 'pista' });
  const r1 = a('rule', { title: 'Escuridão na mesa', fav: true, summary: 'Combinado do grupo: sem lanterna, os jogadores descrevem o que ouvem antes do que veem.', tags: 'casa, medo' });
  const mapa = a('map', { title: 'Térreo do farol', cols: 12, rows: 14, tags: 'farol', els: [
    { t: 'room', x: 2, y: 2, w: 6, h: 5, name: 'Sala do faroleiro' }, { t: 'room', x: 3, y: 9, w: 4, h: 4, name: 'Entrada', pub: true }, { t: 'hall', x: 4, y: 6, w: 1, h: 4 },
    { t: 'room', x: 8, y: 3, w: 3, h: 3, name: 'Descida', hid: true }, { t: 'door', s: 'secreta', x: 8, y: 4.5, a: 90 }, { t: 'door', s: 'trancada', x: 5.5, y: 13, a: 0 }, { t: 'window', x: 4.5, y: 2, a: 0 },
    { t: 'sym', k: 'estante', x: 7.3, y: 4.5, a: 90, z: 1 }, { t: 'sym', k: 'mesa', x: 3.5, y: 3.5, a: 0, z: 1.2 }, { t: 'sym', k: 'cama', x: 2.7, y: 5.8, a: 0, z: 1.1 }, { t: 'sym', k: 'escada', x: 9.5, y: 4.5, a: 0, z: 1.3, hid: true },
    { t: 'mark', k: 'item', x: 3.5, y: 4.5, ref: diario, hid: true }, { t: 'mark', k: 'npc', x: 10.5, y: 3.5, ref: tomas, hid: true }, { t: 'mark', k: 'criatura', x: 5.5, y: 11.5, ref: vulto, hid: true }] });
  const enc = a('encounter', { title: 'O vulto no cais', place: farol, objective: 'Proteger o faroleiro até a luz voltar.', terrain: 'Pedras molhadas e névoa: difícil correr.', parts: [{ id: uid(), npc: vulto, name: 'Vulto da Maré', q: 1 }, { id: uid(), npc: afog, name: 'Afogado', q: 2 }], notes: 'Se acenderem o farol, o Vulto foge em uma rodada.', rewards: 'A chave da lâmpada.' });
  const cap = a('chapter', { title: 'A cidade silenciosa', order: 0 });
  const s1 = a('session', { title: 'Sessão 1', chapter: cap, order: 0 });
  const c1 = a('scene', { title: 'Chegada ao porto', session: s1, order: 0, status: 'preparada', kind: 'Interação', objective: 'Apresentar a vila e plantar a primeira pista.', readAloud: 'O ônibus para diante de um porto vazio. Nenhuma gaivota, nenhum pescador. No alto da pedra, o farol está apagado.', clues: pista('Pegadas molhadas saindo do mar em direção ao farol', 'O dono do bar tem a chave do depósito'), secrets: 'O faroleiro desapareceu há três noites.', outcomes: 'Vão ao farol de noite, ou esperam o dia e perdem o rastro.' });
  const c2 = a('scene', { title: 'Dentro do farol', session: s1, order: 1, status: 'preparada', kind: 'Investigação', objective: 'Encontrar o diário e a passagem para o porão.', readAloud: 'A porta range. O ar aqui dentro é mais frio que o da rua, e o chão está molhado.', clues: pista('Marcas de arrasto na frente da estante', 'O diário para de repente numa terça-feira'), secrets: 'Seu Tomás escuta tudo do porão.', counters: [{ id: uid(), l: 'Rodadas de investigação', n: 0, max: 4 }] });
  const c3 = a('scene', { title: 'O que veio com a maré', session: s1, order: 2, status: 'rascunho', kind: 'Combate', objective: 'Sobreviver até alguém acender o farol.', readAloud: 'A névoa engole o cais. Alguma coisa respira embaixo da água.' });
  lig(c1, vila, tomas, diario, r1); lig(c2, farol, porao, diario, tomas, mapa, r1); lig(c3, farol, porao, vulto, afog, enc, mapa, r1); lig(farol, mapa, enc); lig(tomas, porao, diario); lig(enc, mapa, vulto, afog);

  const B = nova()('campaign', { name: 'A Coroa de Cinzas (exemplo)', system: 'dnd', opened: 1, desc: 'Um reino dividido procura a coroa do antigo rei antes que o usurpador a encontre.' });
  const b = nova(B);
  const taverna = b('place', { title: 'Taverna do Javali Dourado', description: 'Ponto de encontro de viajantes, com lareira e quartos no andar de cima.', secrets: 'A dona é informante da guarda real.' });
  const rav = b('npc', { title: 'Capitã Ravena', fav: true, stats: { pv: 65, defesa: 17, nd: '5', desl: '9 m', ataques: 'Espada longa: +7, 1d8+4 cortante' }, description: 'Mercenária a serviço do usurpador, honrada à sua maneira.', secrets: 'Pode virar aliada se o grupo poupar seus soldados.' });
  const moeda = b('item', { title: 'Moeda do brasão riscado', key: true, stats: { tipo: 'Outro', rar: 'Mundano' }, description: 'Moeda antiga com o brasão real riscado a faca.', holder: { id: rav } });
  const estrada = b('place', { title: 'Estrada do Javali', description: 'Curva fechada entre pinheiros, com uma carroça atravessada.', secrets: 'Dois bandidos esperam atrás das pedras, fora da vista da estrada.', tags: 'estrada, emboscada' });
  const regraB = b('rule', { title: 'Emboscada na mesa', fav: true, summary: 'Combinado do grupo: quem percebe a emboscada age primeiro na cena; os dados continuam físicos.', tags: 'casa, combate' });
  const mapaB = b('map', { title: 'Curva da estrada', cols: 14, rows: 10, tags: 'estrada', els: [
    { t: 'hall', x: 0, y: 4, w: 14, h: 2, name: 'Estrada', pub: true },
    { t: 'room', x: 5, y: 1, w: 4, h: 3, name: 'Pedras', hid: true },
    { t: 'sym', k: 'arvore', x: 2.5, y: 2.5, a: 0, z: 1.2 }, { t: 'sym', k: 'arvore', x: 11.5, y: 7.5, a: 0, z: 1.2 },
    { t: 'mark', k: 'npc', x: 7.5, y: 4.5, ref: rav, hid: true }, { t: 'mark', k: 'item', x: 7.5, y: 5.5, ref: moeda, hid: true }] });
  const encB = b('encounter', { title: 'Emboscada da capitã', place: estrada, objective: 'Apresentar a Capitã Ravena e a moeda do brasão riscado.', terrain: 'Carroça atravessada e pedras como cobertura.', parts: [{ id: uid(), npc: rav, name: 'Capitã Ravena', q: 1 }], notes: 'Ravena recua se perder metade dos PV ou se o grupo mostrar a moeda.', rewards: 'A moeda do brasão riscado.' });
  const bs = b('session', { title: 'Sessão 1' });
  const bc = b('scene', { title: 'Emboscada na estrada', session: bs, status: 'preparada', kind: 'Combate', objective: 'Primeiro combate e apresentação da capitã.', readAloud: 'A carroça para. Da floresta, ouve-se o estalo de galhos.', clues: pista('Um dos bandidos carrega uma moeda com o brasão riscado') });
  [rav, moeda, taverna, estrada, regraB, mapaB, encB].forEach((x) => b('link', { a: bc, b: x }));
  b('link', { a: taverna, b: rav }); b('link', { a: estrada, b: mapaB }); b('link', { a: encB, b: mapaB });
  return out;
}
