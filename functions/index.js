/**
 * Backend do CompostaBot (Cloud Function do Firebase).
 *
 * O site envia a pergunta para esta função; ela chama o Gemini usando a chave guardada
 * como segredo no Firebase. Assim a chave NUNCA aparece no navegador de quem visita o site.
 *
 * Publicação: veja functions/README.md.
 */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// Nome do modelo. Pode ser trocado sem mexer no código: defina GEMINI_MODEL no ambiente da função.
// Confirme o nome do modelo disponível para a sua chave no Google AI Studio.
const MODELO = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

// Sites que podem usar a função (o navegador só envia a origem em chamadas cross-site).
const ORIGENS_PERMITIDAS = [
    'https://compostaja-d7568.firebaseapp.com',
    'https://compostaja-d7568.web.app',
    'http://localhost:5500',
    'http://127.0.0.1:5500'
];

const PROMPT_SISTEMA = `Você é o CompostaBot, assistente educativo do Compostajá, especializado em compostagem doméstica, resíduos orgânicos, reciclagem orgânica e sustentabilidade. Responda em português brasileiro, de forma amigável, simples e prática. Dê passos seguros e adequados para iniciantes. Não invente certezas; explique quando o manejo depende do tipo de composteira. Evite recomendar o uso direto de chorume desconhecido em plantas. Mantenha o foco em compostagem e educação ambiental.`;

const LIMITE_PERGUNTA = 500;   // mesmo limite do campo de texto no site
const LIMITE_HISTORICO = 12;   // mensagens anteriores enviadas à IA

exports.chat = onRequest(
    { secrets: [GEMINI_API_KEY], region: 'us-central1', maxInstances: 10, timeoutSeconds: 60 },
    async (req, res) => {
        const origem = req.get('origin') || '';
        if (origem && ORIGENS_PERMITIDAS.includes(origem)) {
            res.set('Access-Control-Allow-Origin', origem);
            res.set('Vary', 'Origin');
        }
        res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') return res.status(204).send('');
        if (req.method !== 'POST') return res.status(405).json({ erro: 'Use o método POST.' });
        if (origem && !ORIGENS_PERMITIDAS.includes(origem)) {
            return res.status(403).json({ erro: 'Este site não pode usar o CompostaBot.' });
        }

        const pergunta = String(req.body?.pergunta || '').trim().slice(0, LIMITE_PERGUNTA);
        if (!pergunta) return res.status(400).json({ erro: 'Escreva uma pergunta.' });

        // Monta o histórico no formato da API. A conversa precisa começar com a pessoa.
        const anteriores = Array.isArray(req.body?.historico) ? req.body.historico.slice(-LIMITE_HISTORICO) : [];
        const conteudos = anteriores
            .filter(m => (m?.role === 'user' || m?.role === 'model') && Array.isArray(m.parts))
            .map(m => ({
                role: m.role,
                parts: m.parts.map(p => ({ text: String(p?.text || '').slice(0, 2000) }))
            }));
        while (conteudos.length && conteudos[0].role !== 'user') conteudos.shift();
        conteudos.push({ role: 'user', parts: [{ text: pergunta }] });

        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`;
            const resposta = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': GEMINI_API_KEY.value()
                },
                body: JSON.stringify({
                    systemInstruction: { parts: [{ text: PROMPT_SISTEMA }] },
                    contents: conteudos,
                    generationConfig: { maxOutputTokens: 700 }
                })
            });
            const dados = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                console.error('Gemini respondeu com erro', resposta.status, dados?.error?.message || '');
                const mensagem = resposta.status === 429
                    ? 'O limite de uso da IA foi atingido. Tente de novo em instantes.'
                    : (resposta.status === 400 || resposta.status === 403)
                        ? 'A chave da IA parece inválida ou sem permissão. Avise o responsável pelo site.'
                        : 'Não consegui acessar a IA agora. Tente de novo.';
                return res.status(502).json({ erro: mensagem });
            }

            const texto = (dados?.candidates?.[0]?.content?.parts || [])
                .map(p => p.text || '')
                .join('')
                .trim();
            if (!texto) return res.status(502).json({ erro: 'A IA não retornou resposta. Tente reformular a pergunta.' });

            return res.json({ resposta: texto });
        } catch (erro) {
            console.error('Falha ao chamar o Gemini', erro);
            return res.status(500).json({ erro: 'Erro interno ao consultar a IA.' });
        }
    }
);
