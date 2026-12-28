// Lógica pura da v7: modelos de campanha, geradores de improviso e calculadoras.
// Sem DOM e sem imports: dá para testar em Node. Tabelas originais, escritas para este app.
// Nenhum texto ou tabela oficial de sistema: só heurísticas rotuladas como estimativa.

export const rotuloNivel = (sis) => ({ ordem: 'NEX do grupo (%)', dnd: 'Nível do grupo', tormenta: 'Nível do grupo', cthulhu: 'Experiência do grupo (1–10)', livre: 'Nível do grupo' }[sis] || 'Nível do grupo');
export const TONS = ['Sombrio', 'Heroico', 'Mistério', 'Terror', 'Aventura leve', 'Político', 'Sobrevivência', 'Humor'];
export const DURACOES = ['One-shot (1 sessão)', 'Arco curto (2–4 sessões)', 'Campanha média (5–12 sessões)', 'Campanha longa (13+ sessões)'];

export const MODELOS = [
  { id: 'branco', nome: 'Em branco', desc: 'Só a campanha, sem esqueleto. Você monta tudo.' },
  { id: 'investigacao', nome: 'One-shot de investigação', desc: 'Um caso, três pistas, uma revelação e um confronto final.' },
  { id: 'dungeon', nome: 'Dungeon', desc: 'Entrada, salas com armadilhas e tesouro, guardião no fundo.' },
  { id: 'horror', nome: 'Horror', desc: 'Isolamento, sinais errados, a verdade pior que o medo.' },
  { id: 'exploracao', nome: 'Exploração', desc: 'Território desconhecido, facções e descobertas.' },
  { id: 'longa', nome: 'Campanha longa', desc: 'Três atos, vilão com plano em etapas e ganchos pessoais.' },
  { id: 'sandbox', nome: 'Sandbox', desc: 'Um lugar vivo com locais, facções e problemas abertos.' },
];

const cena = (title, kind, objective, pista, complicacao, segredo, saida) => ({
  title, kind, objective,
  clues: pista ? [pista] : [],
  outcomes: saida ? `Saída: ${saida}` : '',
  secrets: [segredo && `Segredo: ${segredo}`, complicacao && `Complicação: ${complicacao}`].filter(Boolean).join('\n'),
  notes: 'Perguntas-guia: o que os jogadores querem aqui? O que pode dar errado? O que muda se falharem?',
});

