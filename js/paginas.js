/**
 * Páginas do Compostajá: Início (com trilha), Conta, Perfil, Configurações e documentos legais.
 * Usa as variáveis globais do main.js (S, currentUser, currentUid, go, nav, save, wrap, pct, lvl).
 */
(function () {
    // ---------- Dados legais: atualize aqui quando os textos mudarem ----------
    window.VERSAO_TERMOS = '1.1 (27/11/2026)';
    window.VERSAO_PRIVACIDADE = '1.1 (27/11/2026)';
    const CONTATO_EMAIL = 'compostajacompany@gmail.com'; // TROQUE pelo e-mail real de contato

    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // ---------- Utilitários compartilhados (usados por diário e blog) ----------
    function redimensionar(arquivo, maximo, qualidade) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(arquivo);
            const img = new Image();
            img.onload = () => {
                const escala = Math.min(1, maximo / Math.max(img.width, img.height));
                const c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(img.width * escala));
                c.height = Math.max(1, Math.round(img.height * escala));
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                URL.revokeObjectURL(url);
                c.toBlob(b => b ? resolve(b) : reject(new Error('Falha ao processar a imagem.')), 'image/jpeg', qualidade);
            };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler esta imagem.')); };
            img.src = url;
        });
    }

    // Miniatura quadrada em data URL (usada como foto do autor nos posts do blog).
    async function miniatura(blob, lado) {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        await new Promise((ok, falha) => { img.onload = ok; img.onerror = falha; img.src = url; });
        const c = document.createElement('canvas');
        c.width = c.height = lado;
        const menor = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - menor) / 2, (img.height - menor) / 2, menor, menor, 0, 0, lado, lado);
        URL.revokeObjectURL(url);
        return c.toDataURL('image/jpeg', 0.8);
    }

    function preferencias() {
        try { return JSON.parse(localStorage.getItem('cj_prefs') || '{}'); } catch (e) { return {}; }
    }
    function guardarPreferencias(p) {
        try { localStorage.setItem('cj_prefs', JSON.stringify(p)); } catch (e) {}
    }
    function aplicarPreferencias() {
        const p = preferencias();
        document.documentElement.classList.toggle('texto-grande', !!p.textoGrande);
        document.documentElement.classList.toggle('sem-animacoes', !!p.semAnimacoes);
    }
    aplicarPreferencias();

    function pedirLogin(titulo, texto) {
        return wrap(`<section class="c aviso-login"><span class="eyebrow">ÁREA DA CONTA</span><h1>${titulo}</h1><p>${texto}</p><button class="p" onclick="go('Conta')">Entrar ou criar conta</button></section>`);
    }

    // ---------- Início com trilha ----------
    function inicio() {
        const visitas = S.visitas || {};
        const temCertificado = Object.keys(S.certificates || {}).length > 0;
        const etapas = [
            { titulo: 'Aprenda', icone: '📚', ir: "go('Guia')", feito: S.done.length >= 5 || !!visitas.aprenda },
            { titulo: 'Pratique', icone: '🎮', ir: "go('Jogos')", feito: !!visitas.pratique },
            { titulo: 'Converse', icone: '🌱', ir: "go('Dúvidas')", feito: !!visitas.converse },
            { titulo: 'Teste', icone: '🧠', ir: "go('Quiz')", feito: temCertificado },
            { titulo: 'Registre', icone: '📔', ir: "go('Diário')", feito: !!visitas.registre }
        ];
        const concluidas = etapas.filter(e => e.feito).length;
        const percentual = Math.round(concluidas / etapas.length * 100);
        const proxima = etapas.findIndex(e => !e.feito);

        const cartoes = etapas.map((e, i) => {
            const estado = e.feito ? 'feito' : (i === proxima ? 'atual' : '');
            const sub = e.feito ? 'Concluída ✓' : (i === proxima ? 'Próxima etapa' : 'Disponível');
            return `<li class="etapa ${estado}">
                <button type="button" class="etapa-card" onclick="${e.ir}" aria-label="${e.titulo}: ${sub}">
                    <span class="etapa-icone" aria-hidden="true">${e.icone}</span>
                    <span class="etapa-num">${i + 1}</span>
                    <span class="etapa-titulo">${e.titulo}</span>
                    <span class="etapa-sub">${sub}</span>
                </button>
            </li>`;
        }).join('');

        return wrap(`
            <span class="eyebrow">APRENDA NO SEU RITMO</span>
            <h1>Pequenas ações. Um planeta mais vivo.</h1>
            <p class="intro-home">Aprenda compostagem na prática: explore, experimente, descubra e acompanhe sua evolução.</p>

            <section class="trilha" aria-labelledby="trilhaTitulo">
                <div class="trilha-cabeca">
                    <div>
                        <span class="eyebrow">SUA JORNADA</span>
                        <h2 id="trilhaTitulo">Trilha de aprendizagem</h2>
                    </div>
                    <p class="trilha-resumo">${percentual}% concluído · Nível ${lvl()} · ${S.xp} pontos</p>
                </div>
                <ol class="trilha-trilho">${cartoes}</ol>
                <progress class="trilha-barra" max="100" value="${percentual}" aria-label="Progresso da trilha">${percentual}%</progress>
            </section>

            <section class="carrossel-secao" aria-labelledby="carTitulo">
                <div class="section-heading">
                    <div><span class="eyebrow">COMPOSTAGEM NA PRÁTICA</span><h2 id="carTitulo">Do resíduo ao adubo, em 5 etapas.</h2></div>
                    <p>Siga o caminho real da compostagem: da garrafa PET ao composto nas plantas.</p>
                </div>
                ${window.Carrossel ? window.Carrossel.html() : ''}
            </section>

            <section class="feature-section">
                <div class="section-heading">
                    <div><span class="eyebrow">EXPLORE A PLATAFORMA</span><h2>Aprender fazendo funciona melhor.</h2></div>
                    <p>Conteúdo direto, atividades práticas e ferramentas para aplicar o que você aprende.</p>
                </div>
                <div class="feature-carousel" aria-label="Atividades em destaque">
                    <button class="carousel-arrow" aria-label="Rolar para a esquerda" onclick="document.querySelector('.feature-track').scrollBy({left:-300,behavior:'smooth'})">←</button>
                    <div class="feature-track">
                        <button class="feature-card" onclick="go('Guia')"><img src="assets/guia/aula-1/capa.jpg" alt="Pessoa segurando uma composteira feita com garrafa PET" loading="lazy"><span class="feature-number">01 / GUIA</span><strong>Aprenda o essencial</strong><small>Do primeiro recipiente aos cuidados diários.</small><span class="feature-link">Explorar o guia ↗</span></button>
                        <button class="feature-card" onclick="go('Jogos')"><img src="assets/imagens/horta-comunitaria.jpg" alt="Pessoas cuidando de canteiros em uma estufa comunitária" loading="lazy"><span class="feature-number">02 / JOGOS</span><strong>Aprenda jogando</strong><small>Explore desafios interativos sobre compostagem.</small><span class="feature-link">Ver catálogo de jogos ↗</span></button>
                        <button class="feature-card" onclick="go('Quiz')"><img src="assets/imagens/vasos-urbanos.jpg" alt="Vasos com tomateiro, beterraba e laranjeira em uma cidade" loading="lazy"><span class="feature-number">03 / DESAFIO</span><strong>Confira o que aprendeu</strong><small>Teste seus conhecimentos e acompanhe a evolução.</small><span class="feature-link">Fazer o quiz ↗</span></button>
                        <button class="feature-card" onclick="go('Diário')"><img src="assets/imagens/jardim-regando.jpg" alt="Pessoa regando plantas com uma mangueira" loading="lazy" style="object-position:50% 30%"><span class="feature-number">04 / DIÁRIO</span><strong>Registre sua evolução</strong><small>Anote o que você fez a cada dia no seu livro.</small><span class="feature-link">Abrir o diário ↗</span></button>
                    </div>
                    <button class="carousel-arrow" aria-label="Rolar para a direita" onclick="document.querySelector('.feature-track').scrollBy({left:300,behavior:'smooth'})">→</button>
                </div>
            </section>`);
    }

    // ---------- Conta (entrar / criar) ----------
    function conta() {
        if (currentUid) return perfil();
        const cadastro = authMode === 'register';
        return wrap(`
            <div class="auth-wrap c">
                <span class="eyebrow">BEM-VINDO AO COMPOSTAJÁ</span>
                <h1>${cadastro ? 'Crie sua conta' : 'Entre na sua conta'}</h1>
                <p>Salve seu perfil, registre seu diário e publique no blog da comunidade.</p>
                <div class="auth-switch">
                    <button class="${cadastro ? '' : 'p'}" onclick="switchAuth('login')">Entrar</button>
                    <button class="${cadastro ? 'p' : ''}" onclick="switchAuth('register')">Criar conta</button>
                </div>
                <form onsubmit="event.preventDefault();submitAuth()">
                    ${cadastro ? `<label class="auth-field">Seu nome<input id="authName" autocomplete="name" placeholder="Como podemos chamar você?" required></label>` : ''}
                    <label class="auth-field">E-mail<input id="authEmail" type="email" autocomplete="email" placeholder="voce@exemplo.com" required></label>
                    <label class="auth-field">Senha<input id="authPassword" type="password" autocomplete="${cadastro ? 'new-password' : 'current-password'}" minlength="6" placeholder="Pelo menos 6 caracteres" required></label>
                    ${cadastro ? `
                    <label class="aceite">
                        <input id="aceiteTermos" type="checkbox" required>
                        <span>Li e aceito os <a href="#" onclick="event.preventDefault();go('Termos de Uso')">Termos de Uso</a> e a <a href="#" onclick="event.preventDefault();go('Política de Privacidade')">Política de Privacidade</a>, incluindo o tratamento dos meus dados para criar e manter minha conta.</span>
                    </label>` : ''}
                    <button class="p" style="width:100%" type="submit">${cadastro ? 'Criar minha conta' : 'Entrar'}</button>
                </form>
                ${cadastro ? '' : `<p><button type="button" class="link-btn" onclick="resetPassword()">Esqueci minha senha</button></p>`}
                <p id="authMessage" role="status" aria-live="polite"></p>
                <p class="ajuda">Seus dados ficam guardados com segurança no Firebase (Google). Saiba mais na <a href="#" onclick="event.preventDefault();go('Política de Privacidade')">Política de Privacidade</a>.</p>
            </div>`);
    }

    // ---------- Perfil ----------
    function perfil() {
        if (!currentUid) return pedirLogin('Entre para ver seu perfil', 'Seu perfil guarda seu nome, sua foto e o seu progresso.');
        const nome = currentUser || S.name || 'Participante';
        const email = window.auth?.currentUser?.email || '';
        const inicial = esc(nome.charAt(0).toUpperCase());
        const avatar = S.temFotoPerfil
            ? `<img class="avatar-img" data-local="perfil" data-falta="${inicial}" data-falta-classe="avatar-letra" alt="Sua foto de perfil">`
            : `<span class="avatar-letra" aria-hidden="true">${inicial}</span>`;
        return wrap(`
            <section class="perfil">
                <span class="eyebrow">MEU PERFIL</span>
                <h1>Olá, ${esc(nome)}!</h1>
                <div class="perfil-grid">
                    <div class="c perfil-foto">
                        <div class="avatar" id="avatarBox">${avatar}</div>
                        <label class="btn-arquivo">
                            <input id="fotoInput" type="file" accept="image/*">
                            📷 Trocar foto
                        </label>
                        <p class="ajuda">JPG ou PNG. A imagem é reduzida antes de enviar.</p>
                        <p id="fotoMsg" class="msg-status" role="status" aria-live="polite"></p>
                    </div>
                    <form class="c perfil-dados" onsubmit="event.preventDefault();window.Pages.salvarNome()">
                        <label class="auth-field">Seu nome
                            <input id="perfilNome" maxlength="60" value="${esc(nome)}" required>
                        </label>
                        <label class="auth-field">E-mail
                            <input value="${esc(email)}" disabled>
                        </label>
                        <button class="p" type="submit">Salvar nome</button>
                        <p id="nomeMsg" class="msg-status" role="status" aria-live="polite"></p>
                    </form>
                </div>

                <h2 class="sub">Seu progresso</h2>
                <div class="perfil-stats">
                    <div class="stat"><b>${Math.min(S.done.length, 5)}/5</b><span>lições do guia</span></div>
                    <div class="stat"><b>${S.xp}</b><span>pontos</span></div>
                    <div class="stat"><b>${lvl()}</b><span>nível</span></div>
                    <div class="stat"><b>${Object.keys(S.certificates || {}).length}/4</b><span>certificados</span></div>
                    <div class="stat"><b id="statDias">…</b><span>dias no diário</span></div>
                    <div class="stat"><b id="statPosts">…</b><span>posts no blog</span></div>
                </div>

                <div class="row perfil-atalhos">
                    <button onclick="go('Diário')">📖 Meu diário</button>
                    <button onclick="go('Blog')">✍️ Blog da comunidade</button>
                    <button onclick="go('Configurações')">⚙️ Configurações</button>
                    <button onclick="logoutAccount()">Sair da conta</button>
                </div>
            </section>`);
    }

    async function salvarNome() {
        const campo = document.getElementById('perfilNome');
        const msg = document.getElementById('nomeMsg');
        const nome = (campo?.value || '').trim().replace(/\s+/g, ' ');
        if (nome.length < 2) { msg.textContent = 'Digite um nome com pelo menos 2 letras.'; return; }
        msg.textContent = 'Salvando…';
        try {
            const user = window.auth.currentUser;
            await user.updateProfile({ displayName: nome });
            await window.db.collection('usuarios').doc(currentUid).set({
                nome, atualizadoEm: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            currentUser = nome;
            S.name = nome;
            save();
            nav();
            msg.textContent = 'Nome atualizado ✓';
        } catch (erro) {
            console.error(erro);
            msg.textContent = 'Não consegui salvar o nome. Verifique sua conexão.';
        }
    }

    async function trocarFoto(evento) {
        const arquivo = evento.target.files && evento.target.files[0];
        const msg = document.getElementById('fotoMsg');
        if (!arquivo) return;
        if (!arquivo.type.startsWith('image/')) { msg.textContent = 'Escolha um arquivo de imagem.'; return; }
        if (arquivo.size > 8 * 1024 * 1024) { msg.textContent = 'A imagem é muito grande (máximo 8 MB).'; return; }
        msg.textContent = 'Salvando foto neste navegador…';
        try {
            const blob = await redimensionar(arquivo, 384, 0.85);
            await window.LocalFotos.salvar(currentUid, 'perfil', blob, 'imagem');
            window.LocalFotos.esquecer(currentUid, 'perfil');
            S.fotoMini = await miniatura(blob, 96);
            S.temFotoPerfil = true;
            save();
            await atualizarAvatarNav();
            go('Perfil');
        } catch (erro) {
            console.error(erro);
            msg.textContent = 'Não consegui salvar a foto neste navegador. Tente outra imagem.';
        }
        evento.target.value = '';
    }

    async function perfilAfter() {
        const input = document.getElementById('fotoInput');
        if (input) input.addEventListener('change', trocarFoto);
        window.LocalFotos.hidratar(document.getElementById('app'));
        if (!currentUid) return;
        try {
            const dias = await window.db.collection('usuarios').doc(currentUid).collection('diario').get();
            const el = document.getElementById('statDias');
            if (el) el.textContent = dias.size;
        } catch (e) { console.error(e); }
        try {
            const posts = await window.db.collection('blog').where('autorId', '==', currentUid).get();
            const el = document.getElementById('statPosts');
            if (el) el.textContent = posts.size;
        } catch (e) { console.error(e); }
    }

    // ---------- Configurações ----------
    function configuracoes() {
        const p = preferencias();
        const logado = !!currentUid;
        return wrap(`
            <section class="config">
                <span class="eyebrow">CONFIGURAÇÕES</span>
                <h1>Configurações e privacidade</h1>
                <p>Ajuste como o site funciona para você e consulte como tratamos seus dados.</p>

                <div class="c">
                    <h2>Preferências de leitura</h2>
                    <div class="config-linha">
                        <div><strong>Texto maior</strong><small>Aumenta o tamanho das letras em todo o site.</small></div>
                        <button type="button" aria-pressed="${!!p.textoGrande}" onclick="window.Pages.alternar('textoGrande')">${p.textoGrande ? 'Desativar' : 'Ativar'}</button>
                    </div>
                    <div class="config-linha">
                        <div><strong>Reduzir animações</strong><small>Desativa movimentos e transições da interface.</small></div>
                        <button type="button" aria-pressed="${!!p.semAnimacoes}" onclick="window.Pages.alternar('semAnimacoes')">${p.semAnimacoes ? 'Desativar' : 'Ativar'}</button>
                    </div>
                    <p class="ajuda">Essas preferências ficam salvas apenas neste navegador.</p>
                </div>

                <div class="c">
                    <h2>Conta</h2>
                    ${logado
                        ? `<p>Você está conectado como <strong>${esc(currentUser || S.name || '')}</strong>.</p>
                           <div class="row"><button onclick="go('Perfil')">Ir para o perfil</button><button onclick="logoutAccount()">Sair da conta</button></div>`
                        : `<p>Você ainda não está conectado.</p><div class="row"><button class="p" onclick="go('Conta')">Entrar ou criar conta</button></div>`}
                </div>

                <div class="c">
                    <h2>Documentos legais</h2>
                    <div class="row">
                        <button onclick="go('Política de Privacidade')">🔒 Política de Privacidade</button>
                        <button onclick="go('Termos de Uso')">📜 Termos de Uso</button>
                    </div>
                    <p class="ajuda">Versão atual: ${esc(window.VERSAO_TERMOS)}.</p>
                </div>

                <div class="c">
                    <h2>Seus direitos sobre os dados</h2>
                    <p>Você pode pedir a qualquer momento acesso, correção, portabilidade ou exclusão dos seus dados, nos termos da Lei Geral de Proteção de Dados (LGPD). Escreva para <a href="mailto:${esc(CONTATO_EMAIL)}">${esc(CONTATO_EMAIL)}</a>.</p>
                </div>
            </section>`);
    }

    function alternar(chave) {
        const p = preferencias();
        p[chave] = !p[chave];
        guardarPreferencias(p);
        aplicarPreferencias();
        go('Configurações');
    }

    // ---------- Documentos legais ----------
    function privacidade() {
        return wrap(`
            <article class="legal">
                <span class="eyebrow">DOCUMENTO LEGAL</span>
                <h1>Política de Privacidade</h1>
                <p><strong>Versão ${esc(window.VERSAO_PRIVACIDADE)}.</strong> Esta política explica quais dados o Compostajá coleta, por que coleta, como protege e quais são os seus direitos. Ela segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>

                <h2>1. Quem trata seus dados</h2>
                <p>O Compostajá é um projeto educativo sobre compostagem. Para dúvidas sobre privacidade, fale com o responsável pelo projeto no e-mail <a href="mailto:${esc(CONTATO_EMAIL)}">${esc(CONTATO_EMAIL)}</a>.</p>

                <h2>2. Quais dados coletamos</h2>
                <p><strong>Dados de conta:</strong> nome, e-mail e senha. A senha é armazenada pelo serviço de autenticação do Firebase, em formato protegido; o Compostajá não tem acesso à senha em texto.</p>
                <p><strong>Dados de perfil:</strong> foto de perfil (opcional). Ela fica guardada apenas no navegador que você usa e não é enviada aos nossos servidores.</p>
                <p><strong>Dados de uso:</strong> progresso nas lições, pontos, certificados e respostas dos quizzes.</p>
                <p><strong>Conteúdo que você cria:</strong> textos e adesivos das páginas do diário, posts publicados no blog e a foto de capa de cada post. As fotos e vídeos do diário ficam guardados apenas no navegador que você usa, e não são enviados aos nossos servidores. Por isso, eles não aparecem se você entrar pelo perfil em outro dispositivo ou se limpar os dados do navegador.</p>
                <p><strong>Conversas com o CompostaBot:</strong> o texto das perguntas é enviado ao serviço de IA para gerar a resposta. Não peça que incluamos dados pessoais ou sensíveis nas perguntas.</p>
                <p><strong>Armazenamento local:</strong> o navegador guarda preferências de leitura, uma cópia do seu progresso, a foto de perfil e as fotos e vídeos do diário, para o site funcionar mais rápido. Ao sair da conta, a cópia do seu progresso é apagada deste navegador. A foto de perfil e as mídias do diário continuam guardadas, separadas por conta, e só aparecem quando você entra de novo. Você também pode apagar tudo limpando o armazenamento do navegador.</p>

                <h2>3. Para que usamos seus dados</h2>
                <p>Usamos seus dados para criar e manter sua conta, salvar seu progresso e seu diário, exibir seu perfil e seus posts no blog, responder às suas dúvidas no CompostaBot e garantir a segurança do serviço.</p>

                <h2>4. Base legal</h2>
                <p>O tratamento se apoia no seu consentimento, que você dá ao aceitar esta política no cadastro, e na execução do serviço que você solicitou. Você pode retirar o consentimento a qualquer momento, o que pode implicar o encerramento da conta.</p>

                <h2>5. Com quem os dados são compartilhados</h2>
                <p>Não vendemos seus dados. Eles são processados por provedores que nos ajudam a operar o site: Google Firebase (autenticação, banco de dados e hospedagem) e Google Gemini (respostas do CompostaBot). Esses provedores seguem suas próprias políticas de privacidade e de segurança.</p>

                <h2>6. Publicações públicas</h2>
                <p>O blog é público: nome de autor, uma miniatura da sua foto de perfil, título, texto e a foto de capa dos posts ficam visíveis para qualquer pessoa. Já o diário é privado e só você tem acesso às suas páginas.</p>

                <h2>7. Por quanto tempo guardamos</h2>
                <p>Mantemos os dados enquanto sua conta existir. Após um pedido de exclusão, removemos os dados em um prazo razoável, salvo quando precisarmos guardá-los por obrigação legal.</p>

                <h2>8. Segurança</h2>
                <p>Usamos regras de acesso no banco de dados e no armazenamento para que cada pessoa acesse apenas o próprio diário e perfil. Nenhum sistema é totalmente imune a falhas; por isso, escolha uma senha forte e não a compartilhe.</p>

                <h2>9. Crianças e adolescentes</h2>
                <p>O Compostajá não é direcionado a crianças. Menores de 18 anos devem usar o site com a ciência e o consentimento de um responsável.</p>

                <h2>10. Seus direitos</h2>
                <p>Você pode solicitar, a qualquer momento: confirmação de tratamento, acesso aos seus dados, correção, anonimização, portabilidade, eliminação e informações sobre compartilhamentos. Para isso, escreva para <a href="mailto:${esc(CONTATO_EMAIL)}">${esc(CONTATO_EMAIL)}</a>.</p>

                <h2>11. Alterações</h2>
                <p>Quando esta política mudar, atualizaremos a versão no topo do documento. Mudanças relevantes serão informadas no site.</p>
            </article>`);
    }

    function termos() {
        return wrap(`
            <article class="legal">
                <span class="eyebrow">DOCUMENTO LEGAL</span>
                <h1>Termos de Uso</h1>
                <p><strong>Versão ${esc(window.VERSAO_TERMOS)}.</strong> Ao criar uma conta ou usar o Compostajá, você concorda com estes termos.</p>

                <h2>1. O serviço</h2>
                <p>O Compostajá oferece conteúdos educativos sobre compostagem: guia, jogos, quizzes, assistente de dúvidas (CompostaBot), diário pessoal e blog comunitário.</p>

                <h2>2. Conta</h2>
                <p>Você é responsável pelas informações que fornece e por manter sua senha em sigilo. Avise-nos se perceber acesso não autorizado à sua conta.</p>

                <h2>3. Conteúdo que você publica</h2>
                <p>Você é o único responsável pelo que escreve, fotografa ou publica no diário e no blog. Ao publicar no blog, você nos autoriza a exibir esse conteúdo no site, sem cobrança, enquanto o post estiver disponível. Você pode editar ou excluir seus posts a qualquer momento.</p>

                <h2>4. Condutas proibidas</h2>
                <p>Não é permitido publicar conteúdo ilegal, ofensivo, discriminatório, violento, sexual, que exponha dados pessoais de terceiros sem autorização, que contenha vírus ou que induza ao erro. Também não é permitido tentar acessar dados de outras pessoas ou prejudicar o funcionamento do site.</p>

                <h2>5. Moderação</h2>
                <p>Podemos remover conteúdos que violem estes termos, com ou sem aviso prévio, e suspender contas que reincidam nas condutas proibidas.</p>

                <h2>6. Conteúdo educativo</h2>
                <p>As informações sobre compostagem têm finalidade educativa. Elas não substituem orientação de profissionais de agronomia, saúde ou segurança. As respostas do CompostaBot são geradas por inteligência artificial e podem conter erros.</p>

                <h2>7. Propriedade intelectual</h2>
                <p>Os textos, jogos, marcas e a identidade visual do Compostajá pertencem ao projeto e aos seus criadores. Os conteúdos que você publica continuam sendo seus, observada a licença da seção 3.</p>

                <h2>8. Disponibilidade</h2>
                <p>Empenhamos esforços para manter o site disponível, mas ele pode sair do ar para manutenção ou por falhas externas, sem que isso gere direito a indenização.</p>

                <h2>9. Encerramento</h2>
                <p>Você pode deixar de usar o Compostajá a qualquer momento. Podemos encerrar contas que violem estes termos.</p>

                <h2>10. Alterações</h2>
                <p>Podemos atualizar estes termos. A versão vigente é sempre a publicada nesta página. Ao continuar usando o site após uma mudança, você concorda com a nova versão.</p>

                <h2>11. Lei aplicável</h2>
                <p>Estes termos são regidos pelas leis da República Federativa do Brasil. Dúvidas podem ser enviadas para <a href="mailto:${esc(CONTATO_EMAIL)}">${esc(CONTATO_EMAIL)}</a>.</p>
            </article>`);
    }

    // ---------- Janela de documentos legais (abre sobre a página atual) ----------
    let janelaLegal = null;
    let foco = null;

    function fecharLegal() {
        if (!janelaLegal) return;
        janelaLegal.remove();
        janelaLegal = null;
        document.body.classList.remove('com-janela');
        if (foco && foco.focus) foco.focus();
        foco = null;
    }

    // Monta o documento dentro de uma janela com um X no topo. A página atual não muda.
    function abrirLegal(qual) {
        fecharLegal();
        const eTermos = qual === 'Termos de Uso';
        const html = eTermos ? termos() : privacidade();
        const rascunho = document.createElement('div');
        rascunho.innerHTML = html;
        const corpo = rascunho.querySelector('.legal');
        const titulo = eTermos ? 'Termos de Uso' : 'Política de Privacidade';

        foco = document.activeElement;
        janelaLegal = document.createElement('div');
        janelaLegal.className = 'modal-legal-fundo';
        janelaLegal.innerHTML = `
            <div class="modal-legal" role="dialog" aria-modal="true" aria-labelledby="modalLegalTitulo">
                <div class="modal-legal-topo">
                    <span id="modalLegalTitulo" class="modal-legal-titulo">${titulo}</span>
                    <button type="button" class="modal-legal-fechar" aria-label="Fechar" title="Fechar">×</button>
                </div>
                <div class="modal-legal-corpo" tabindex="0"></div>
            </div>`;
        janelaLegal.querySelector('.modal-legal-corpo').appendChild(corpo || rascunho);
        janelaLegal.addEventListener('click', ev => {
            if (ev.target === janelaLegal) fecharLegal();
        });
        janelaLegal.querySelector('.modal-legal-fechar').addEventListener('click', fecharLegal);
        document.body.appendChild(janelaLegal);
        document.body.classList.add('com-janela');
        janelaLegal.querySelector('.modal-legal-fechar').focus();
    }

    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape') fecharLegal();
    });

    // ---------- Hooks de pós-renderização ----------
    const MAPA_VISITAS = { 'Guia': 'aprenda', 'Jogos': 'pratique', 'Dúvidas': 'converse', 'Diário': 'registre' };

    function after(v) {
        const chave = MAPA_VISITAS[v];
        if (chave) {
            S.visitas = S.visitas || {};
            if (!S.visitas[chave]) { S.visitas[chave] = true; save(); }
        }
        if (v === 'Perfil') perfilAfter();
        if (v === 'Diário' && window.Pages.diarioAfter) window.Pages.diarioAfter();
        if (v === 'Blog' && window.Pages.blogAfter) window.Pages.blogAfter();
        if (v === 'Dúvidas' && window.CompostaBot) window.CompostaBot.render();
    }

    window.Pages = Object.assign(window.Pages || {}, {
        util: { redimensionar, esc, pedirLogin, miniatura },
        inicio, conta, perfil, salvarNome, configuracoes, alternar,
        privacidade, termos, after, abrirLegal, fecharLegal,
        chat: () => window.CompostaBot.html(),
        diario: () => window.Pages.diarioHTML(),
        blog: () => window.Pages.blogHTML(),
        contatoEmail: CONTATO_EMAIL
    });
})();
