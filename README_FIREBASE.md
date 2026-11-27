# Integração Firebase — CompostaJá

## O que foi conectado
- Firebase Authentication com e-mail e senha (cadastro, login, logout e recuperação de senha).
- Cloud Firestore para guardar o perfil, XP, lições concluídas, estado do quiz e diário no documento `usuarios/{uid}`.
- Carregamento da sessão existente ao atualizar a página.

## Antes de testar
1. No Firebase Console, confirme que o provedor **E-mail/senha** está habilitado em Authentication.
2. Em Firestore Database → Rules, publique o conteúdo do arquivo `firestore.rules`.
3. Em Authentication → Settings → Authorized domains, confirme que o domínio onde o site será executado está autorizado. Para teste local, use `localhost`.
4. Rode o projeto por um servidor local (por exemplo, a extensão Live Server do VS Code). Evite abrir `index.html` diretamente via `file://`.
5. Crie uma conta de teste e confirme no Console do Firebase que o usuário aparece em Authentication e o documento `usuarios/{uid}` aparece no Firestore.

## Regras de segurança
O arquivo `firestore.rules` permite que um usuário autenticado acesse apenas `usuarios/{uid}` cujo ID seja igual ao UID da própria sessão. Não use regras públicas como `allow read, write: if true`.

## Observação sobre fotos no diário
O site mantém a experiência local existente. O código sincroniza o objeto do diário com o documento de perfil, mas o Firestore tem limite de 1 MiB por documento. Fotos grandes podem exceder esse limite; para sincronizar imagens de forma confiável, configure Firebase Storage e salve no Firestore apenas as URLs e metadados das imagens.

## Configuração do projeto
A configuração web está em `js/firebase.js`. A API key web identifica o projeto e não é uma chave administrativa. Nunca coloque credenciais de conta de serviço ou chaves privadas no front-end.

## Atualização V7 (obrigatória para as novidades)
1. **Ative o Firebase Storage:** Console → Storage → Começar. Ele guarda as fotos e vídeos do diário, as fotos de perfil e as capas do blog. Dependendo do plano do projeto, o Google pode exigir o plano Blaze para criar o bucket.
2. **Publique as regras do Firestore:** cole o conteúdo de `firestore.rules` em Firestore → Rules. Elas liberam o blog para leitura pública e restringem o diário e o perfil ao dono.
3. **Publique as regras do Storage:** cole o conteúdo de `storage.rules` em Storage → Rules.
4. **Confira o provedor E-mail/senha** em Authentication (já era necessário).
5. **Limites:** fotos do diário são reduzidas para até 1400 px antes do envio; vídeos aceitam até 30 MB.

## Segurança da chave da IA
A chave do Gemini em `js/chatbot.js` fica visível para quem abrir o site. Antes de publicar, revogue essa chave no Google AI Studio, gere outra e mova a chamada para um backend.