/** Esqueleto editável de campanha a partir do modelo. Tudo texto-guia, para o mestre trocar. */
export function esqueleto(modelo, { nome = '', tom = '', duracao = '', nivel = '' } = {}) {
  const base = {
    premissa: '', ameaca: '', segredo: '', capitulos: [], locais: [], npcs: [], itens: [], relogios: [],
  };
  const ctx = [tom && `Tom: ${tom}.`, duracao && `Duração prevista: ${duracao}.`, nivel && `Grupo: ${nivel}.`].filter(Boolean).join(' ');
  if (modelo === 'investigacao') {
    base.premissa = `Um caso estranho chega ao grupo e ninguém mais quer tocar nele. ${ctx}`;
    base.ameaca = 'Quem causou o caso está apagando as provas — e já sabe os nomes dos investigadores.';
    base.segredo = 'A vítima sabia de algo e deixou a prova escondida onde só quem a conhecia procuraria.';
    base.capitulos = [{ title: 'O caso', notes: 'Uma sessão: abertura, investigação, revelação, confronto.', sessoes: [{ title: 'Sessão 1', cenas: [
      cena('O chamado', 'Investigação', 'Apresentar o caso e o cliente com um detalhe que não fecha.', 'O cliente mente sobre um horário.', 'Alguém observa a conversa de longe.', 'O cliente foi ameaçado para contratar o grupo.', 'A cena do crime ou a casa da vítima.'),
      cena('A cena do crime', 'Investigação', 'Três pistas que apontam para lugares diferentes.', 'Um objeto fora do lugar, limpo demais.', 'A autoridade local quer encerrar o caso hoje.', 'Uma das pistas foi plantada.', 'A testemunha que ninguém entrevistou.'),
      cena('A testemunha', 'Interação', 'Convencer, proteger ou seguir quem viu tudo.', 'A testemunha reconhece um símbolo ou nome.', 'Ela só fala se o grupo provar que pode protegê-la.', 'Ela viu o rosto — e é alguém conhecido.', 'O esconderijo ou o ritual final.'),
      cena('A revelação', 'Combate', 'Confrontar a ameaça com o que foi descoberto; a verdade muda o alvo.', 'A prova escondida da vítima aparece.', 'Refém, prazo ou lugar que não pode ser destruído.', 'Matar a ameaça não encerra o caso: falta o mandante.', 'Epílogo: consequências e gancho para continuar.'),
    ] }] }];
    base.locais = [{ title: 'Cena do crime', description: 'O que os jogadores percebem primeiro; um detalhe errado.' }, { title: 'Esconderijo da ameaça', description: 'Onde o caso termina.' }];
    base.npcs = [{ title: 'O cliente', kind: 'npc', goals: 'Resolver sem se expor.', secrets: 'Esconde a própria ligação com o caso.' }, { title: 'A testemunha', kind: 'npc', goals: 'Sobreviver e ser acreditada.' }, { title: 'A ameaça', kind: 'criatura', goals: 'Apagar provas e testemunhas.' }];
    base.itens = [{ title: 'A prova escondida', key: true, description: 'O objeto que muda a investigação.' }];
    base.relogios = [{ title: 'As provas somem', kind: 'Ameaça', seg: 4, consequence: 'A última prova é destruída e o caso esfria.' }];
  } else if (modelo === 'dungeon') {
    base.premissa = `Um lugar selado guarda algo que muita gente quer — e algo que ninguém quer acordar. ${ctx}`;
    base.ameaca = 'O guardião do fundo percebeu a entrada do grupo e está preparando as salas.';
    base.segredo = 'O tesouro é a fechadura: tirar o objeto solta o que estava preso.';
    base.capitulos = [{ title: 'A descida', notes: 'Exploração com recursos contados: luz, tempo e barulho.', sessoes: [{ title: 'Sessão 1', cenas: [
      cena('A entrada', 'Exploração', 'Entrar sem anunciar a visita; primeira armadilha ensina as regras do lugar.', 'Marcas de quem tentou antes.', 'A entrada se fecha ou muda atrás do grupo.', 'Alguém entrou há pouco tempo.', 'A sala das três portas.'),
      cena('Salas e armadilhas', 'Furtividade', 'Escolher caminho: curto e perigoso ou longo e faminto.', 'Um mapa parcial rabiscado numa parede.', 'Barulho atrai patrulha.', 'Uma sala é segura — e alguém mora nela.', 'A câmara do guardião.'),
      cena('O guardião', 'Combate', 'Vencer, enganar ou negociar com quem guarda o fundo.', 'O guardião tem um ponto fraco visível na sala.', 'O lugar começa a desabar ou inundar.', 'Ele guarda o grupo de algo pior.', 'A fuga com (ou sem) o tesouro.'),
    ] }] }];
    base.locais = [{ title: 'Entrada selada', description: 'Avisos antigos e sinais recentes.' }, { title: 'Câmara do tesouro', description: 'O prêmio e a fechadura.' }];
    base.npcs = [{ title: 'O guardião', kind: 'criatura', goals: 'Manter o selo intacto.' }, { title: 'O saqueador anterior', kind: 'npc', goals: 'Sair vivo, nem que seja sem o tesouro.' }];
    base.itens = [{ title: 'O tesouro selo', key: true, description: 'Valioso e perigoso de remover.' }];
    base.relogios = [{ title: 'O lugar acorda', kind: 'Ameaça', seg: 6, consequence: 'Patrulhas em todas as salas e a entrada vigiada.' }];
  } else if (modelo === 'horror') {
    base.premissa = `Um lugar isolado, gente que não fala do assunto e um sinal que se repete. ${ctx}`;
    base.ameaca = 'Algo no lugar aprende com cada visita — e já aprendeu os nomes do grupo.';
    base.segredo = 'Os moradores fazem um acordo antigo para serem deixados em paz. O grupo quebrou o acordo ao chegar.';
    base.capitulos = [{ title: 'O lugar errado', notes: 'Terror cresce devagar: estranheza, prova, contato, preço.', sessoes: [{ title: 'Sessão 1', cenas: [
      cena('A chegada', 'Interação', 'Apresentar o lugar e o silêncio dos moradores.', 'Um costume local que ninguém explica.', 'Sair daqui não é tão fácil quanto entrar.', 'Eles esperavam outra pessoa.', 'A primeira noite.'),
      cena('O sinal', 'Investigação', 'O fenômeno aparece e deixa uma marca.', 'O sinal aponta para um lugar proibido.', 'Um personagem é afetado.', 'O sinal é um chamado, não um aviso.', 'O arquivo, a capela ou a casa vazia.'),
      cena('A verdade', 'Investigação', 'Descobrir o acordo e o preço de quebrá-lo.', 'Um registro com nomes riscados.', 'Os moradores tentam entregar o grupo.', 'Alguém do grupo já foi escolhido.', 'O confronto ou a fuga.'),
      cena('O preço', 'Combate', 'Sobreviver pagando algo: sanidade, memória ou um aliado.', 'A fraqueza da coisa está no acordo.', 'Não dá para salvar todo mundo.', 'Vencer aqui só adia o próximo ciclo.', 'Epílogo com uma marca que fica.'),
    ] }] }];
    base.locais = [{ title: 'O lugar isolado', description: 'Bonito de dia, errado à noite.' }, { title: 'O lugar proibido', description: 'Onde o acordo foi feito.' }];
    base.npcs = [{ title: 'O morador que avisa', kind: 'npc', goals: 'Mandar o grupo embora antes da noite.' }, { title: 'A coisa do lugar', kind: 'criatura', goals: 'Cobrar o acordo.' }];
    base.itens = [{ title: 'O registro dos nomes', key: true, description: 'Quem foi entregue, ano a ano.' }];
    base.relogios = [{ title: 'A noite cobra', kind: 'Ameaça', seg: 4, consequence: 'A coisa vem buscar o nome escolhido.' }];
  } else if (modelo === 'exploracao') {
    base.premissa = `Um território que não está nos mapas, com gente, ruínas e um caminho que muda. ${ctx}`;
    base.ameaca = 'Uma facção rival está mapeando o mesmo território — e apagando quem chegou antes.';
    base.segredo = 'O destino final não é um lugar: é uma rota que só abre em certas condições.';
    base.capitulos = [{ title: 'Território novo', notes: 'Viagem com escolhas: rota, suprimentos e encontros.', sessoes: [{ title: 'Sessão 1', cenas: [
      cena('O ponto de partida', 'Interação', 'Contratar guia, ouvir versões conflitantes do caminho.', 'Dois mapas que não concordam.', 'O guia tem um preço escondido.', 'Alguém já vendeu a rota do grupo.', 'A primeira travessia.'),
      cena('A travessia', 'Exploração', 'Clima, terreno e um encontro que testa recursos.', 'Ruínas com inscrições úteis.', 'Perder suprimentos ou o caminho.', 'O território reage a quem entra.', 'O povo do caminho.'),
      cena('O povo do caminho', 'Interação', 'Negociar passagem, abrigo ou segredo.', 'Um costume que pode virar aliança.', 'A facção rival chegou primeiro.', 'Eles guardam a rota verdadeira.', 'O destino — ou a volta difícil.'),
    ] }] }];
    base.locais = [{ title: 'Ponto de partida', description: 'Último lugar “civilizado”.' }, { title: 'O destino', description: 'O que o grupo procura.' }];
    base.npcs = [{ title: 'O guia', kind: 'npc', goals: 'Lucrar sem morrer no caminho.' }, { title: 'A líder local', kind: 'npc', goals: 'Proteger o território de forasteiros.' }];
    base.itens = [{ title: 'O mapa que não concorda', key: true, description: 'Duas rotas, uma é armadilha.' }];
    base.relogios = [{ title: 'A facção rival avança', kind: 'Facção', seg: 6, consequence: 'Eles chegam ao destino primeiro e montam guarda.' }];
  } else if (modelo === 'longa') {
    base.premissa = `Uma ameaça crescente, um vilão com plano em etapas e segredos ligados aos personagens. ${ctx}`;
    base.ameaca = 'O vilão age em etapas: cada capítulo ele ganha uma peça do plano.';
    base.segredo = 'Um aliado do grupo trabalha para o vilão — ou é a peça que falta no plano.';
    const ato = (n, titulo, objetivo) => ({ title: titulo, notes: objetivo, sessoes: [{ title: `Sessão ${n}`, cenas: [
      cena('Abertura do ato', 'Interação', objetivo, 'Um sinal do plano do vilão.', 'Uma escolha com custo.', 'O vilão sabe mais do grupo do que deveria.', 'A virada do ato.'),
      cena('Virada', 'Combate', 'O plano avança ou é atrasado pelo grupo.', 'Uma peça do plano pode ser tomada.', 'Um aliado cai ou muda de lado.', 'A vitória aqui cria o problema do próximo ato.', 'Gancho pessoal de um personagem.'),
    ] }] });
    base.capitulos = [ato(1, 'Ato 1 — O sinal', 'Apresentar o mundo, o grupo e o primeiro sinal da ameaça.'), ato(2, 'Ato 2 — O plano', 'O vilão age abertamente; alianças e perdas.'), ato(3, 'Ato 3 — O preço', 'Confronto final com tudo o que foi acumulado.')];
    base.locais = [{ title: 'Base do grupo', description: 'Onde descansam, guardam itens e recebem notícias.' }, { title: 'Covil do vilão', description: 'O destino do ato final.' }];
    base.npcs = [{ title: 'O vilão', kind: 'npc', goals: 'Completar o plano em etapas.' }, { title: 'O aliado duvidoso', kind: 'npc', goals: 'Ajudar — até certo ponto.', secrets: 'Ligação secreta com o plano.' }, { title: 'O mentor', kind: 'npc', goals: 'Preparar o grupo para o preço final.' }];
    base.itens = [{ title: 'A primeira peça do plano', key: true, description: 'O objeto que todos querem.' }];
    base.relogios = [{ title: 'O plano do vilão', kind: 'Ameaça', seg: 8, consequence: 'O plano se completa e o ato final começa em desvantagem.' }, { title: 'A aliança se desfaz', kind: 'Facção', seg: 6, consequence: 'Um aliado importante abandona o grupo.' }];
  } else if (modelo === 'sandbox') {
    base.premissa = `Um lugar vivo, com facções, problemas abertos e nenhum caminho obrigatório. ${ctx}`;
    base.ameaca = 'Três facções disputam o lugar; cada uma avança se o grupo ignorar.';
    base.segredo = 'Um poder antigo dorme embaixo do lugar e as facções sabem disso em graus diferentes.';
    base.capitulos = [{ title: 'O lugar vivo', notes: 'Sessões nascem das escolhas do grupo; relógios empurram o mundo.', sessoes: [{ title: 'Sessão 1', cenas: [
      cena('Chegada e boatos', 'Interação', 'Apresentar o lugar por três boatos que levam a problemas diferentes.', 'Cada boato esconde uma facção.', 'Alguém tenta contratar o grupo na chegada.', 'Um boato é sobre os próprios personagens.', 'O problema que o grupo escolher.'),
      cena('O primeiro problema', 'Investigação', 'Resolver, piorar ou virar aliado de alguém.', 'Uma pista liga dois problemas.', 'Resolver um lado irrita outro.', 'O problema é sintoma do poder antigo.', 'Consequências na próxima sessão.'),
    ] }] }];
    base.locais = [{ title: 'O centro do lugar', description: 'Mercado, praça ou porto: onde tudo se cruza.' }, { title: 'O lugar proibido', description: 'Todos evitam; ninguém explica direito.' }];
    base.npcs = [{ title: 'Líder da facção A', kind: 'npc', goals: 'Controlar o lugar pela ordem.' }, { title: 'Líder da facção B', kind: 'npc', goals: 'Lucrar com o caos.' }, { title: 'Quem sabe demais', kind: 'npc', goals: 'Sobreviver ao que sabe.' }];
    base.itens = [{ title: 'O mapa de boatos', key: false, description: 'Anotações do grupo sobre o lugar.' }];
    base.relogios = [{ title: 'Facção A toma o centro', kind: 'Facção', seg: 6, consequence: 'Toque de recolher e revistas.' }, { title: 'Facção B abre o lugar proibido', kind: 'Facção', seg: 6, consequence: 'Algo sai de lá.' }, { title: 'O poder antigo acorda', kind: 'Ameaça', seg: 8, consequence: 'O lugar inteiro muda.' }];
  }
  if (nome && base.premissa) base.premissa = base.premissa;
  return base;
}

