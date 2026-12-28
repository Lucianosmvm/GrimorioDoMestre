# Grimório do Mestre (web)

App do mestre de RPG para usar no celular: campanhas, história, fichas, mapas, combate e modo sessão. Funciona sem internet, sem conta e sem servidor. Os dados ficam só no navegador do aparelho.

## Publicar no GitHub Pages

1. Crie um repositório em github.com/new (por exemplo, `grimorio-do-mestre`). No plano gratuito do GitHub, ele precisa ser público.
2. Na página do repositório, use **Add file > Upload files** e envie todos os arquivos desta pasta. Eles ficam na raiz do repositório, sem subpastas.
3. Abra **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**; em **Branch**, escolha `main` e `/ (root)`. Salve.
4. Em um ou dois minutos o app abre em `https://SEU-USUARIO.github.io/grimorio-do-mestre/`.

No celular, abra esse endereço e adicione à tela inicial: no Android, pelo menu do Chrome; no iPhone, em Compartilhar no Safari.

**Não envie para o repositório** o seu backup, o PDF dos livros, imagens tiradas deles nem o arquivo dos livros: tudo que está lá fica público. O ZIP desta versão não contém nada disso.

## Imagens do livro

1. Abra a campanha e, se as fichas do livro ainda não estiverem liberadas, toque em **Liberar fichas do livro** e digite o código dos seus livros uma vez neste aparelho.
2. Toque em **Juntar PDF do livro** (na faixa do painel ou em **Ajustes e backup › Livros e imagens**) e escolha o PDF que você tem no celular.
3. O app tira as figuras do PDF aqui mesmo e coloca nas fichas: listas, detalhe, olhada rápida, sessão e combate passam a mostrar as imagens. Toque em **Ver fichas com imagem** para conferir.

O PDF e as imagens ficam só neste aparelho: não vão para o site, para o repositório nem para o backup. Se trocar de celular, junte o PDF de novo nele. Dispensar a faixa do painel não esconde o caminho: ele continua em **Ajustes e backup › Livros e imagens**.

## O que mudou na versão 7

Ferramentas de criação e improviso para o mestre, integradas ao painel em **Ferramentas do mestre**: assistente de criação de campanha (modelos com esqueleto editável), biblioteca reutilizável entre campanhas (com pacote exportável), geradores de improviso com entradas próprias, ameaças/facções com relógios, calculadoras de encontro por sistema (estimativas, sem tabelas oficiais), escudo do mestre, resumo da mesa, diário de continuidade com registros automáticos, e mapas com névoa revelável, medir distância, carimbos novos e handouts em tela cheia. Backup antigo continua importando; os tipos novos entram no backup. Detalhes em `MUDANCAS.md`.

## O que mudou na versão 6

Ajuste de praticidade para a mesa, sem apagar funcionalidades nem mudar o formato dos dados: painel “Mesa agora” e “Continuar de onde parei” no início; sessão e combate em um toque (sem tela intermediária quando há uma sessão só, sem etapa vazia antes da iniciativa); busca com rótulo em todas as telas da campanha; faixa fina do livro em vez de cartão repetido, com vocabulário único (“Juntar PDF do livro”); placeholder de imagem nas fichas e miniaturas nas listas, sessão e combate; categorias de fichas todas visíveis; mapa abrindo em consulta, com **Editar mapa** explícito, zoom por botões e convite à imagem de fundo. Detalhes em `MUDANCAS.md`.

## Cuidar dos dados

- Faça backup em **Ajustes e backup** e guarde o arquivo fora do celular. Limpar os dados do navegador apaga as campanhas.
- Os dados pertencem ao endereço do site. Se mudar o nome do repositório ou o usuário, exporte antes e importe depois.
- O backup do primeiro app (versão Expo) também pode ser importado.

## Alterar o app

Não há etapa de compilação: os arquivos publicados são o código-fonte. Ao mudar qualquer um deles, aumente o número em `VERSAO` no `sw.js`; os celulares mostram o aviso “Há uma versão nova do app”.

Para testar no computador: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

| Arquivo | O que tem |
|---|---|
| `core.js` | banco local, ligações, busca, navegação |
| `systems.js` | campos de cada sistema de jogo |
| `fichas.js` | fichas, listas, busca e ligações |
| `jogo.js` | história, modo sessão e combate |
| `mapa.js`, `mapa-desenho.js` | editor, apresentação, impressão e símbolos |
| `telas.js` | campanhas, painel, sistemas e ajustes |
| `arquivos.js`, `pdf.js` | backup, importação e PDF |
| `livro-pdf.js` | leitor das páginas do PDF do mestre, guardado só no aparelho |
| `figuras.js` | posição de cada figura no PDF do mestre (nenhuma imagem) |
| `exemplo.js` | campanhas de exemplo |
| `livros.dat` | fichas de consulta do mestre, cifradas; só abrem com o código dele |

Ordem Paranormal, D&D, Tormenta20 e Chamado de Cthulhu são citados só para identificar o sistema da campanha. O app não é oficial e não inclui textos dos livros em aberto.

Bibliotecas: Preact e HTM (MIT; `htm` é Apache 2.0) e PDF.js (Apache 2.0). Fontes: Alegreya, Alegreya Sans e Grenze (SIL Open Font License 1.1).
