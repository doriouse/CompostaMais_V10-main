/**
 * CompostaBot - assistente de compostagem do Compostajá.
 * Chama a Interactions API do Gemini diretamente pelo navegador.
 */
(function () {
    const GEMINI_API_KEY = 'AQ.Ab8RN6ITvB6jxwcnoiK-pf0syVGjbrew_wI6zOofPgASQwqBgQ';
    const GEMINI_MODEL = 'gemini-3.1-flash-lite'; // se continuar lotado, troque pelo nome de outro flash listado no AI Studio
    const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
    const TENTATIVAS = 5;

    const SYSTEM_PROMPT = `Você é o CompostaBot, assistente educativo do Compostajá, especializado em compostagem doméstica, resíduos orgânicos, reciclagem orgânica e sustentabilidade. Responda em português brasileiro, de forma amigável, simples e prática. Dê passos seguros e adequados para iniciantes. Não invente certezas; explique quando o manejo depende do tipo de composteira. Evite recomendar o uso direto de chorume desconhecido em plantas. Mantenha o foco em compostagem e educação ambiental. Use no máximo 150 palavras, a menos que a pessoa peça mais detalhes.`;

    const BOAS_VINDAS = 'Olá! 🌱 Eu sou o CompostaBot. Posso ajudar com materiais compostáveis, umidade, cheiro, aeração, minhocário e problemas comuns. O que você gostaria de saber?';

    const SUGESTOES = [
        { rotulo: '🍌 O que posso colocar?', pergunta: 'O que posso colocar na composteira?' },
        { rotulo: '👃 Mau cheiro', pergunta: 'Minha composteira está com mau cheiro. O que faço?' },
        { rotulo: '💧 Umidade', pergunta: 'Como sei se a composteira está muito molhada?' },
        { rotulo: '🍂 Material seco', pergunta: 'O que é material seco?' },
        { rotulo: '🪱 Minhocário', pergunta: 'Como funciona um minhocário em casa?' }
    ];

    // Base local usada quando a IA não responde.
    const BASE_LOCAL = [
        [/cheiro|fedor|fedendo/, 'Mau cheiro costuma indicar excesso de umidade ou pouca aeração.\n1. Causa possível: restos expostos ou muitos materiais úmidos.\n2. O que fazer: misture folhas secas, papelão sem tinta brilhante ou serragem limpa e revolva com cuidado.\n3. Para evitar: cubra os restos frescos com material seco.'],
        [/molhad|encharc|úmid|umid|água acumulada/, 'A composteira deve lembrar uma esponja torcida: úmida, mas sem água escorrendo. Se estiver encharcada, acrescente folhas secas ou papelão picado e misture para melhorar a aeração.'],
        [/seca|muito seco/, 'Se a mistura estiver muito seca, a decomposição pode ficar lenta. Acrescente pequenas quantidades de restos de frutas e verduras ou borrife um pouco de água. Misture e confira novamente, evitando encharcar.'],
        [/quanto tempo|demora|pronto|termina/, 'O tempo varia conforme os materiais, o tamanho dos pedaços, a umidade, a aeração e a temperatura. Pode levar alguns meses. O composto pronto costuma ter aspecto escuro, cheiro de terra e poucos restos reconhecíveis.'],
        [/material seco|seco|carbono|folhas secas/, 'Materiais secos incluem folhas secas, papelão sem revestimento brilhante, papel sem plastificação e serragem de madeira não tratada. Eles ajudam a equilibrar os restos úmidos. Evite madeira pintada ou tratada.'],
        [/não pode|nao pode|evit|carne|óleo|oleo|leite|queijo|fezes|cítric|citric/, 'Em uma composteira doméstica comum, evite carnes, peixes, laticínios, óleos, alimentos muito gordurosos e fezes de animais. Podem causar odores ou trazer riscos. Siga as orientações do tipo de composteira que você usa.'],
        [/mosca|formiga|inseto|praga/, 'Insetos podem aparecer quando os restos ficam expostos ou a mistura está desequilibrada. Enterre os resíduos no material e cubra com uma camada de folhas secas ou papelão picado. Verifique também a umidade.'],
        [/fruta|casca|café|cafe|verdura|colocar|posso|alimento/, 'Em geral, cascas de frutas e legumes, restos de verduras, borra de café e cascas de ovos trituradas podem ser compostados. Pique os pedaços e cubra com material seco. Evite colocar grandes quantidades de uma vez.'],
        [/chorume|líquido escuro|liquido escuro/, 'Se houver líquido acumulado, a composteira pode estar úmida demais. Corrija a umidade e melhore a drenagem conforme o modelo. Não use o líquido diretamente nas plantas sem saber sua origem e concentração.'],
        [/minhoca|minhocário|minhocario|vermicomp/, 'No minhocário, mantenha a mistura úmida como uma esponja torcida, com sombra e boa ventilação. Introduza alimentos em pequenas porções e cubra-os com material seco. Evite calor excessivo, sal, óleo e alimentos muito temperados.'],
        [/temperatura|quente|calor/, 'A pilha pode aquecer durante a decomposição ativa, mas isso depende do volume, umidade, aeração e materiais. Se estiver muito quente ou seca, reduza a quantidade adicionada, confira a umidade e misture com cuidado.'],
        [/começar|comecar|primeira composteira|iniciar/, 'Comece com um recipiente ventilado e com drenagem. Faça uma base de material seco, adicione restos de frutas e verduras em pequenas porções e cubra cada adição com folhas secas ou papelão picado. Mantenha a mistura úmida como uma esponja torcida.'],
        [/apartamento|varanda|pequeno espaço|pequeno espaco/, 'Em espaços pequenos, um minhocário doméstico bem cuidado ou uma composteira compacta pode funcionar. Use pequenas quantidades, cubra bem os restos, controle a umidade e mantenha boa ventilação.']
    ];

    const RESPOSTA_PADRAO = 'Posso orientar sobre materiais secos e úmidos, cheiro, moscas, minhocário, aeração e decomposição. Conte um pouco mais sobre o que está acontecendo na sua composteira. 🌱';

    const estado = {
        mensagens: [],   // {papel: 'user' | 'bot', texto}
        historico: [],   // {role, parts} para contexto da conversa
        ocupado: false
    };

    const chaveConfigurada = () => GEMINI_API_KEY && GEMINI_API_KEY !== 'COLE_SUA_CHAVE_AQUI';
    const esperar = ms => new Promise(r => setTimeout(r, ms));

    function escHtml(v) {
        return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // Texto simples para HTML seguro: negrito com **, quebras de linha e listas com "- ".
    function formatar(texto) {
        return escHtml(texto)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .split('\n')
            .map(l => l.replace(/^\s*[-*]\s+/, '• '))
            .join('<br>');
    }

    function respostaLocal(texto) {
        const t = texto.toLowerCase();
        const achou = BASE_LOCAL.find(([re]) => re.test(t));
        return achou ? achou[1] : RESPOSTA_PADRAO;
    }

    function bolha(papel, texto) {
        if (papel === 'user') {
            return `<div class="msg user"><div class="msg-texto">${escHtml(texto)}</div></div>`;
        }
        return `<div class="msg bot"><span class="msg-avatar" aria-hidden="true">🌱</span><div class="msg-texto">${formatar(texto)}</div></div>`;
    }

    function caixa() { return document.getElementById('msgs'); }

    function rolar() {
        const c = caixa();
        if (c) c.scrollTop = c.scrollHeight;
    }

    function status(texto) {
        const s = document.getElementById('botStatus');
        if (s) s.textContent = texto;
    }

    function desenhar() {
        const c = caixa();
        if (!c) return;
        const lista = estado.mensagens.length ? estado.mensagens : [{ papel: 'bot', texto: BOAS_VINDAS }];
        c.innerHTML = lista.map(m => bolha(m.papel, m.texto)).join('');
        rolar();
    }

    function adicionar(papel, texto) {
        estado.mensagens.push({ papel, texto });
        const c = caixa();
        if (c) {
            if (estado.mensagens.length === 1) c.innerHTML = '';
            c.insertAdjacentHTML('beforeend', bolha(papel, texto));
            rolar();
        }
    }

    function digitando(ligado) {
        const c = caixa();
        if (!c) return;
        const antigo = document.getElementById('digitando');
        if (antigo) antigo.remove();
        if (!ligado) return;
        c.insertAdjacentHTML('beforeend', '<div id="digitando" class="msg bot digitando" aria-label="CompostaBot está digitando"><span class="msg-avatar" aria-hidden="true">🌱</span><div class="msg-texto"><span></span><span></span><span></span></div></div>');
        rolar();
    }

    function botoes(habilitado) {
        const b = document.getElementById('chatSend');
        const i = document.getElementById('chatInput');
        if (b) { b.disabled = !habilitado; b.textContent = habilitado ? 'Enviar' : 'Pensando…'; }
        if (i) i.disabled = !habilitado;
    }

    // Tenta de novo em caso de 503 (alta demanda) ou 429, com intervalos crescentes.
    async function chamarGemini(corpo) {
        const url = `${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`;
        let resposta;
        for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
            resposta = await fetch(url, {
                method: 'POST',
                // text/plain evita a verificação prévia (preflight) de CORS.
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(corpo)
            });
            const temporario = resposta.status === 503 || resposta.status === 429;
            if (!temporario || tentativa === TENTATIVAS) break;
            status(`Modelo ocupado. Tentando de novo (${tentativa + 1}/${TENTATIVAS})…`);
            await esperar(3000 * tentativa);
        }
        return resposta;
    }

    async function perguntarIA(texto) {
        const historico = estado.historico.slice(-12).map(m => {
            const papel = m.role === 'user' ? 'Pessoa' : 'CompostaBot';
            return `${papel}: ${m.parts.map(p => p.text).join('\n')}`;
        });
        const entrada = [...historico, `Pessoa: ${texto}`, 'CompostaBot:'].join('\n');

        const resposta = await chamarGemini({
            model: GEMINI_MODEL,
            input: entrada,
            system_instruction: SYSTEM_PROMPT,
            store: false,
            generation_config: { max_output_tokens: 700 }
        });

        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
            const msg = resposta.status === 400 || resposta.status === 403
                ? 'A chave da API parece inválida ou sem permissão.'
                : resposta.status === 429
                    ? 'O limite de uso da IA foi atingido. Aguarde um pouco e tente de novo.'
                    : resposta.status === 503
                        ? 'A IA está com muita demanda agora. Tente de novo em alguns minutos.'
                        : `Não consegui acessar a IA (erro ${resposta.status}).`;
            throw new Error(dados?.error?.message || msg);
        }

        const partes = (Array.isArray(dados.steps) ? dados.steps : [])
            .filter(p => p.type === 'model_output')
            .flatMap(p => Array.isArray(p.content) ? p.content : [])
            .filter(p => p.type === 'text' && typeof p.text === 'string');
        const respostaTexto = (dados.output_text || partes.map(p => p.text).join('\n')).trim();
        if (!respostaTexto) throw new Error('A IA não retornou resposta. Tente reformular a pergunta.');

        estado.historico.push(
            { role: 'user', parts: [{ text: texto }] },
            { role: 'model', parts: [{ text: respostaTexto }] }
        );
        if (estado.historico.length > 16) estado.historico = estado.historico.slice(-16);
        return respostaTexto;
    }

    async function enviar(texto) {
        texto = String(texto || '').trim();
        if (!texto || estado.ocupado) return;
        estado.ocupado = true;
        adicionar('user', texto);
        botoes(false);
        digitando(true);

        let resposta;
        if (!chaveConfigurada()) {
            resposta = respostaLocal(texto);
            status('Modo de apoio: base local de respostas');
        } else {
            try {
                status('Consultando o CompostaBot…');
                resposta = await perguntarIA(texto);
                status('Resposta gerada pelo CompostaBot');
            } catch (erro) {
                console.error('Erro do CompostaBot:', erro);
                const conexao = /Failed to fetch|NetworkError/i.test(erro.message);
                resposta = (conexao
                    ? 'Não consegui conectar à IA. Verifique sua internet.'
                    : erro.message) + '\n\nEnquanto isso, aqui vai uma resposta de apoio:\n' + respostaLocal(texto);
                status('Modo de apoio: a IA não respondeu agora');
            }
        }

        digitando(false);
        adicionar('bot', resposta);
        estado.ocupado = false;
        botoes(true);
        const i = document.getElementById('chatInput');
        if (i) i.focus();
    }

    function html() {
        const chips = SUGESTOES.map((s, n) =>
            `<button type="button" class="chip" onclick="CompostaBot.preencher(${n})">${s.rotulo}</button>`).join('');
        return `
<section class="chat-page" aria-labelledby="chatTitulo">
    <header class="chat-header">
        <div class="chat-avatar" aria-hidden="true">🌱</div>
        <div class="chat-titulo">
            <h1 id="chatTitulo">CompostaBot</h1>
            <p id="botStatus" class="chat-status" role="status">Pronto para ajudar</p>
        </div>
        <button type="button" class="chat-limpar" onclick="CompostaBot.limpar()">Limpar conversa</button>
    </header>
    <div id="msgs" class="chat-msgs" aria-live="polite" aria-label="Conversa com o CompostaBot"></div>
    <div class="chat-chips" aria-label="Perguntas sugeridas">${chips}</div>
    <form class="chat-form" onsubmit="event.preventDefault();CompostaBot.enviarDoCampo()">
        <input id="chatInput" type="text" maxlength="500" autocomplete="off" placeholder="Digite sua dúvida sobre compostagem…" aria-label="Sua dúvida">
        <button id="chatSend" class="p chat-enviar" type="submit">Enviar</button>
    </form>
    <p class="chat-aviso">A IA pode errar. Para decisões de saúde ou segurança, consulte um especialista.</p>
</section>`;
    }

    const CompostaBot = {
        html,
        render() {
            desenhar();
            botoes(!estado.ocupado);
            status(chaveConfigurada() ? 'Pronto para ajudar' : 'Modo de apoio: base local');
        },
        preencher(n) {
            const campo = document.getElementById('chatInput');
            if (!campo) return;
            campo.value = SUGESTOES[n].pergunta;
            campo.focus();
            campo.setSelectionRange(campo.value.length, campo.value.length);
        },
        enviarDoCampo() {
            const campo = document.getElementById('chatInput');
            if (!campo) return;
            const texto = campo.value.trim();
            if (!texto) return;
            campo.value = '';
            enviar(texto);
        },
        limpar() {
            if (estado.ocupado) return;
            estado.mensagens = [];
            estado.historico = [];
            desenhar();
        }
    };

    window.CompostaBot = CompostaBot;
})();