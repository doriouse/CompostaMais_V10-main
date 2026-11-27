/**
 * Diário de compostagem: um livro 3D em que cada dia é uma página.
 * - Textos, adesivos e posições ficam no Firestore: usuarios/{uid}/diario/{AAAA-MM-DD}
 * - Fotos e vídeos ficam SOMENTE neste navegador (IndexedDB, via armazenamento-local.js).
 *   O Firestore guarda apenas um identificador (localId) de cada mídia.
 * - Adesivos e anexos podem ser arrastados (mouse ou toque) ou tocados para entrar no centro.
 */
(function () {
    const ADESIVOS = [
        { grupo: 'Compostagem', itens: ['🍌', '🍎', '🥕', '🥬', '🍂', '🪱', '🐛', '🐞'] },
        { grupo: 'Natureza', itens: ['🌱', '🌿', '🍃', '🌻', '🌸', '🍄', '🌳', '🌵'] },
        { grupo: 'Clima', itens: ['🌞', '🌧️', '💧', '⭐', '✨', '🌈', '🌙', '☁️'] },
        { grupo: 'Detalhes', itens: ['❤️', '🦋', '🎉', '📌', '🌟', '🧺', '🪴', '♻️'] }
    ];
    const DIAS_SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const LIMITE_FOTO = 15 * 1024 * 1024;
    const LIMITE_VIDEO = 30 * 1024 * 1024;

    const estado = {
        uid: null,
        chave: '',
        texto: '',
        itens: [],
        dias: {},          // resumo de cada dia com entrada, para a prateleira
        selecionado: null,
        timerSalvar: null,
        salvando: false,
        pendente: false,
        ocupadoAnexo: false
    };

    const pad = n => String(n).padStart(2, '0');
    const chaveDe = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const hojeChave = () => chaveDe(new Date());
    const dataDe = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d); };
    const somarDias = (k, n) => { const d = dataDe(k); d.setDate(d.getDate() + n); return chaveDe(d); };
    const valido = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
    const limitar = (v, min, max) => Math.min(max, Math.max(min, v));
    const esc = v => window.Pages.util.esc(v);
    const util = () => window.Pages.util;

    const docDia = k => window.db.collection('usuarios').doc(currentUid).collection('diario').doc(k);
    const colDias = () => window.db.collection('usuarios').doc(currentUid).collection('diario');
    const agora = () => firebase.firestore.FieldValue.serverTimestamp();

    function formatarCurta(k) {
        const d = dataDe(k);
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    }

    function mostrarStatus(texto) {
        const el = document.getElementById('diarioStatus');
        if (el) el.textContent = texto;
    }

    function mostrarAnexo(texto) {
        const el = document.getElementById('anexoMsg');
        if (el) el.textContent = texto;
    }

    function horaAgora() {
        return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    function resumoDe(itens, texto) {
        const primeiraFoto = (itens || []).find(i => i.tipo === 'imagem');
        const primeiroAdesivo = (itens || []).find(i => i.tipo === 'sticker');
        return {
            capaLocal: primeiraFoto && primeiraFoto.localId ? primeiraFoto.localId : null,
            capa: primeiraFoto && !primeiraFoto.localId ? primeiraFoto.url : null,
            adesivo: primeiroAdesivo ? primeiroAdesivo.valor : null,
            n: (itens || []).length,
            temTexto: !!(texto && texto.trim())
        };
    }

    // ---------- Página (HTML) ----------
    function diarioHTML() {
        if (!currentUid) {
            return util().pedirLogin('Seu diário é pessoal', 'Entre na sua conta para criar páginas, anexar fotos e vídeos e guardar tudo com segurança.');
        }
        const paleta = ADESIVOS.map(g => `
            <div class="paleta-grupo">
                <h3>${g.grupo}</h3>
                <div class="paleta-itens">
                    ${g.itens.map(e => `<button type="button" class="adesivo" data-emoji="${e}" aria-label="Adesivo ${e}">${e}</button>`).join('')}
                </div>
            </div>`).join('');

        return wrap(`
            <section class="diario-page">
                <div class="diario-cabeca">
                    <span class="eyebrow">MEU DIÁRIO</span>
                    <h1>Seu diário de compostagem</h1>
                    <p>Cada dia é uma página. Escreva, arraste adesivos e anexe fotos ou vídeos da sua composteira. Os textos ficam salvos na sua conta; as fotos e vídeos ficam neste navegador.</p>
                </div>

                <div class="diario-barra">
                    <div class="nav-dia">
                        <button type="button" onclick="window.Pages.diarioDia(-1)" aria-label="Dia anterior">◀</button>
                        <input type="date" id="diaData" aria-label="Escolher a data da página">
                        <button type="button" onclick="window.Pages.diarioDia(1)" aria-label="Próximo dia">▶</button>
                        <button type="button" onclick="window.Pages.diarioIr('${hojeChave()}')">Hoje</button>
                    </div>
                    <span id="diarioStatus" class="msg-status" role="status" aria-live="polite"></span>
                </div>

                <div class="diario-corpo">
                    <div class="livro-cena">
                        <div class="livro" id="livro">
                            <section class="pagina esquerda" aria-label="Anotações do dia">
                                <div class="pagina-cabeca">
                                    <span id="diaSemana"></span>
                                    <strong id="diaNumero"></strong>
                                    <span id="diaMes"></span>
                                </div>
                                <label class="sr-only" for="diarioTexto">Anotações do dia</label>
                                <textarea id="diarioTexto" maxlength="4000" placeholder="Hoje minha composteira…"></textarea>
                                <div class="pagina-rodape">
                                    <button type="button" class="p" onclick="window.Pages.diarioSalvarAgora()">Salvar página</button>
                                </div>
                            </section>
                            <div class="lombada" aria-hidden="true"></div>
                            <section class="pagina direita" id="paginaDireita" aria-label="Área de adesivos e fotos">
                                <p class="dica-pagina" id="dicaPagina">Arraste adesivos e fotos para cá ✨</p>
                            </section>
                        </div>
                    </div>

                    <aside class="paleta c" aria-label="Adesivos e anexos">
                        <h2>Adesivos</h2>
                        <p class="ajuda">Arraste para a página ou toque para colocar no centro.</p>
                        ${paleta}
                        <h2>Anexos</h2>
                        <label class="btn-arquivo btn-largo">
                            <input type="file" id="anexo" accept="image/*,video/*" multiple>
                            📷 Foto ou 🎬 vídeo do computador
                        </label>
                        <p class="ajuda">Fotos até 15 MB (são reduzidas automaticamente). Vídeos até 30 MB. Ficam guardadas só neste navegador.</p>
                        <p id="anexoMsg" class="msg-status" role="status" aria-live="polite"></p>
                    </aside>
                </div>

                <h2 class="sub">Suas páginas</h2>
                <div id="prateleira" class="prateleira" aria-label="Páginas salvas"></div>
            </section>`);
    }

    // ---------- Renderização ----------
    function renderCabecalho() {
        const d = dataDe(estado.chave);
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('diaSemana', DIAS_SEMANA[d.getDay()]);
        set('diaNumero', d.getDate());
        set('diaMes', `de ${MESES[d.getMonth()]} de ${d.getFullYear()}`);
        const data = document.getElementById('diaData');
        if (data) data.value = estado.chave;
        const txt = document.getElementById('diarioTexto');
        if (txt && txt.value !== estado.texto) txt.value = estado.texto;
    }

    function ferramentas() {
        return `<div class="item-ferr" role="toolbar" aria-label="Ferramentas do item">
            <button type="button" data-acao="menor" aria-label="Diminuir">−</button>
            <button type="button" data-acao="maior" aria-label="Aumentar">+</button>
            <button type="button" data-acao="apagar" aria-label="Remover">🗑️</button>
        </div>`;
    }

    // Mídia guardada neste navegador (localId) ou, em itens antigos, a URL remota.
    function fonteDaMidia(it) {
        if (it.url && !it.localId) return `src="${esc(it.url)}"`;
        return `data-local="${esc(it.localId || '')}"`;
    }

    function criarElemento(it) {
        const el = document.createElement('div');
        el.className = `item item-${it.tipo}` + (estado.selecionado === it.id ? ' selecionado' : '');
        el.dataset.id = it.id;
        el.style.left = it.x + '%';
        el.style.top = it.y + '%';
        el.style.setProperty('--s', it.s);
        if (it.tipo === 'sticker') {
            el.textContent = it.valor;
        } else if (it.tipo === 'imagem') {
            el.innerHTML = `<img ${fonteDaMidia(it)} alt="Foto anexada ao diário" draggable="false">`;
        } else {
            el.innerHTML = `<div class="alca" aria-hidden="true">⠿ mover</div><video ${fonteDaMidia(it)} controls playsinline preload="metadata"></video>`;
        }
        if (estado.selecionado === it.id) el.insertAdjacentHTML('beforeend', ferramentas());
        el.addEventListener('pointerdown', iniciarMovimento);
        return el;
    }

    function renderItens() {
        const pagina = document.getElementById('paginaDireita');
        if (!pagina) return;
        pagina.querySelectorAll('.item').forEach(n => n.remove());
        const dica = document.getElementById('dicaPagina');
        if (dica) dica.hidden = estado.itens.length > 0;
        estado.itens.forEach(it => pagina.appendChild(criarElemento(it)));
        if (window.LocalFotos) window.LocalFotos.hidratar(pagina);
    }

    function selecionar(id) {
        estado.selecionado = id;
        document.querySelectorAll('#paginaDireita .item').forEach(el => {
            const ativo = el.dataset.id === id;
            el.classList.toggle('selecionado', ativo);
            const antiga = el.querySelector('.item-ferr');
            if (antiga) antiga.remove();
            if (ativo) el.insertAdjacentHTML('beforeend', ferramentas());
        });
    }

    function renderPrateleira() {
        const box = document.getElementById('prateleira');
        if (!box) return;
        const chaves = Object.keys(estado.dias).sort().reverse();
        if (!chaves.length) {
            box.innerHTML = '<p class="ajuda">Suas páginas salvas aparecerão aqui.</p>';
            return;
        }
        box.innerHTML = chaves.map(k => {
            const r = estado.dias[k];
            const capa = r.capaLocal
                ? `<img data-local="${esc(r.capaLocal)}" data-falta="${esc(r.adesivo || '📖')}" data-falta-classe="dia-mini-sem" alt="">`
                : r.capa
                    ? `<img src="${esc(r.capa)}" alt="">`
                    : `<span class="dia-mini-sem" aria-hidden="true">${esc(r.adesivo || '📖')}</span>`;
            return `<button type="button" class="dia-mini ${k === estado.chave ? 'ativo' : ''}" onclick="window.Pages.diarioIr('${k}')" aria-label="Abrir a página de ${formatarCurta(k)}">
                <span class="dia-mini-capa">${capa}</span>
                <small>${formatarCurta(k)}</small>
            </button>`;
        }).join('');
        if (window.LocalFotos) window.LocalFotos.hidratar(box);
    }

    function animarPagina(direcao) {
        const livro = document.getElementById('livro');
        if (!livro || !direcao) return;
        livro.classList.remove('virar-depois', 'virar-antes');
        void livro.offsetWidth; // reinicia a animação
        livro.classList.add(direcao === 'antes' ? 'virar-antes' : 'virar-depois');
    }

    // ---------- Ações de dados ----------
    async function carregarPrateleira() {
        const snap = await colDias().get();
        estado.dias = {};
        snap.forEach(doc => {
            const d = doc.data();
            estado.dias[doc.id] = resumoDe(d.itens, d.texto);
        });
        renderPrateleira();
    }

    async function persistir() {
        if (!currentUid || !estado.chave) return;
        if (estado.salvando) { estado.pendente = true; return; }
        estado.salvando = true;
        const vazia = !estado.texto.trim() && estado.itens.length === 0;
        try {
            if (vazia) {
                await docDia(estado.chave).delete();
                delete estado.dias[estado.chave];
            } else {
                await docDia(estado.chave).set({
                    data: estado.chave,
                    texto: estado.texto,
                    itens: estado.itens,
                    atualizadoEm: agora()
                }, { merge: true });
                estado.dias[estado.chave] = resumoDe(estado.itens, estado.texto);
            }
            mostrarStatus(`Página salva ✓ às ${horaAgora()}`);
        } catch (erro) {
            console.error('Erro ao salvar a página do diário:', erro);
            mostrarStatus('Não consegui salvar agora. Verifique sua conexão e tente de novo.');
        } finally {
            estado.salvando = false;
            renderPrateleira();
            if (estado.pendente) { estado.pendente = false; persistir(); }
        }
    }

    function agendarSalvar(ms) {
        clearTimeout(estado.timerSalvar);
        estado.timerSalvar = setTimeout(() => { estado.timerSalvar = null; persistir(); }, ms);
        mostrarStatus('Alterações não salvas…');
    }

    async function descarregarPendencias() {
        if (estado.timerSalvar) {
            clearTimeout(estado.timerSalvar);
            estado.timerSalvar = null;
            await persistir();
        }
    }

    // Guarda a mídia neste navegador e devolve o item que vai para a página (sem URL remota).
    async function enviarBlob(blob, chave, tipo, tipoConteudo) {
        const id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        await window.LocalFotos.salvar(currentUid, id, blob, tipo);
        return { id, tipo, localId: id, x: 50, y: 40, s: tipo === 'video' ? 48 : 36 };
    }

    function adicionarAdesivo(valor, x, y) {
        const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        estado.itens.push({ id, tipo: 'sticker', valor, x, y, s: 12 });
        renderItens();
        selecionar(id);
        agendarSalvar(300);
    }

    // Grava um anexo numa página específica (usado quando o usuário já trocou de dia).
    async function anexarAoDia(chave, item) {
        const snap = await docDia(chave).get();
        const atual = snap.exists ? snap.data() : {};
        const itens = [...(atual.itens || []), item];
        await docDia(chave).set({ data: chave, itens, atualizadoEm: agora() }, { merge: true });
    }

    async function enviarArquivos(lista) {
        const arquivos = [...lista];
        const input = document.getElementById('anexo');
        const chaveAlvo = estado.chave;
        estado.ocupadoAnexo = true;
        for (const arq of arquivos) {
            const ehFoto = arq.type.startsWith('image/');
            const ehVideo = arq.type.startsWith('video/');
            if (!ehFoto && !ehVideo) { mostrarAnexo('Escolha apenas fotos ou vídeos.'); continue; }
            if (ehFoto && arq.size > LIMITE_FOTO) { mostrarAnexo(`A foto ${arq.name} é muito grande (máximo 15 MB).`); continue; }
            if (ehVideo && arq.size > LIMITE_VIDEO) { mostrarAnexo(`O vídeo ${arq.name} é muito grande (máximo 30 MB).`); continue; }
            mostrarAnexo(`Salvando ${arq.name} neste navegador…`);
            try {
                const blob = ehFoto ? await util().redimensionar(arq, 1400, 0.85) : arq;
                const tipo = ehFoto ? 'imagem' : 'video';
                const item = await enviarBlob(blob, chaveAlvo, tipo, ehFoto ? 'image/jpeg' : (arq.type || 'video/mp4'));
                item.x = 18 + Math.random() * 40;
                item.y = 20 + Math.random() * 30;
                if (estado.chave === chaveAlvo) {
                    estado.itens.push(item);
                    renderItens();
                    selecionar(item.id);
                    await persistir();
                } else {
                    await anexarAoDia(chaveAlvo, item);
                }
                mostrarAnexo(`${ehFoto ? 'Foto' : 'Vídeo'} adicionado ✓`);
            } catch (erro) {
                console.error(erro);
                mostrarAnexo(`Não consegui salvar ${arq.name} neste navegador. O espaço do navegador pode estar cheio.`);
            }
        }
        if (input) input.value = '';
        estado.ocupadoAnexo = false;
    }

    function removerItem(id) {
        const it = estado.itens.find(i => i.id === id);
        if (!it) return;
        estado.itens = estado.itens.filter(i => i.id !== id);
        if (it.localId) window.LocalFotos.remover(currentUid, it.localId).catch(() => {});
        if (estado.selecionado === id) estado.selecionado = null;
        renderItens();
        agendarSalvar(300);
    }

    async function abrirDia(k, direcao) {
        await descarregarPendencias();
        estado.chave = k;
        mostrarStatus('Carregando página…');
        try {
            const snap = await docDia(k).get();
            const d = snap.exists ? snap.data() : {};
            estado.texto = d.texto || '';
            estado.itens = Array.isArray(d.itens) ? d.itens : [];
            estado.selecionado = null;
            if (snap.exists) estado.dias[k] = resumoDe(estado.itens, estado.texto);
            else delete estado.dias[k];
            mostrarStatus('');
        } catch (erro) {
            console.error(erro);
            mostrarStatus('Não consegui carregar esta página. Tente de novo.');
        }
        renderCabecalho();
        renderItens();
        renderPrateleira();
        animarPagina(direcao);
    }

    // ---------- Movimento (mouse e toque) ----------
    function iniciarMovimento(e) {
        if (e.target.closest('.item-ferr')) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        const el = e.currentTarget;
        const it = estado.itens.find(i => i.id === el.dataset.id);
        if (!it) return;
        if (it.tipo === 'video' && !e.target.closest('.alca')) return; // deixa os controles do vídeo funcionarem
        e.preventDefault();
        selecionar(it.id);

        const pagina = document.getElementById('paginaDireita');
        const r = pagina.getBoundingClientRect();
        const x0 = e.clientX, y0 = e.clientY, ix = it.x, iy = it.y;
        let moveu = false;
        try { el.setPointerCapture(e.pointerId); } catch (_) {}

        const mover = ev => {
            const dx = (ev.clientX - x0) / r.width * 100;
            const dy = (ev.clientY - y0) / r.height * 100;
            if (Math.abs(dx) + Math.abs(dy) > 0.4) moveu = true;
            it.x = limitar(ix + dx, -4, 100);
            it.y = limitar(iy + dy, -4, 100);
            el.style.left = it.x + '%';
            el.style.top = it.y + '%';
        };
        const fim = () => {
            el.removeEventListener('pointermove', mover);
            el.removeEventListener('pointerup', fim);
            el.removeEventListener('pointercancel', fim);
            if (moveu) agendarSalvar(300);
        };
        el.addEventListener('pointermove', mover);
        el.addEventListener('pointerup', fim);
        el.addEventListener('pointercancel', fim);
    }

    // Adesivos da paleta: arrastar para a página ou tocar para colocar no centro.
    let suprimirClique = false;
    function iniciarArrasto(e, emoji) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const x0 = e.clientX, y0 = e.clientY;
        let arrastando = false;
        let fantasma = null;
        const pagina = () => document.getElementById('paginaDireita');

        const mover = ev => {
            if (!arrastando && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
            if (!arrastando) {
                arrastando = true;
                fantasma = document.createElement('div');
                fantasma.className = 'fantasma';
                fantasma.textContent = emoji;
                document.body.appendChild(fantasma);
            }
            fantasma.style.left = ev.clientX + 'px';
            fantasma.style.top = ev.clientY + 'px';
            const p = pagina();
            if (p) {
                const r = p.getBoundingClientRect();
                const dentro = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
                p.classList.toggle('destaque', dentro);
            }
        };
        const limpar = () => {
            window.removeEventListener('pointermove', mover);
            window.removeEventListener('pointerup', soltar);
            window.removeEventListener('pointercancel', limpar);
            if (fantasma) fantasma.remove();
            const p = pagina();
            if (p) p.classList.remove('destaque');
        };
        const soltar = ev => {
            const p = pagina();
            const foiArrasto = arrastando;
            if (foiArrasto && p) {
                const r = p.getBoundingClientRect();
                const dentro = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
                if (dentro) adicionarAdesivo(emoji, (ev.clientX - r.left) / r.width * 100 - 5, (ev.clientY - r.top) / r.height * 100 - 5);
            }
            if (foiArrasto) {
                suprimirClique = true;
                setTimeout(() => { suprimirClique = false; }, 0);
            }
            limpar();
        };
        window.addEventListener('pointermove', mover);
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', limpar);
    }

    // ---------- Navegação entre dias ----------
    function ligarEventos() {
        const txt = document.getElementById('diarioTexto');
        if (txt) {
            txt.addEventListener('input', () => { estado.texto = txt.value; agendarSalvar(900); });
            txt.addEventListener('blur', () => { if (estado.timerSalvar) { clearTimeout(estado.timerSalvar); estado.timerSalvar = null; persistir(); } });
        }
        document.querySelectorAll('.adesivo').forEach(b => {
            b.addEventListener('pointerdown', ev => iniciarArrasto(ev, b.dataset.emoji));
            b.addEventListener('click', () => {
                if (suprimirClique) return;
                const x = 45 + (Math.random() * 10 - 5);
                const y = 38 + (Math.random() * 10 - 5);
                adicionarAdesivo(b.dataset.emoji, x, y);
            });
        });
        const anexo = document.getElementById('anexo');
        if (anexo) anexo.addEventListener('change', () => enviarArquivos(anexo.files));
        const pagina = document.getElementById('paginaDireita');
        if (pagina) {
            pagina.addEventListener('pointerdown', ev => {
                if (ev.target === pagina || ev.target.id === 'dicaPagina') selecionar(null);
            });
            pagina.addEventListener('click', ev => {
                const b = ev.target.closest('[data-acao]');
                if (!b || !estado.selecionado) return;
                const it = estado.itens.find(i => i.id === estado.selecionado);
                if (!it) return;
                const acao = b.dataset.acao;
                if (acao === 'apagar') { removerItem(it.id); return; }
                it.s = acao === 'maior' ? Math.min(90, it.s + 4) : Math.max(6, it.s - 4);
                renderItens();
                selecionar(it.id);
                agendarSalvar(300);
            });
        }
        const data = document.getElementById('diaData');
        if (data) data.addEventListener('change', () => { if (valido(data.value)) window.Pages.diarioIr(data.value); });
    }

    // Migra entradas antigas (guardadas no documento do usuário) para a nova estrutura.
    async function migrarLegado() {
        if (!currentUid || !Array.isArray(S.diary) || !S.diary.length) return;
        mostrarStatus('Transferindo suas páginas antigas para a nuvem…');
        try {
            for (const entrada of [...S.diary].reverse()) {
                const [dataPt, texto, imagens] = entrada;
                const m = String(dataPt || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
                if (!m) { S.diary = S.diary.filter(x => x !== entrada); continue; }
                const k = `${m[3]}-${m[2]}-${m[1]}`;
                const snap = await docDia(k).get();
                const atual = snap.exists ? snap.data() : {};
                const itens = Array.isArray(atual.itens) ? [...atual.itens] : [];
                for (const src of (Array.isArray(imagens) ? imagens : [])) {
                    try {
                        const blob = await (await fetch(src)).blob();
                        const item = await enviarBlob(blob, k, 'imagem', 'image/jpeg');
                        item.x = 10 + Math.random() * 60;
                        item.y = 10 + Math.random() * 60;
                        itens.push(item);
                    } catch (e) { console.warn('Foto antiga não migrada:', e); }
                }
                const textoFinal = [atual.texto, texto].filter(Boolean).join('\n\n');
                await docDia(k).set({ data: k, texto: textoFinal, itens, atualizadoEm: agora() }, { merge: true });
                S.diary = S.diary.filter(x => x !== entrada);
                save();
            }
            if (!S.diary.length) {
                await window.db.collection('usuarios').doc(currentUid).set({
                    diario: firebase.firestore.FieldValue.delete()
                }, { merge: true });
            }
            mostrarStatus('');
        } catch (erro) {
            console.error('Migração do diário não concluída:', erro);
        }
    }

    async function diarioAfter() {
        if (!currentUid) return;
        if (estado.uid !== currentUid) {
            Object.assign(estado, { uid: currentUid, chave: hojeChave(), texto: '', itens: [], dias: {}, selecionado: null });
        }
        ligarEventos();
        try {
            await migrarLegado();
            await carregarPrateleira();
        } catch (erro) {
            console.error('Não consegui carregar o diário:', erro);
            mostrarStatus('Não consegui carregar seu diário. Verifique sua conexão.');
        }
        await abrirDia(estado.chave || hojeChave());
    }

    // Atalhos de teclado e salvamento ao sair da página.
    document.addEventListener('keydown', ev => {
        if (!estado.selecionado) return;
        if (ev.key !== 'Delete' && ev.key !== 'Backspace') return;
        const t = ev.target;
        if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable)) return;
        ev.preventDefault();
        removerItem(estado.selecionado);
    });
    window.addEventListener('beforeunload', () => { if (estado.timerSalvar) persistir(); });

    window.Pages = Object.assign(window.Pages || {}, {
        diarioHTML,
        diarioAfter,
        diarioIr(k) {
            if (!valido(k) || !currentUid) return;
            const direcao = k > estado.chave ? 'depois' : (k < estado.chave ? 'antes' : null);
            abrirDia(k, direcao);
        },
        diarioDia(n) {
            if (!currentUid) return;
            abrirDia(somarDias(estado.chave || hojeChave(), n), n > 0 ? 'depois' : 'antes');
        },
        diarioSalvarAgora() {
            if (!currentUid) return;
            clearTimeout(estado.timerSalvar);
            estado.timerSalvar = null;
            persistir();
        }
    });
})();
