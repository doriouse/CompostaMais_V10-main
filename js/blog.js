/**
 * Blog público da comunidade. Qualquer pessoa lê; quem tem conta publica, edita e exclui
 * apenas os próprios posts. Coleção: blog/{postId}. Capas: blog/{uid}/{arquivo}.
 */
(function () {
    const colBlog = () => window.db.collection('blog');
    const agora = () => firebase.firestore.FieldValue.serverTimestamp();
    const esc = v => window.Pages.util.esc(v);
    const el = id => document.getElementById(id);

    function formatarData(ts) {
        if (ts && typeof ts.toDate === 'function') {
            return ts.toDate().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
        }
        return 'agora';
    }

    function resumo(texto) {
        const t = String(texto || '').replace(/\s+/g, ' ').trim();
        return t.length > 160 ? t.slice(0, 157) + '…' : t;
    }

    // A capa vai junto com o post, como texto (data URL), em tamanho que cabe no Firestore.
    // Antes, o post só era gravado depois do envio da foto ao Storage; se o envio falhava, nada era publicado.
    function lerComoTexto(blob) {
        return new Promise((resolve, reject) => {
            const leitor = new FileReader();
            leitor.onload = () => resolve(leitor.result);
            leitor.onerror = () => reject(new Error('Não consegui ler a foto escolhida.'));
            leitor.readAsDataURL(blob);
        });
    }

    async function capaParaTexto(arquivo) {
        const tentativas = [[1000, 0.8], [800, 0.7], [600, 0.6]];
        for (const [lado, qualidade] of tentativas) {
            const blob = await window.Pages.util.redimensionar(arquivo, lado, qualidade);
            const texto = await lerComoTexto(blob);
            if (texto.length < 600000) return texto;
        }
        throw new Error('Esta foto ficou grande demais. Escolha outra imagem.');
    }

    function avatar(p) {
        if (p.autorFoto) return `<img class="mini-avatar" src="${esc(p.autorFoto)}" alt="">`;
        const inicial = String(p.autorNome || '?').trim().charAt(0).toUpperCase();
        return `<span class="mini-avatar" aria-hidden="true">${esc(inicial)}</span>`;
    }

    function cardHTML(id, p) {
        return `<article class="post-card">
            ${p.imagemUrl ? `<img src="${esc(p.imagemUrl)}" alt="" loading="lazy">` : `<div class="post-sem-foto" aria-hidden="true">🌿</div>`}
            <div class="post-corpo">
                <h2>${esc(p.titulo)}</h2>
                <p class="post-resumo">${esc(resumo(p.texto))}</p>
                <div class="post-autor">${avatar(p)}<span>${esc(p.autorNome || 'Participante')}</span><span class="post-data">${formatarData(p.criadoEm)}</span></div>
                <button type="button" class="ler-mais" onclick="go('Blog','post:${id}')">Ler post →</button>
            </div>
        </article>`;
    }

    function blogHTML() {
        const acao = currentUid
            ? `<button class="p" onclick="go('Blog','novo')">✍️ Escrever um post</button>`
            : `<button class="p" onclick="go('Conta')">Entrar para escrever</button>`;
        return wrap(`
            <section class="blog-page">
                <div class="blog-cabeca">
                    <div>
                        <span class="eyebrow">COMUNIDADE</span>
                        <h1>Blog do Compostajá</h1>
                        <p>Experiências reais de quem compostra em casa, na varanda ou na escola. Conte o que deu certo, o que deu errado e o que você aprendeu.</p>
                    </div>
                    ${acao}
                </div>
                <div id="blogConteudo" class="blog-conteudo"><p class="ajuda">Carregando posts…</p></div>
            </section>`);
    }

    async function listar() {
        const box = el('blogConteudo');
        try {
            const snap = await colBlog().orderBy('criadoEm', 'desc').limit(40).get();
            if (snap.empty) {
                box.innerHTML = `<div class="c"><p>Ainda não há posts por aqui. Seja a primeira pessoa a contar sua experiência! 🌱</p></div>`;
                return;
            }
            box.innerHTML = `<div class="blog-grid">${snap.docs.map(d => cardHTML(d.id, d.data())).join('')}</div>`;
        } catch (erro) {
            console.error(erro);
            box.innerHTML = `<p class="msg-status">Não consegui carregar o blog agora. Verifique sua conexão e tente de novo.</p>`;
        }
    }

    async function abrirPost(id) {
        const box = el('blogConteudo');
        try {
            const snap = await colBlog().doc(id).get();
            if (!snap.exists) {
                box.innerHTML = `<div class="c"><p>Este post não existe mais.</p><button onclick="go('Blog')">Voltar ao blog</button></div>`;
                return;
            }
            const p = snap.data();
            const souAutor = currentUid && p.autorId === currentUid;
            const paragrafos = String(p.texto || '').split(/\n{2,}/)
                .map(t => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('');
            box.innerHTML = `
                <article class="post-completo">
                    <button type="button" class="np" onclick="go('Blog')">← Todos os posts</button>
                    ${p.imagemUrl ? `<img class="post-capa" src="${esc(p.imagemUrl)}" alt="">` : ''}
                    <h1>${esc(p.titulo)}</h1>
                    <div class="post-autor">${avatar(p)}<span>${esc(p.autorNome || 'Participante')}</span><span class="post-data">${formatarData(p.criadoEm)}</span></div>
                    <div class="post-texto">${paragrafos}</div>
                    ${souAutor ? `<div class="row post-acoes">
                        <button type="button" onclick="go('Blog','editar:${id}')">Editar</button>
                        <button type="button" onclick="window.Pages.blogExcluir('${id}')">Excluir</button>
                    </div>` : ''}
                </article>`;
        } catch (erro) {
            console.error(erro);
            box.innerHTML = `<p class="msg-status">Não consegui abrir este post. Tente novamente.</p>`;
        }
    }

    function formulario(p, id) {
        const box = el('blogConteudo');
        if (!currentUid) {
            box.innerHTML = `<section class="c aviso-login"><h2>Entre para publicar</h2><p>Você precisa de uma conta para escrever no blog.</p><button class="p" onclick="go('Conta')">Entrar ou criar conta</button></section>`;
            return;
        }
        box.innerHTML = `
            <section class="c blog-form">
                <button type="button" class="np" onclick="go('Blog')">← Voltar ao blog</button>
                <h2>${id ? 'Editar post' : 'Novo post'}</h2>
                <form id="blogForm" onsubmit="event.preventDefault();window.Pages.blogSalvar(${id ? `'${id}'` : 'null'})">
                    <label class="auth-field">Título
                        <input id="bTitulo" maxlength="120" required value="${esc(p ? p.titulo : '')}" placeholder="Ex.: Minha primeira composteira no apartamento">
                    </label>
                    <label class="auth-field">Sua experiência
                        <textarea id="bTexto" rows="10" maxlength="6000" required placeholder="Conte como começou, o que deu certo, o que você ajustou e dicas para quem está começando.">${esc(p ? p.texto : '')}</textarea>
                    </label>
                    <label class="auth-field">Foto de capa (opcional)
                        <input id="bFoto" type="file" accept="image/*">
                    </label>
                    ${id && p && p.imagemUrl ? `<p class="ajuda">Este post já tem uma foto de capa. Enviar outra substitui a atual.</p>` : ''}
                    <p class="ajuda">Dica: deixe uma linha em branco para separar parágrafos.</p>
                    <div class="row">
                        <button class="p" type="submit">Publicar</button>
                        <button type="button" onclick="go('Blog')">Cancelar</button>
                    </div>
                    <p id="bMsg" class="msg-status" role="status" aria-live="polite"></p>
                </form>
            </section>`;
    }

    async function carregarEdicao(id) {
        const box = el('blogConteudo');
        try {
            const snap = await colBlog().doc(id).get();
            if (!snap.exists || !currentUid || snap.data().autorId !== currentUid) {
                box.innerHTML = `<p class="msg-status">Você só pode editar os seus próprios posts.</p>`;
                return;
            }
            formulario(snap.data(), id);
        } catch (erro) {
            console.error(erro);
            box.innerHTML = `<p class="msg-status">Não consegui carregar o post para edição.</p>`;
        }
    }

    // Traduz o erro técnico em uma orientação que a pessoa consegue seguir.
    function mensagemDeErro(erro) {
        if (erro && erro.code === 'permission-denied') {
            return 'O banco de dados recusou a publicação. No Firebase, publique as regras de firestore.rules (veja README_FIREBASE.md).';
        }
        if (erro && erro.code === 'unavailable') {
            return 'Sem conexão com o banco de dados. Verifique sua internet e tente de novo.';
        }
        if (erro && erro.message && erro.message.length < 140) return erro.message;
        return 'Não consegui publicar. Verifique sua conexão e tente de novo.';
    }

    async function salvar(id) {
        const titulo = el('bTitulo').value.trim().replace(/\s+/g, ' ');
        const texto = el('bTexto').value.trim();
        const msg = el('bMsg');
        const botao = document.querySelector('#blogForm button[type=submit]');
        if (titulo.length < 3) { msg.textContent = 'O título precisa ter pelo menos 3 letras.'; return; }
        if (texto.length < 20) { msg.textContent = 'Escreva um pouco mais: mínimo de 20 caracteres.'; return; }
        if (!currentUid) return;

        botao.disabled = true;
        msg.textContent = 'Publicando…';
        try {
            const dados = {
                titulo, texto,
                autorId: currentUid,
                autorNome: currentUser || S.name || 'Participante',
                autorFoto: S.fotoMini || null,
                atualizadoEm: agora()
            };
            const arquivo = el('bFoto').files[0];
            if (arquivo) {
                if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
                if (arquivo.size > 8 * 1024 * 1024) throw new Error('A imagem passa de 8 MB. Escolha outra.');
                dados.imagemUrl = await capaParaTexto(arquivo);
            }
            let postId = id;
            if (id) {
                await colBlog().doc(id).update(dados);
            } else {
                dados.criadoEm = agora();
                postId = (await colBlog().add(dados)).id;
            }
            go('Blog', 'post:' + postId);
        } catch (erro) {
            console.error(erro);
            msg.textContent = mensagemDeErro(erro);
            botao.disabled = false;
        }
    }

    async function excluir(id) {
        if (!currentUid) return;
        if (!confirm('Excluir este post? Essa ação não pode ser desfeita.')) return;
        try {
            await colBlog().doc(id).delete();
            go('Blog');
        } catch (erro) {
            console.error(erro);
            alert('Não consegui excluir o post agora. Tente de novo.');
        }
    }

    function blogAfter() {
        if (!el('blogConteudo')) return;
        const a = (typeof arg === 'string') ? arg : '';
        if (a.startsWith('post:')) return abrirPost(a.slice(5));
        if (a.startsWith('editar:')) return carregarEdicao(a.slice(7));
        if (a === 'novo') return formulario(null, null);
        return listar();
    }

    window.Pages = Object.assign(window.Pages || {}, {
        blogHTML,
        blogAfter,
        blogSalvar: salvar,
        blogExcluir: excluir
    });
})();
