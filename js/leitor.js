/**
 * Leitor de página: um botão redondo no canto da tela.
 *  - Toque no botão (🔊): aparecem três bandeirinhas (Português, Español, English).
 *  - Ao escolher um idioma, a leitura começa e o MESMO botão vira ⏸ (pausar).
 *  - Toque de novo para continuar (▶). O botão ■ encerra a leitura.
 *
 * Idiomas: o texto é lido na língua escolhida quando a página tem tradução (campo TX em main.js).
 * Quando não tem, a página é lida em português e um aviso aparece.
 * Depende das variáveis globais do main.js (cur, TX).
 */
(function () {
    const SVG_BANDEIRAS = {
        'pt-BR': '<svg viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect width="30" height="20" fill="#009c3b"/><polygon points="15,2.2 27.4,10 15,17.8 2.6,10" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/></svg>',
        'es-ES': '<svg viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>',
        'en-US': (() => {
            // Bandeira dos EUA simplificada: 13 listras, cantão azul e estrelas em pontos.
            const faixa = 20 / 13;
            let s = '<svg viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect width="30" height="20" fill="#fff"/>';
            for (let i = 0; i < 13; i += 2) s += `<rect y="${(i * faixa).toFixed(3)}" width="30" height="${faixa.toFixed(3)}" fill="#b22234"/>`;
            s += '<rect width="12.5" height="10.8" fill="#3c3b6e"/>';
            for (let linha = 0; linha < 5; linha++) {
                for (let coluna = 0; coluna < 6; coluna++) {
                    const x = 1.3 + coluna * 2 + (linha % 2) * 1;
                    const y = 1.2 + linha * 2;
                    s += `<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`;
                }
            }
            return s + '</svg>';
        })()
    };

    const IDIOMAS = [
        { codigo: 'pt-BR', prefixo: 'pt', nome: 'Português' },
        { codigo: 'es-ES', prefixo: 'es', nome: 'Español' },
        { codigo: 'en-US', prefixo: 'en', nome: 'English' }
    ];

    const estado = { modo: 'parado', idioma: null, atual: null, timerDica: null };

    const suportado = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

    function $(id) { return document.getElementById(id); }

    // Monta o componente uma única vez, no corpo da página.
    function montar() {
        if ($('leitor')) { atualizarBotoes(); return; }
        const caixa = document.createElement('div');
        caixa.id = 'leitor';
        caixa.className = 'leitor';
        caixa.innerHTML = `
            <div class="leitor-dica" id="leitorDica" role="status" aria-live="polite" hidden></div>
            <div class="leitor-menu" id="leitorMenu" role="menu" aria-label="Escolha o idioma da leitura" hidden>
                <p class="leitor-menu-titulo">Ouvir esta página em:</p>
                ${IDIOMAS.map(i => `<button type="button" role="menuitem" data-idioma="${i.codigo}" aria-label="Ouvir em ${i.nome}"><span class="bandeira">${SVG_BANDEIRAS[i.codigo]}</span><span>${i.nome}</span></button>`).join('')}
            </div>
            <div class="leitor-botoes">
                <button type="button" class="leitor-parar" id="leitorParar" aria-label="Encerrar a leitura" title="Encerrar a leitura" hidden>■</button>
                <button type="button" class="leitor-principal" id="leitorBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Ouvir esta página" title="Ouvir esta página">🔊</button>
            </div>`;
        document.body.appendChild(caixa);

        $('leitorBtn').addEventListener('click', aoClicarPrincipal);
        $('leitorParar').addEventListener('click', () => parar(true));
        caixa.querySelectorAll('[data-idioma]').forEach(b => {
            b.addEventListener('click', () => {
                const idioma = IDIOMAS.find(i => i.codigo === b.dataset.idioma);
                if (idioma) iniciar(idioma);
            });
        });
        document.addEventListener('click', ev => {
            if (!caixa.contains(ev.target)) fecharMenu();
        });
        document.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') fecharMenu();
        });
        if ('speechSynthesis' in window) speechSynthesis.getVoices();
        atualizarBotoes();
    }

    function abrirMenu() {
        const menu = $('leitorMenu');
        if (!menu) return;
        menu.hidden = false;
        $('leitorBtn').setAttribute('aria-expanded', 'true');
        const primeiro = menu.querySelector('button');
        if (primeiro) primeiro.focus();
    }

    function fecharMenu() {
        const menu = $('leitorMenu');
        if (!menu || menu.hidden) return;
        menu.hidden = true;
        const botao = $('leitorBtn');
        if (botao) botao.setAttribute('aria-expanded', 'false');
    }

    // O mesmo botão faz tudo: abrir os idiomas, pausar e continuar.
    function aoClicarPrincipal() {
        if (!suportado()) {
            dica('Seu navegador não tem leitura em voz alta.');
            return;
        }
        if (estado.modo === 'parado') {
            const menu = $('leitorMenu');
            if (menu && menu.hidden) abrirMenu(); else fecharMenu();
            return;
        }
        if (estado.modo === 'lendo') {
            speechSynthesis.pause();
            estado.modo = 'pausado';
        } else if (estado.modo === 'pausado') {
            speechSynthesis.resume();
            estado.modo = 'lendo';
        }
        atualizarBotoes();
    }

    // Texto da página na língua escolhida. Sem tradução, usa o português e avisa.
    function textoParaIdioma(idioma) {
        const conteudo = document.querySelector('#app #txt') || document.querySelector('#app');
        const textoPt = ((conteudo && conteudo.innerText) || '').trim();
        if (idioma.prefixo === 'pt') return { texto: textoPt, codigo: 'pt-BR', aviso: '' };
        const traducao = typeof TX !== 'undefined' && TX[cur] && TX[cur][idioma.prefixo];
        if (traducao) return { texto: traducao, codigo: idioma.codigo, aviso: '' };
        return { texto: textoPt, codigo: 'pt-BR', aviso: `Esta página ainda não tem versão em ${idioma.nome}. Lendo em português.` };
    }

    function escolherVoz(codigo) {
        const vozes = speechSynthesis.getVoices();
        const prefixo = codigo.slice(0, 2).toLowerCase();
        return vozes.find(v => v.lang.toLowerCase() === codigo.toLowerCase())
            || vozes.find(v => v.lang.toLowerCase().startsWith(prefixo))
            || null;
    }

    function iniciar(idioma) {
        if (!suportado()) { dica('Seu navegador não tem leitura em voz alta.'); return; }
        const { texto, codigo, aviso } = textoParaIdioma(idioma);
        if (!texto) { dica('Não há texto nesta página para ler.'); fecharMenu(); return; }

        speechSynthesis.cancel();
        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = codigo;
        const voz = escolherVoz(codigo);
        if (voz) fala.voice = voz;
        fala.onend = () => { if (estado.atual === fala) finalizar('Leitura concluída.'); };
        fala.onerror = ev => {
            if (estado.atual !== fala || ev.error === 'interrupted' || ev.error === 'canceled') return;
            finalizar('Não foi possível ler agora. Tente outro idioma.');
        };

        estado.atual = fala;
        estado.idioma = idioma;
        estado.modo = 'lendo';
        fecharMenu();
        speechSynthesis.speak(fala);
        atualizarBotoes();

        if (!voz && idioma.prefixo !== 'pt') {
            dica(`Seu dispositivo não tem voz em ${idioma.nome} instalada. A leitura pode sair com outra voz.`);
        } else if (aviso) {
            dica(aviso);
        }
    }

    // Encerra a leitura. Pode ser chamado pelo botão ■ ou ao trocar de página.
    function parar(porUsuario) {
        if (suportado()) speechSynthesis.cancel();
        estado.atual = null;
        estado.modo = 'parado';
        atualizarBotoes();
        if (porUsuario) dica('Leitura encerrada.');
    }

    function finalizar(mensagem) {
        estado.atual = null;
        estado.modo = 'parado';
        atualizarBotoes();
        dica(mensagem);
    }

    function dica(texto) {
        const el = $('leitorDica');
        if (!el) return;
        el.textContent = texto;
        el.hidden = false;
        clearTimeout(estado.timerDica);
        estado.timerDica = setTimeout(() => { el.hidden = true; }, 4500);
    }

    function atualizarBotoes() {
        const botao = $('leitorBtn');
        const parada = $('leitorParar');
        if (!botao || !parada) return;
        const rotulos = {
            parado: ['🔊', 'Ouvir esta página', 'Ouvir esta página'],
            lendo: ['⏸', 'Pausar leitura', 'Pausar leitura'],
            pausado: ['▶', 'Continuar leitura', 'Continuar leitura']
        };
        const [icone, rotulo, titulo] = rotulos[estado.modo];
        botao.textContent = icone;
        botao.setAttribute('aria-label', rotulo);
        botao.title = titulo;
        botao.classList.toggle('tocando', estado.modo !== 'parado');
        parada.hidden = estado.modo === 'parado';
    }

    // Chamado a cada troca de página: a leitura anterior não continua em outra tela.
    function atualizar() {
        if (estado.modo !== 'parado') parar(false);
        montar();
        fecharMenu();
    }

    window.Leitor = { montar: atualizar, parar: () => parar(false) };
})();
