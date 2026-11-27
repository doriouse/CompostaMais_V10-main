/**
 * Carrossel da página inicial (estilo "full-width" do Mobirise/Bootstrap):
 * imagem em largura total, camada de cor, legenda com título, texto e botão,
 * setas, indicadores, autoplay, pausa ao passar o mouse e gesto de deslizar no celular.
 *
 * Os slides seguem a ordem real do processo de compostagem e vêm das aulas
 * do Guia (js/aulas.js): capa, `etapa`, `titulo` e `resumo`.
 * Para mudar a ordem ou o foco da imagem, edite `FOCO` e a ordem das aulas em aulas.js.
 */
(function () {
    const INTERVALO = 6500;
    // Ponto de foco da imagem em cada slide (object-position), na ordem das aulas.
    const FOCO = ['58% 40%', '50% 50%', '50% 50%', '45% 50%', '50% 45%'];

    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const aulas = () => (window.Pages && window.Pages.aulas) || [];
    const noCarrossel = () => document.getElementById('carrossel');
    const reduzMovimento = () =>
        document.documentElement.classList.contains('sem-animacoes') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function html() {
        const lista = aulas();
        if (!lista.length) return '';
        const total = lista.length;

        const slides = lista.map((a, i) => `
            <article class="car-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${total}"${i ? ' inert' : ''}>
                <img src="${esc(a.capa)}" alt="${esc(a.capaAlt)}" style="object-position:${FOCO[i] || '50% 50%'}"
                     ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" draggable="false">
                <div class="car-camada"></div>
                <div class="car-legenda">
                    <span class="eyebrow">ETAPA ${i + 1} DE ${total} · ${esc(a.etapa || '')}</span>
                    <h3>${esc(a.titulo)}</h3>
                    <p>${esc(a.resumo)}</p>
                    <button type="button" class="car-botao" onclick="go('Guia', ${i})">Abrir a aula <span aria-hidden="true">→</span></button>
                </div>
            </article>`).join('');

        const pontos = lista.map((a, i) =>
            `<button type="button" class="car-ponto${i === 0 ? ' ativo' : ''}"${i === 0 ? ' aria-current="true"' : ''} aria-label="Ir para a etapa ${i + 1}: ${esc(a.etapa || a.titulo)}" onclick="Carrossel.ir(${i})"></button>`).join('');

        const etapas = lista.map((a, i) => `
            <li><button type="button" class="car-etapa${i === 0 ? ' ativo' : ''}"${i === 0 ? ' aria-current="step"' : ''} onclick="Carrossel.ir(${i})" aria-label="Etapa ${i + 1}: ${esc(a.etapa || a.titulo)}">
                <span class="car-etapa-num" aria-hidden="true">${i + 1}</span>
                <span class="car-etapa-nome">${esc(a.etapa || a.titulo)}</span>
            </button></li>`).join('');

        return `
            <section class="carrossel" id="carrossel" data-i="0" role="region" aria-roledescription="carrossel"
                     aria-label="Do resíduo ao adubo, em ${total} etapas" tabindex="0">
                <div class="car-janela">
                    <div class="car-trilho" aria-live="off">${slides}</div>
                    <button type="button" class="car-seta car-ant" aria-label="Etapa anterior" onclick="Carrossel.ant()"><span aria-hidden="true">‹</span></button>
                    <button type="button" class="car-seta car-prox" aria-label="Próxima etapa" onclick="Carrossel.prox()"><span aria-hidden="true">›</span></button>
                    <div class="car-pontos">${pontos}</div>
                    <button type="button" class="car-pausa" aria-label="Pausar rotação automática" onclick="Carrossel.alternar()"><span aria-hidden="true">❚❚</span></button>
                </div>
                <ol class="car-etapas" aria-label="Etapas da compostagem">${etapas}</ol>
            </section>`;
    }

    function ir(n) {
        const el = noCarrossel();
        if (!el) return;
        const slides = el.querySelectorAll('.car-slide');
        const total = slides.length;
        const i = ((n % total) + total) % total;
        el.dataset.i = i;
        el.querySelector('.car-trilho').style.transform = `translateX(${-100 * i}%)`;
        slides.forEach((s, k) => { if (k === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
        el.querySelectorAll('.car-ponto').forEach((b, k) => {
            b.classList.toggle('ativo', k === i);
            if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        el.querySelectorAll('.car-etapa').forEach((b, k) => {
            b.classList.toggle('ativo', k === i);
            if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
    }

    const atual = () => { const el = noCarrossel(); return el ? Number(el.dataset.i) || 0 : 0; };
    const prox = () => ir(atual() + 1);
    const ant = () => ir(atual() - 1);

    function alternar() {
        const el = noCarrossel();
        if (!el) return;
        const pausado = el.dataset.pausado === '1';
        el.dataset.pausado = pausado ? '0' : '1';
        const b = el.querySelector('.car-pausa');
        b.setAttribute('aria-label', pausado ? 'Pausar rotação automática' : 'Retomar rotação automática');
        b.firstElementChild.textContent = pausado ? '❚❚' : '▶';
        el.querySelector('.car-trilho').setAttribute('aria-live', pausado ? 'off' : 'polite');
    }

    // Um único relógio para a página inteira: só avança se o carrossel estiver na tela e livre.
    setInterval(() => {
        const el = noCarrossel();
        if (!el || document.hidden || reduzMovimento()) return;
        if (el.dataset.pausado === '1' || el.matches(':hover') || el.matches(':focus-within')) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        prox();
    }, INTERVALO);

    // Teclado: setas esquerda/direita com o carrossel em foco.
    document.addEventListener('keydown', e => {
        const el = noCarrossel();
        if (!el || !el.contains(document.activeElement)) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); prox(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); ant(); }
    });

    // Deslizar com o dedo (ou arrastar com o mouse).
    let inicio = null;
    document.addEventListener('pointerdown', e => {
        const j = e.target.closest && e.target.closest('.car-janela');
        if (!j || e.target.closest('button')) { inicio = null; return; }
        inicio = { x: e.clientX, y: e.clientY };
    });
    document.addEventListener('pointerup', e => {
        if (!inicio) return;
        const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
        inicio = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? prox : ant)();
    });
    document.addEventListener('pointercancel', () => { inicio = null; });

    window.Carrossel = { html, ir, prox, ant, alternar };
})();