/* ───────── Geradores de improviso (tabelas originais) ───────── */
export const GENEROS = ['geral', 'fantasia', 'horror', 'investigacao', 'ficcao'];
export const ROTULO_GENERO = { geral: 'Geral', fantasia: 'Fantasia', horror: 'Horror', investigacao: 'Investigação', ficcao: 'Ficção científica' };
export const TIPOS_GERADOR = [
  ['nome', 'Nome'], ['npc', 'NPC rápido'], ['local', 'Local'], ['pista', 'Pista'], ['rumor', 'Rumor'],
  ['complicacao', 'Complicação'], ['clima', 'Clima'], ['tesouro', 'Tesouro'], ['encontro', 'Encontro'],
];

const T = {
  nome: {
    geral: ['Marina Duarte', 'Caio Ferraz', 'Lúcia Prado', 'Tomás Ribeiro', 'Beatriz Sales', 'Rui Camargo', 'Helena Vaz', 'Otávio Nunes', 'Cecília Mota', 'André Lins', 'Paula Serra', 'Vítor Almeida'],
    fantasia: ['Aldara Vento-Norte', 'Borin Pedra-Fria', 'Selene da Torre', 'Kael Andarilho', 'Mira Folha-Verde', 'Doran Martelo', 'Lyra Canta-Rio', 'Fenwick o Calado', 'Isolde Brasa', 'Garrick Ponte', 'Nymeria Sal', 'Tobias Raiz'],
    horror: ['Dona Cida do Beco', 'Seu Anselmo', 'Irmã Marta', 'O coveiro velho', 'Lurdes da pensão', 'Padre Eusébio', 'A menina do retrato', 'Doutor Ferraz', 'Seu Nicolau', 'A viúva Prado'],
    investigacao: ['Delegada Ramos', 'Jornalista Pires', 'Arquivista Lemos', 'Perita Sônia', 'Informante “Gato”', 'Advogado Veiga', 'Porteiro Jorge', 'Médica legista Rita'],
    ficcao: ['Capitã Yara-9', 'Técnico Breno Voss', 'Dra. Ilsa Kade', 'Piloto Ren Okoro', 'Arquivista Sol-3', 'Engenheira Mara Venn', 'Oficial Dax Ilin', 'Cartógrafo Theo Mar'],
  },
  aparencia: ['cicatriz fina no queixo', 'óculos remendados com fita', 'mãos sempre ocupadas com algo', 'roupa boa demais para o lugar', 'um anel que gira sem parar', 'olhar que mede a saída da sala', 'voz baixa, perto demais ao falar', 'cheiro de chuva e papel velho', 'um dente de ouro ao sorrir', 'postura de quem já foi militar', 'unhas roídas e sorriso fácil', 'um relógio que marca a hora errada'],
  maneira: ['fala em frases curtas', 'ri nas horas erradas', 'repete a última palavra dos outros', 'nunca senta de costas para a porta', 'oferece comida antes de responder', 'chama todo mundo pelo sobrenome', 'sussurra mesmo sem necessidade', 'anota tudo num caderninho', 'elogia antes de pedir algo', 'muda de assunto quando apertado'],
  desejo: ['pagar uma dívida antiga', 'proteger alguém que não pode aparecer', 'ser levado a sério uma vez na vida', 'sair desta cidade para sempre', 'recuperar algo que foi tomado', 'esconder um erro do passado', 'ganhar o respeito de um rival', 'encontrar um parente sumido', 'impedir que uma verdade apareça', 'viver um último grande momento'],
  segredoNpc: ['já trabalhou para o outro lado', 'sabe onde está o que o grupo procura', 'deve favores a gente perigosa', 'não é quem diz ser', 'viu algo que finge não ter visto', 'guarda uma cópia da prova', 'tem um segundo nome em outra cidade', 'fez um acordo que está vencendo'],
  local: {
    geral: ['Uma pensão com corredores que rangem', 'Um galpão de leilões fechado', 'Uma oficina que nunca fecha', 'Um mirante abandonado', 'Uma biblioteca de bairro', 'Um mercado coberto às vésperas de fechar'],
    fantasia: ['Uma taverna construída dentro de uma árvore oca', 'Ruínas de uma torre de vigia', 'Um mercado de ponte sobre o rio', 'Uma mina que os anões abandonaram depressa', 'Um círculo de pedras com oferendas novas', 'Uma estalagem onde ninguém pergunta nomes'],
    horror: ['Uma casa com todas as cortinas costuradas', 'Um cemitério onde os sinos tocam sozinhos', 'Uma estação de trem fora do mapa', 'Um hospital desativado com luz num quarto', 'Uma capela sem cruz e sem banco', 'Um porão que é maior que a casa'],
    investigacao: ['Um arquivo municipal com uma sala trancada', 'Um escritório revirado, mas nada roubado', 'Uma garagem com um carro sem placas', 'Um bar onde a câmera “quebrou” ontem', 'Um apartamento limpo demais', 'Um depósito de evidências antigo'],
    ficcao: ['Uma estação de reabastecimento automática', 'Um cargueiro à deriva com sinal de vida', 'Um domo agrícola abandonado', 'Uma antena que recebe o próprio eco', 'Um mercado orbital sem gravidade', 'Um laboratório selado por dentro'],
  },
  detalheLocal: ['um detalhe está errado e ninguém comenta', 'há sinais de uma visita recente', 'o lugar guarda um som que se repete', 'alguém deixou um objeto pessoal para trás', 'uma porta foi trancada por dentro', 'o cheiro muda de um cômodo para outro', 'há marcas de contagem numa parede', 'um retrato foi virado para a parede'],
  pista: ['Um recibo com um horário que não fecha', 'Pegadas que entram, mas não saem', 'Uma foto com alguém cortado da imagem', 'Um nome repetido em três documentos', 'Um objeto limpo demais para a cena', 'Uma gravação que para no meio da frase', 'Um cheiro que não pertence ao lugar', 'Uma dívida paga em dinheiro vivo', 'Um mapa com um lugar riscado', 'Uma testemunha que muda um detalhe a cada vez'],
  rumor: ['Dizem que o lugar novo da cidade não aparece nas plantas', 'Ouvi que alguém voltou depois de anos sumido', 'Falam de um pagamento grande por um serviço pequeno', 'Dizem que a autoridade local está comprada', 'Ouvi que o sino toca quando alguém mente perto dele', 'Falam de uma porta que só abre para quem não procura', 'Dizem que o rio devolveu algo que não devia', 'Ouvi que um nome foi apagado de todos os registros'],
  complicacao: ['Uma autoridade chega pedindo explicações', 'O prazo encurta: algo acontece ao amanhecer', 'Um aliado pede ajuda agora, não depois', 'A prova some se ninguém vigiar', 'O caminho de volta está bloqueado', 'Alguém do grupo é reconhecido', 'O recurso essencial está acabando', 'Uma testemunha decide fugir da cidade', 'O rival oferece um acordo bom demais', 'O lugar reage: barulho, luz ou gente demais'],
  clima: ['Chuva fina que não para e embaça tudo', 'Névoa baixa, sons chegam atrasados', 'Calor parado, nem uma folha se mexe', 'Vento que apaga velas e leva papéis', 'Céu limpo demais, estrelas estranhas', 'Temporal ao longe, trovão sem relâmpago', 'Frio que entra pelos ossos', 'Lua cheia e cachorros inquietos'],
  tesouro: {
    geral: ['Uma caixa de documentos comprometedores', 'Joias sem procedência, fáceis de vender e de rastrear', 'Um mapa anotado à mão', 'Uma chave sem fechadura conhecida', 'Dinheiro vivo em notas velhas'],
    fantasia: ['Moedas antigas de um reino caído', 'Uma lâmina que nunca enferruja', 'Um frasco com luz engarrafada', 'Um anel que esquenta perto de mentiras', 'Um grimório com páginas em branco que se escrevem'],
    horror: ['Um diário com a última página arrancada', 'Um objeto que todos os moradores reconhecem', 'Uma gravação que ninguém deveria ouvir', 'Uma caixa trancada que pesa mais a cada dia'],
    investigacao: ['Um pen drive com cópia de tudo', 'Um caderno de pagamentos', 'Uma foto que prova o álibi falso', 'Uma chave de um cofre esquecido'],
    ficcao: ['Um núcleo de energia ainda quente', 'Dados de navegação de uma rota proibida', 'Um implante médico de última geração', 'Amostras que valem uma fortuna no mercado negro'],
  },
  encontro: {
    geral: ['Um grupo rival chega ao mesmo objetivo', 'Uma emboscada mal planejada vira negociação', 'Alguém pede socorro — é verdade ou isca?', 'Uma patrulha quer revistar o grupo'],
    fantasia: ['Bestas famintas cercam o acampamento', 'Um cavaleiro sem brasão desafia o grupo', 'Bandidos cobram pedágio na ponte', 'Uma criatura guarda a passagem e aceita tributo'],
    horror: ['Algo imita a voz de um personagem', 'O lugar repete a última cena com o grupo dentro', 'Uma figura conhecida age como um estranho', 'O escuro tem um som a mais'],
    investigacao: ['Um capanga tenta intimidar a testemunha', 'Uma perseguição a pé pelo mercado', 'Alguém segue o grupo desde o arquivo', 'Uma batida policial no lugar errado'],
    ficcao: ['Drones de segurança acordam', 'Uma tripulação rival reivindica o cargueiro', 'A gravidade falha no pior momento', 'Um sinal de socorro é uma armadilha'],
  },
};

