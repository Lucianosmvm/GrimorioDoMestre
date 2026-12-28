# Grimório do Mestre (web)

App do mestre de RPG para usar no celular: campanhas, história, fichas, mapas, combate e modo sessão. Funciona sem internet, sem conta e sem servidor. Os dados ficam só no navegador do aparelho.

## Publicar no GitHub Pages

1. Crie um repositório em github.com/new (por exemplo, `grimorio-do-mestre`). No plano gratuito do GitHub, ele precisa ser público.
2. Na página do repositório, use **Add file > Upload files** e envie todos os arquivos desta pasta. Eles ficam na raiz do repositório, sem subpastas.
3. Abra **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**; em **Branch**, escolha `main` e `/ (root)`. Salve.
4. Em um ou dois minutos o app abre em `https://SEU-USUARIO.github.io/grimorio-do-mestre/`.

No celular, abra esse endereço e adicione à tela inicial: no Android, pelo menu do Chrome; no iPhone, em Compartilhar no Safari.

**Não envie para o repositório** o seu backup nem o arquivo dos livros: tudo que está lá fica público.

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
| `desenhos.js`, `desenhos-mapa.js`, `arte.js` | ilustrações originais em SVG e a escolha do desenho de cada ficha |
| `caderno.js` | notas do mestre em seções |
| `exemplo.js` | campanhas de exemplo |
| `livros.dat` | fichas de consulta do mestre, cifradas; só abrem com o código dele |

Ordem Paranormal, D&D, Tormenta20 e Chamado de Cthulhu são citados só para identificar o sistema da campanha. O app não é oficial e não inclui textos dos livros em aberto.

Bibliotecas: Preact e HTM (MIT; `htm` é Apache 2.0) e PDF.js (Apache 2.0). Fontes: Alegreya, Alegreya Sans e Grenze (SIL Open Font License 1.1).
