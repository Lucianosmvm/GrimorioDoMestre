// Sistemas de jogo: só estrutura (nomes de campos e termos de ficha).
// Nenhum texto oficial de regra, criatura ou item vem pré-carregado.
import { pega, lista } from './core.js';

// Tipos de campo: num, text, long, list (com opções), bool
const n = (k, l) => ({ k, l, t: 'num' });
const s = (k, l) => ({ k, l, t: 'text' });
const L = (k, l) => ({ k, l, t: 'long' });
const o = (k, l, ...op) => ({ k, l, t: 'list', o: op });
const b = (k, l) => ({ k, l, t: 'bool' });

const ELEMENTOS = ['Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo', 'Realidade'];

export const PRONTOS = [
  {
    id: 'ordem', name: 'Ordem Paranormal', tag: 'Investigação e horror paranormal',
    res: [{ k: 'pv', l: 'PV' }, { k: 'pe', l: 'PE' }, { k: 'san', l: 'Sanidade' }],
    metade: 'Machucado', linha: ['vd', 'pv', 'defesa'],
    npc: [
      n('vd', 'VD'), n('pv', 'PV'), n('defesa', 'Defesa'), n('pe', 'PE'), n('san', 'Sanidade'),
      o('elemento', 'Elemento', ...ELEMENTOS), o('tamanho', 'Tamanho', 'Minúsculo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'), s('desl', 'Deslocamento'),
      n('agi', 'AGI'), n('for', 'FOR'), n('int', 'INT'), n('pre', 'PRE'), n('vig', 'VIG'),
      s('fort', 'Fortitude'), s('refl', 'Reflexos'), s('vont', 'Vontade'), s('perc', 'Percepção'), s('ini', 'Iniciativa'),
      { ...s('presenca', 'Presença Perturbadora (DT, dano mental, NEX imune)'), w: 1 },
      L('sentidos', 'Sentidos especiais'), L('resist', 'Resistências e imunidades'), L('vuln', 'Vulnerabilidades'), L('pericias', 'Perícias'),
      L('ataques', 'Ataques (teste, dano, crítico)'), L('acoes', 'Ações e reações'), L('habil', 'Habilidades'), L('rituais', 'Rituais'), L('enigma', 'Enigma de Medo'),
    ],
    item: [
      o('tipo', 'Tipo', 'Arma', 'Munição', 'Proteção', 'Acessório', 'Explosivo', 'Item operacional', 'Item paranormal', 'Item amaldiçoado', 'Documento', 'Outro'),
      o('cat', 'Categoria', '0', 'I', 'II', 'III', 'IV'), s('esp', 'Espaços'), o('elemento', 'Elemento', ...ELEMENTOS),
      s('dano', 'Dano'), s('crit', 'Crítico'), s('alc', 'Alcance'), s('tdano', 'Tipo de dano'), s('prot', 'Defesa ou RD'),
      L('mods', 'Modificações ou maldições'),
    ],
    conds: ['Abalado', 'Agarrado', 'Alquebrado', 'Apavorado', 'Asfixiado', 'Atordoado', 'Caído', 'Cego', 'Confuso', 'Debilitado', 'Desprevenido', 'Doente', 'Em chamas', 'Enjoado', 'Enlouquecendo', 'Enredado', 'Envenenado', 'Esmorecido', 'Exausto', 'Fascinado', 'Fatigado', 'Fraco', 'Frustrado', 'Imóvel', 'Inconsciente', 'Indefeso', 'Lento', 'Machucado', 'Morrendo', 'Ofuscado', 'Paralisado', 'Pasmo', 'Perturbado', 'Petrificado', 'Sangrando', 'Surdo', 'Surpreendido', 'Vulnerável'],
  },
  {
    id: 'dnd', name: 'D&D', tag: 'Fantasia heroica',
    res: [{ k: 'pv', l: 'PV' }], linha: ['nd', 'pv', 'defesa'],
    npc: [
      s('nd', 'ND'), n('pv', 'PV'), n('defesa', 'CA'), n('xp', 'XP'), s('desl', 'Deslocamento'), s('ini', 'Iniciativa'),
      o('tamanho', 'Tamanho', 'Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'), s('tipoC', 'Tipo'), s('tend', 'Tendência'),
      n('for', 'FOR'), n('des', 'DES'), n('con', 'CON'), n('int', 'INT'), n('sab', 'SAB'), n('car', 'CAR'),
      L('salv', 'Salvaguardas'), L('pericias', 'Perícias'), L('sentidos', 'Sentidos e idiomas'), L('resist', 'Resistências e imunidades'), L('vuln', 'Vulnerabilidades'),
      L('habil', 'Traços'), L('ataques', 'Ações e ataques'), L('acoes', 'Ações bônus, reações e lendárias'), L('magias', 'Magias'),
    ],
    item: [
      o('tipo', 'Tipo', 'Arma', 'Armadura', 'Escudo', 'Poção', 'Pergaminho', 'Anel', 'Varinha ou cajado', 'Item maravilhoso', 'Ferramenta', 'Documento', 'Outro'),
      o('rar', 'Raridade', 'Mundano', 'Comum', 'Incomum', 'Raro', 'Muito raro', 'Lendário', 'Artefato'),
      s('dano', 'Dano'), s('prot', 'CA'), s('valor', 'Valor'), s('peso', 'Peso'), b('sint', 'Exige sintonia'), L('prop', 'Propriedades'),
    ],
    conds: ['Agarrado', 'Amedrontado', 'Atordoado', 'Caído', 'Cego', 'Concentrando', 'Enfeitiçado', 'Envenenado', 'Exausto', 'Impedido', 'Incapacitado', 'Inconsciente', 'Invisível', 'Paralisado', 'Petrificado', 'Surdo', 'Surpreso'],
  },
  {
    id: 'tormenta', name: 'Tormenta20', tag: 'Fantasia nacional',
    res: [{ k: 'pv', l: 'PV' }, { k: 'pm', l: 'PM' }], linha: ['nd', 'pv', 'defesa'],
    npc: [
      s('nd', 'ND'), n('pv', 'PV'), n('defesa', 'Defesa'), n('pm', 'PM'), s('desl', 'Deslocamento'), s('ini', 'Iniciativa'), s('tipoC', 'Tipo'), s('tamanho', 'Tamanho'),
      n('for', 'FOR'), n('des', 'DES'), n('con', 'CON'), n('int', 'INT'), n('sab', 'SAB'), n('car', 'CAR'),
      s('fort', 'Fortitude'), s('refl', 'Reflexos'), s('vont', 'Vontade'), s('perc', 'Percepção'),
      L('resist', 'Resistências e imunidades'), L('vuln', 'Vulnerabilidades'), L('pericias', 'Perícias'), L('ataques', 'Ataques'), L('habil', 'Habilidades'), L('magias', 'Magias'), L('tesouro', 'Tesouro'),
    ],
    item: [
      o('tipo', 'Tipo', 'Arma', 'Armadura', 'Escudo', 'Esotérico', 'Alquímico', 'Poção', 'Acessório', 'Ferramenta', 'Documento', 'Outro'),
      s('cat', 'Categoria'), s('dano', 'Dano'), s('crit', 'Crítico'), s('prot', 'Defesa'), s('esp', 'Espaços'), s('valor', 'Preço'), L('prop', 'Melhorias e encantos'),
    ],
    conds: ['Abalado', 'Agarrado', 'Alquebrado', 'Apavorado', 'Atordoado', 'Caído', 'Cego', 'Confuso', 'Debilitado', 'Desprevenido', 'Em chamas', 'Enfeitiçado', 'Enjoado', 'Enredado', 'Envenenado', 'Exausto', 'Fascinado', 'Fatigado', 'Fraco', 'Frustrado', 'Imóvel', 'Inconsciente', 'Indefeso', 'Lento', 'Ofuscado', 'Paralisado', 'Pasmo', 'Petrificado', 'Sangrando', 'Surdo', 'Surpreendido', 'Vulnerável'],
  },
  {
    id: 'cthulhu', name: 'Chamado de Cthulhu', tag: 'Horror cósmico investigativo',
    res: [{ k: 'pv', l: 'PV' }, { k: 'pm', l: 'PM' }, { k: 'san', l: 'Sanidade' }], linha: ['pv', 'defesa', 'psan'],
    npc: [
      n('pv', 'PV'), s('defesa', 'Armadura'), n('pm', 'PM'), n('san', 'Sanidade'), s('psan', 'Perda de Sanidade'), s('desl', 'Movimento'), s('dextra', 'Dano extra'), s('corpo', 'Corpo'),
      n('for', 'FOR'), n('con', 'CON'), n('tam', 'TAM'), n('des', 'DES'), n('int', 'INT'), n('apa', 'APA'), n('pod', 'POD'), n('edu', 'EDU'),
      L('ataques', 'Ataques'), L('pericias', 'Perícias'), L('habil', 'Poderes especiais'), L('magias', 'Feitiços'),
    ],
    item: [
      o('tipo', 'Tipo', 'Arma', 'Tomo', 'Artefato', 'Documento', 'Equipamento', 'Outro'), s('dano', 'Dano'), s('alc', 'Alcance'), s('san', 'Custo de Sanidade'), s('mitos', 'Mitos de Cthulhu'), L('prop', 'Propriedades'),
    ],
    conds: ['Agarrado', 'Caído', 'Em fuga', 'Ferimento grave', 'Inconsciente', 'Insanidade temporária', 'Insanidade indefinida', 'Morrendo', 'Surpreso'],
  },
  {
    id: 'livre', name: 'Outro sistema', tag: 'Campos genéricos, sem cálculo',
    res: [{ k: 'pv', l: 'Vida' }], linha: ['pv', 'defesa'],
    npc: [n('pv', 'Vida'), s('defesa', 'Defesa'), s('desl', 'Movimento'), s('ini', 'Iniciativa'), L('atrib', 'Atributos'), L('ataques', 'Ataques e ações'), L('habil', 'Habilidades'), L('resist', 'Resistências e fraquezas')],
    item: [s('tipo', 'Tipo'), s('rar', 'Categoria ou raridade'), s('dano', 'Dano'), s('prot', 'Proteção')],
    conds: ['Agarrado', 'Atordoado', 'Caído', 'Cego', 'Envenenado', 'Inconsciente', 'Lento', 'Paralisado', 'Sangrando'],
  },
];