const sorteia = (l, rnd) => l[Math.floor(rnd() * l.length) % l.length];
const daGenero = (tabela, genero, rnd, extras = []) => {
  const l = [...(tabela[genero] || tabela.geral || []), ...extras];
  return sorteia(l, rnd);
};

/** Gera um resultado de improviso. extras: entradas próprias do mestre (strings) para o tipo. */
export function gera(tipo, genero = 'geral', extras = [], rnd = Math.random) {
  const g = GENEROS.includes(genero) ? genero : 'geral';
  const ex = extras.filter((x) => typeof x === 'string' && x.trim());
  if (tipo === 'nome') return { titulo: daGenero(T.nome, g, rnd, ex), texto: '' };
  if (tipo === 'npc') {
    const nome = daGenero(T.nome, g, rnd);
    return { titulo: nome, texto: `Aparência: ${sorteia(T.aparencia, rnd)}.\nManeira: ${sorteia(T.maneira, rnd)}.\nDesejo: ${sorteia(T.desejo, rnd)}.\nSegredo: ${sorteia(T.segredoNpc, rnd)}.${ex.length ? `\nDetalhe: ${sorteia(ex, rnd)}.` : ''}` };
  }
  if (tipo === 'local') return { titulo: daGenero(T.local, g, rnd, ex), texto: `Detalhe: ${sorteia(T.detalheLocal, rnd)}.` };
  if (tipo === 'pista') return { titulo: sorteia([...T.pista, ...ex], rnd), texto: 'O que isto prova? Quem não quer que o grupo saiba?' };
  if (tipo === 'rumor') return { titulo: sorteia([...T.rumor, ...ex], rnd), texto: 'Verdade, exagero ou isca? Decida antes de contar.' };
  if (tipo === 'complicacao') return { titulo: sorteia([...T.complicacao, ...ex], rnd), texto: 'Aplique agora ou guarde para o fim da cena.' };
  if (tipo === 'clima') return { titulo: sorteia([...T.clima, ...ex], rnd), texto: 'Descreva com um sentido além da visão: som, cheiro ou tato.' };
  if (tipo === 'tesouro') return { titulo: daGenero(T.tesouro, g, rnd, ex), texto: 'Quem quer isto de volta? Que problema vem junto?' };
  if (tipo === 'encontro') return { titulo: daGenero(T.encontro, g, rnd, ex), texto: 'Objetivo além de vencer: fugir, proteger, atrasar ou negociar.' };
  return { titulo: '', texto: '' };
}

