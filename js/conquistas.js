/**
 * Visual de conquistas: a trilha de certificados (quizzes) e a trilha das aulas do Guia.
 * Itens conquistados ganham um selo verde ✓ e ficam totalmente visíveis.
 * Os que ainda faltam aparecem meio transparentes, para mostrar o caminho que falta.
 * Depende das variáveis globais do main.js (S, QUIZZES, go).
 */
(function () {
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // Uma estação da trilha: medalha com a imagem, selo verde quando conquistada e legenda.
    function estacao({ feito, img, alt, titulo, sub, acao }) {
        const medalha = `<span class="conq-medalha"><img src="${esc(img)}" alt="${esc(alt)}" loading="lazy"></span>`;
        const selo = feito ? '<span class="conq-selo" aria-hidden="true">✓</span>' : '';
        const texto = `<span class="conq-texto"><strong>${esc(titulo)}</strong><small>${esc(sub)}</small></span>`;
        const classe = `conq-estacao ${feito ? 'feito' : 'pendente'}`;
        if (feito && acao) {
            return `<li class="${classe}"><button type="button" class="conq-botao" onclick="${acao}">${medalha}${selo}${texto}</button></li>`;
        }
        return `<li class="${classe}"><div class="conq-botao">${medalha}${selo}${texto}</div></li>`;
    }

    function cabeca(rotulo, titulo, contagem) {
        return `<div class="conq-cabeca"><div><span class="eyebrow">${esc(rotulo)}</span><h2>${esc(titulo)}</h2></div><strong class="conq-contagem">${contagem}</strong></div>`;
    }

    // Trilha dos certificados. Aparece na página do Quiz.
    function certificados() {
        const certificadosGanhos = S.certificates || {};
        const ganhos = QUIZZES.filter(q => certificadosGanhos[q.id]).length;
        const itens = QUIZZES.map(q => {
            const feito = !!certificadosGanhos[q.id];
            return estacao({
                feito,
                img: q.capa,
                alt: q.capaAlt,
                titulo: q.cert,
                sub: feito ? 'Certificado conquistado' : `Vença o quiz "${q.title}"`,
                acao: feito ? `go('Certificado','${q.id}')` : ''
            });
        }).join('');
        return `<section class="c conquistas" aria-labelledby="conqCertificados">
            ${cabeca('SUA COLEÇÃO', 'Certificados conquistados', `${ganhos} de ${QUIZZES.length}`).replace('<h2>', '<h2 id="conqCertificados">')}
            <ol class="conq-trilha">${itens}</ol>
        </section>`;
    }

    // Trilha das aulas do Guia. Recebe a lista de aulas e os índices concluídos.
    function aulas(lista, concluidas) {
        const feitas = concluidas || [];
        const itens = lista.map((a, i) => {
            const feito = feitas.includes(i);
            return estacao({
                feito,
                img: a.capa,
                alt: a.capaAlt,
                titulo: `Aula ${i + 1}`,
                sub: feito ? a.titulo : `Ainda não concluída: ${a.titulo}`,
                acao: feito ? `go('Guia',${i})` : ''
            });
        }).join('');
        return `<section class="c conquistas conquistas-aulas" aria-labelledby="conqAulas">
            ${cabeca('SUA JORNADA', 'Trilha das aulas', `${feitas.length} de ${lista.length}`).replace('<h2>', '<h2 id="conqAulas">')}
            <ol class="conq-trilha">${itens}</ol>
        </section>`;
    }

    // Faixa com a imagem da trilha no topo de cada pergunta do quiz.
    function capaQuiz(qz) {
        return `<div class="quiz-capa"><img src="${esc(qz.capa)}" alt="${esc(qz.capaAlt)}"><span>${qz.icon} ${esc(qz.title)}</span></div>`;
    }

    window.Conquistas = { certificados, aulas, capaQuiz };
})();