/** Devolve o sistema (pronto ou personalizado) já no formato que as telas usam. */
export function sistema(id) {
  const p = PRONTOS.find((x) => x.id === id);
  if (p) return p;
  const r = pega(id);
  if (!r || r.t !== 'system') return { ...PRONTOS[4], name: 'Sistema removido' };
  const res = r.res.filter((x) => x.l);
  const jaTem = new Set(r.npcF.map((f) => f.k));
  return {
    id: r.id, name: r.name || 'Sistema sem nome', tag: r.desc, proprio: true,
    res: res.length ? res : [{ k: 'pv', l: 'Vida' }],
    npc: [...(res.length ? res : [{ k: 'pv', l: 'Vida' }]).filter((x) => !jaTem.has(x.k)).map((x) => ({ ...x, t: 'num' })), ...r.npcF.filter((f) => f.l)],
    item: r.itemF.filter((f) => f.l),
    conds: r.conds,
    linha: [...res.slice(0, 2).map((x) => x.k), ...r.npcF.filter((f) => f.t !== 'long').slice(0, 1).map((f) => f.k)],
  };
}
export const sistemas = () => [...PRONTOS, ...lista('system').map((r) => sistema(r.id))];
export const camposNpc = (sis, kind) => sis.npc.filter((f) => !f.so || f.so === kind);
export const temValor = (v) => v !== undefined && v !== null && v !== '' && v !== false;