/* ───────── Calculadoras de encontro (estimativas, sem tabelas oficiais) ───────── */
const num = (v, d = 0) => { const n = Number(String(v ?? '').replace(',', '.').replace('%', '')); return Number.isFinite(n) ? n : d; };
/** ND em fração ou texto: "1/4", "1/2", "3", "20+". */
export function leND(v) {
  const s = String(v ?? '').trim();
  const f = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (f) return Number(f[1]) / Math.max(1, Number(f[2]));
  return num(s.replace('+', ''), 0);
}
/** XP aproximado por ND (curva suave, só para estimar dificuldade). */
export const xpDeND = (nd) => { const n = Math.max(0, nd); return Math.max(10, Math.round((50 * n * n + 50 * n) / 5) * 5); };

export function calculaEncontro(sis, { grupoQtd = 4, grupoNivel = 1, partes = [] } = {}) {
  const q = Math.max(1, Math.round(num(grupoQtd, 4)));
  const nivel = Math.max(0, num(grupoNivel, 1));
  const lista = partes.map((p) => ({ nome: p.nome || 'Criatura', q: Math.max(1, Math.round(num(p.q, 1))), nd: leND(p.nd), xp: num(p.xp, 0), elemento: p.elemento || '', alerta: p.alerta || '' }));
  const totalQ = lista.reduce((a, p) => a + p.q, 0);
  const avisos = [];
  let rotulo = 'Equilibrado', detalhe = '', recompensa = '';

  if (sis === 'dnd' || sis === 'tormenta') {
    const xpTotal = lista.reduce((a, p) => a + p.q * (p.xp || xpDeND(p.nd)), 0);
    const mult = totalQ >= 15 ? 4 : totalQ >= 11 ? 3 : totalQ >= 7 ? 2.5 : totalQ >= 3 ? 2 : totalQ === 2 ? 1.5 : 1;
    const ajustado = Math.round(xpTotal * mult);
    const orcamento = q * (40 + 38 * Math.pow(Math.max(1, nivel), 1.65)); // estimativa de orçamento por encontro
    const r = orcamento ? ajustado / orcamento : 0;
    rotulo = r < 0.25 ? 'Fácil' : r < 0.55 ? 'Moderado' : r < 0.85 ? 'Difícil' : r < 1.25 ? 'Muito difícil' : 'Mortal';
    detalhe = `XP das criaturas: ${xpTotal} (ajustado ×${String(mult).replace('.', ',')} pela quantidade: ${ajustado}). Orçamento estimado do grupo: ${Math.round(orcamento)}.`;
    recompensa = sis === 'dnd'
      ? `Sugestão: ${Math.round(xpTotal / q)} XP por personagem; tesouro em torno de ${Math.round((20 + nivel * 35) * (0.5 + r))} moedas de ouro em valor total, ou um item consumível.`
      : `Sugestão: tesouro em torno de ${Math.round((15 + nivel * 30) * (0.5 + r))} tibares em valor total; confira PM gastos das criaturas no combate.`;
    if (lista.some((p) => p.nd >= nivel + 4)) avisos.push('Há criatura com ND muito acima do nível do grupo: um acerto pode derrubar um personagem.');
    if (totalQ >= q * 3) avisos.push('Muitas criaturas: a economia de ações pesa mais que o XP. Considere ondas.');
  } else if (sis === 'ordem') {
    const vdTotal = lista.reduce((a, p) => a + p.q * p.nd, 0);
    const esperado = Math.max(1, (nivel / 10) * q * 0.9); // VD total confortável estimado
    const r = vdTotal / esperado;
    rotulo = r < 0.5 ? 'Leve' : r < 0.9 ? 'Tenso' : r < 1.3 ? 'Perigoso' : r < 1.8 ? 'Muito perigoso' : 'Provável massacre';
    detalhe = `VD total: ${vdTotal} para grupo de ${q} em NEX ${nivel}%. VD total confortável estimado: ${esperado.toFixed(0)}.`;
    const cat = nivel >= 75 ? 'III–IV' : nivel >= 50 ? 'II–III' : nivel >= 25 ? 'I–II' : '0–I';
    recompensa = `Sugestão: itens de categoria ${cat}, munição e um item operacional; rituais custam PE — deixe o grupo recuperar entre cenas.`;
    const els = [...new Set(lista.map((p) => p.elemento).filter(Boolean))];
    if (els.length) avisos.push(`Elementos em cena: ${els.join(', ')}. Confira afinidades e resistências do grupo.`);
    if (lista.some((p) => /presen|sanidade|mental/i.test(p.alerta))) avisos.push('Há Presença Perturbadora ou dano mental: avise o custo de Sanidade e quem é imune pelo NEX.');
    if (lista.some((p) => p.nd >= nivel / 5 + 8)) avisos.push('Uma criatura está muito acima do NEX do grupo: considere pista de fuga ou fraqueza explorável.');
  } else if (sis === 'cthulhu') {
    const san = lista.reduce((a, p) => a + p.q * num(p.alerta, 0), 0);
    const r = totalQ / q;
    rotulo = san >= 20 || r > 1.5 ? 'Letal' : san >= 10 || r > 1 ? 'Muito perigoso' : san >= 5 ? 'Perigoso' : 'Tenso';
    detalhe = `${totalQ} criatura(s) para ${q} investigadores. Perda de Sanidade somada (pior caso): ${san}.`;
    recompensa = 'Sugestão: conhecimento, um tomo ou uma saída — em Cthulhu, sobreviver já é recompensa. Deixe rota de fuga clara.';
    if (san >= 10) avisos.push('Perda de Sanidade alta: prepare insanidade temporária e consequências narrativas.');
    avisos.push('Investigadores não são heróis de combate: um encontro “equilibrado” aqui ainda pode matar.');
  } else {
    const forca = lista.reduce((a, p) => a + p.q * Math.max(1, p.nd), 0);
    const esperado = q * Math.max(1, nivel);
    const r = forca / esperado;
    rotulo = r < 0.5 ? 'Fácil' : r <= 1.05 ? 'Equilibrado' : r < 1.5 ? 'Difícil' : 'Mortal';
    detalhe = `Força somada das criaturas: ${forca}. Referência do grupo: ${esperado}.`;
    recompensa = 'Sugestão: recompensa proporcional ao risco — recurso, informação ou aliado.';
  }
  return { rotulo, detalhe, recompensa, avisos, totalQ };
}
