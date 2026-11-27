# CompostaJá — versão modular

## Alunos
- `3°B`: Arthur Souza da Silva
- `3°B`: Davi Nathan Mendes Sousa

## Estrutura
- `index.html`: estrutura da página e componentes.
- `css/style.css`: estilos e responsividade.
- `js/main.js`: navegação e funcionalidades do site original.
- `js/chatbot.js`: integração com Gemini.
- `assets/images/compostaja-logo.png`: logo fornecida.

## Executar
Abra a pasta em VS Code e use a extensão **Live Server** para iniciar `index.html`. Algumas APIs e recursos externos exigem internet.

## Gemini
1. Crie uma chave no Google AI Studio.
2. Para teste local, substitua `SUA_CHAVE_AQUI` em `js/chatbot.js`.
3. Não publique uma chave real no front-end: visitantes podem extraí-la e consumir sua cota. Em produção, crie um endpoint de backend e armazene a chave em variável de ambiente no servidor.
4. O chatbot mantém uma base local de respostas caso a chave não esteja configurada.

A integração usa a Interactions API com `gemini-3.8-flash`. Para produção, mantenha a chave da API no backend, nunca no código entregue ao navegador.

## V6 — Catálogo de Jogos
- Nova página **Jogos**, com catálogo em cartões e páginas individuais para cada jogo.
- Cada página de jogo exibe descrição, área de metadados, fotos da equipe, jogo incorporado em iframe e opção de tela cheia.
- Jogos incluídos: Composta+, Composta Maluca 3D, Compost vs Zombies e Idle Compost President Life.
- Os arquivos dos jogos estão em `games/`. As bibliotecas externas usadas por alguns jogos exigem internet.
- A página dedicada ao Simulador foi removida da navegação e da renderização de páginas; os atalhos antigos que apontavam para ela agora levam a Jogos.
- **Metadados honestos:** os arquivos recebidos não informavam a data de criação nem a autoria individual de cada jogo. Por isso a página sinaliza a data como não informada e identifica as fotos como integrantes da equipe do projeto, sem atribuir a criação de um jogo específico a uma pessoa.
- Para alterar criadores/datas quando confirmados, edite os dados e o texto da página `Jogos()` em `js/main.js`.

## V7 — Novidades
- **Início:** trilha de aprendizagem em destaque logo no topo, com 6 estações e uma única barra de progresso.
- **Perfil:** troca de foto (salva no Firebase Storage) e de nome; resumo do progresso.
- **Diário em livro 3D:** cada dia é uma página. Escreva, arraste adesivos (ou toque para colocar no centro), anexe fotos e vídeos do computador. Tudo é salvo na sua conta.
- **CompostaBot:** chat redesenhado. As perguntas sugeridas só preenchem o campo; quem envia é você. A conversa continua ao trocar de página.
- **Blog da comunidade:** posts públicos com foto de capa opcional. Quem tem conta publica, edita e exclui só os próprios posts.
- **Configurações:** texto maior, reduzir animações, Política de Privacidade e Termos de Uso.
- **Cadastro:** exige aceite dos Termos de Uso e da Política de Privacidade.
- **Libras (VLibras):** removido.

### Onde mexer
- E-mail de contato e versões dos documentos: `js/paginas.js` (topo do arquivo).
- Modelo e chave da IA: `js/chatbot.js`.
- Trilha (estações e textos): função `inicio()` em `js/paginas.js`.
- Adesivos disponíveis: constante `ADESIVOS` em `js/diario.js`.

### Estrutura de dados
- `usuarios/{uid}`: nome, e-mail, progresso, foto, aceite dos termos.
- `usuarios/{uid}/diario/{AAAA-MM-DD}`: texto e itens da página (adesivos, fotos, vídeos com posição e tamanho).
- `blog/{postId}`: título, texto, autor, capa.
- Storage: `diario/{uid}/…`, `perfil/{uid}/…`, `blog/{uid}/…`.

## V10 — Carrossel, rodapé e novas imagens
- **Imagens do Guia:** as capas e as imagens de apoio das 5 aulas agora são as do `new_assets.zip`, em `assets/guia/aula-N/` (`capa.jpg`, `apoio-N.jpg`). As fotos do Unsplash foram removidas. As imagens de apoio abrem em tamanho maior ao clicar.
- **Outras imagens:** `assets/imagens/` (jardim-regando, vasos-urbanos, horta-comunitaria), usadas nos cards "Explore a plataforma". `img1` era idêntica à capa da Aula 2 e `img5` tem marca d'água da Shutterstock, então não foram usadas.
- **Carrossel (início):** `js/carrossel.js` + `css/carrossel.css`. Estilo full-width do Mobirise: camada de cor, legenda com botão, setas, indicadores, autoplay (pausa ao passar o mouse, ao focar e pelo botão), deslizar no celular e setas do teclado. Os slides seguem a ordem real do processo (Montar, Separar, Cuidar, Coletar e diluir, Plantar) e vêm das aulas em `js/aulas.js` (campo `etapa`).
- **Rodapé:** `css/rodape.css` e função `ensureFooter()` em `js/main.js`. Layout inspirado no Footer #3 da Colorlib. Só há link real para o Instagram; para incluir outras redes, adicione um `<a class="rede-...">` em `ensureFooter()` e a cor em `rodape.css`.

## V11 — Leitor, conquistas, mídias locais e IA segura
- **Leitor de página:** botão redondo no canto. Toque para escolher o idioma (🇧🇷 🇪🇸 🇺🇸); o mesmo botão pausa e continua. Arquivo: `js/leitor.js`. Espanhol e inglês leem a tradução quando a página tem uma (campo `TX` em `js/main.js`).
- **Conquistas:** trilhas de certificados (Quiz) e de aulas (Guia), com selo verde ✓ para o que foi conquistado e itens pendentes meio transparentes. Arquivos: `js/conquistas.js`, `css/extras.css`.
- **Quiz com imagens:** cada quiz usa a capa de uma aula (`assets/guia/aula-N/capa.jpg`). As imagens de apoio não são usadas porque mostram as respostas.
- **Fotos e vídeos do diário e foto de perfil:** guardados só no navegador (IndexedDB), em `js/armazenamento-local.js`. Não usam mais o Firebase Storage. O Storage deixou de ser necessário.
- **Blog:** a capa do post é gravada junto ao texto (limite de ~600 KB por foto). O post não depende mais de upload.
- **Termos e Política:** abrem numa janela sobre a página atual, com X no topo.
- **CompostaBot:** para usar a IA sem expor a chave, veja `functions/` (Cloud Function) e defina `CHAT_URL` em `js/chatbot.js`.

### Publicação
1. Publique `firestore.rules` no Firestore.
2. Para a IA, siga os passos do Firebase Functions (plano Blaze).