/** Contadores sugeridos por tipo de cena; os números de cada mesa são ajustáveis. */
export const TIPOS_CENA = ['Investigação', 'Interação', 'Exploração', 'Combate', 'Perseguição', 'Furtividade', 'Interlúdio'];
export function contadoresDa(tipo, jogadores) {
  const j = jogadores.length ? jogadores : ['Grupo'];
  if (tipo === 'Investigação') return [{ l: 'Rodadas de investigação', n: 0, max: 0 }];
  if (tipo === 'Perseguição') return j.flatMap((x) => [{ l: `${x}: sucessos`, n: 0, max: 3 }, { l: `${x}: falhas`, n: 0, max: 3 }]);
  if (tipo === 'Furtividade') return j.map((x) => ({ l: `${x}: visibilidade`, n: 0, max: 3 }));
  return [];
}

/** Fichas de consulta: cada tipo tem campos próprios, iguais em todos os sistemas. */
export const TIPOS_REGRA = ['Regra', 'Classe', 'Trilha', 'Origem', 'Poder', 'Ritual'];
export const VARIOS_REGRA = { Regra: 'Regras', Classe: 'Classes', Trilha: 'Trilhas', Origem: 'Origens', Poder: 'Poderes', Ritual: 'Rituais e magias' };
const CONSULTA = {
  Classe: [s('classe', 'Classe')],
  Trilha: [s('classe', 'Classe')],
  Origem: [{ ...s('pericias', 'Perícias'), w: 1 }, { ...s('poder', 'Poder'), w: 1 }],
  Poder: [{ ...s('classe', 'Grupo ou classe'), w: 1 }, { ...s('prereq', 'Pré-requisito'), w: 1 }, s('elemento', 'Elemento')],
  Ritual: [s('elemento', 'Elemento ou escola'), s('circulo', 'Círculo ou nível'), s('exec', 'Execução'), s('alc', 'Alcance'), { ...s('alvo', 'Alvo ou área'), w: 1 }, s('dur', 'Duração'), { ...s('resist', 'Resistência'), w: 1 }, { ...L('disc', 'Versão Discente') }, { ...L('verd', 'Versão Verdadeira') }],
};
export const camposRegra = (kind) => CONSULTA[kind] || [];
