/**
 * Armazenamento local de mídias (IndexedDB).
 *
 * Fotos e vídeos do diário e a foto de perfil ficam guardados SOMENTE neste navegador,
 * separados por usuário. Não são enviados ao Firebase Storage. Os textos e a
 * organização do diário continuam no Firestore.
 *
 * Uso nos elementos: <img data-local="ID"> ou <video data-local="ID">.
 * Depois de inserir elementos na página, chame LocalFotos.hidratar(raiz).
 */
(function () {
    const NOME_BANCO = 'compostajaLocal';
    const VERSAO = 1;
    const LOJA = 'midias';
    const urls = new Map();   // chave -> URL temporária (blob:) já criada
    let banco = null;

    function abrir() {
        if (banco) return banco;
        banco = new Promise((resolve, reject) => {
            if (!('indexedDB' in window)) {
                reject(new Error('Este navegador não oferece armazenamento local.'));
                return;
            }
            const pedido = indexedDB.open(NOME_BANCO, VERSAO);
            pedido.onupgradeneeded = () => {
                const db = pedido.result;
                if (!db.objectStoreNames.contains(LOJA)) db.createObjectStore(LOJA, { keyPath: 'chave' });
            };
            pedido.onsuccess = () => resolve(pedido.result);
            pedido.onerror = () => { banco = null; reject(pedido.error); };
        });
        return banco;
    }

    const chaveDe = (uid, id) => `${uid}:${id}`;

    function transacao(modo, operacao) {
        return abrir().then(db => new Promise((resolve, reject) => {
            const tx = db.transaction(LOJA, modo);
            const pedido = operacao(tx.objectStore(LOJA));
            tx.oncomplete = () => resolve(pedido.result);
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error || new Error('Não foi possível gravar localmente. O espaço do navegador pode estar cheio.'));
        }));
    }

    function esquecer(uid, id) {
        const k = chaveDe(uid, id);
        if (urls.has(k)) {
            URL.revokeObjectURL(urls.get(k));
            urls.delete(k);
        }
    }

    async function salvar(uid, id, blob, tipo) {
        await transacao('readwrite', loja => loja.put({ chave: chaveDe(uid, id), uid, tipo, blob, criadoEm: Date.now() }));
        esquecer(uid, id);
        return id;
    }

    async function obter(uid, id) {
        const registro = await transacao('readonly', loja => loja.get(chaveDe(uid, id)));
        return registro ? registro.blob : null;
    }

    async function remover(uid, id) {
        await transacao('readwrite', loja => loja.delete(chaveDe(uid, id)));
        esquecer(uid, id);
    }

    async function url(uid, id) {
        const k = chaveDe(uid, id);
        if (urls.has(k)) return urls.get(k);
        const blob = await obter(uid, id);
        if (!blob) return null;
        const temporaria = URL.createObjectURL(blob);
        urls.set(k, temporaria);
        return temporaria;
    }

    // Preenche as mídias locais de uma área da página. Mídia ausente vira um aviso discreto.
    async function hidratar(raiz) {
        if (!raiz || !currentUid) return;
        const pendentes = raiz.querySelectorAll('[data-local]:not([data-carregado])');
        for (const el of pendentes) {
            el.dataset.carregado = '1';
            const id = el.dataset.local;
            let endereco = null;
            try {
                endereco = await url(currentUid, id);
            } catch (erro) {
                console.warn('Não consegui abrir a mídia local', id, erro);
            }
            if (endereco) {
                el.src = endereco;
                continue;
            }
            const aviso = document.createElement('span');
            aviso.className = el.dataset.faltaClasse || 'midia-falta';
            aviso.textContent = el.dataset.falta !== undefined
                ? el.dataset.falta
                : (el.tagName === 'VIDEO' ? 'Vídeo indisponível neste navegador.' : 'Foto indisponível neste navegador.');
            el.replaceWith(aviso);
        }
    }

    // Solta as URLs temporárias em memória (usado ao sair da conta).
    function limparCache() {
        urls.forEach(u => URL.revokeObjectURL(u));
        urls.clear();
    }

    window.LocalFotos = { salvar, obter, remover, url, esquecer, hidratar, limparCache };
})();
