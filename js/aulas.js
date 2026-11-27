/**
 * Aulas do Guia de compostagem: conteúdo, imagens de apoio e vídeos do YouTube.
 *
 * Para trocar um vídeo: substitua o `id` pelo trecho após "v=" do link do YouTube.
 * Imagens: ficam em assets/guia/aula-N/ (capa.jpg e apoio-N.jpg).
 * Para adicionar uma imagem de apoio: inclua { src: 'assets/guia/aula-N/apoio-X.jpg', legenda: 'texto', credito: 'Fonte' }
 * em `imagens`. Use somente imagens suas ou com licença livre.
 * `etapa` é o rótulo curto usado no carrossel da página inicial (na ordem real do processo).
 */
(function () {
    const GUIA = 'assets/guia/';

    const AULAS = [
        {
            id: 'estrutura',
            titulo: 'Montar a estrutura',
            etapa: 'Montar',
            resumo: 'Como preparar uma composteira simples com garrafas PET, do corte à instalação.',
            tempo: '8 min de leitura',
            capa: GUIA + 'aula-1/capa.jpg',
            capaAlt: 'Pessoa segurando uma composteira feita com garrafa PET, ao lado de potes com restos secos e orgânicos',
            intro: 'Uma composteira caseira não exige nada sofisticado. Com duas garrafas PET do mesmo tamanho, você monta um sistema que separa o líquido (chorume) do composto sólido e ocupa pouco espaço.',
            secoes: [
                {
                    titulo: 'Materiais',
                    paragrafos: ['Antes de começar, reúna o que é preciso. Escolher garrafas de mesmo tamanho facilita o encaixe.'],
                    itens: [
                        'Duas garrafas PET limpas, sem rótulo e do mesmo tamanho (2 litros ou mais)',
                        'Tesoura ou estilete para os cortes',
                        'Prego aquecido para fazer os furos',
                        'Fita adesiva resistente, se precisar reforçar a união'
                    ]
                },
                {
                    titulo: 'Onde instalar',
                    paragrafos: [
                        'A composteira deve ficar em um lugar ventilado e com sombra. Sol forte resseca a mistura; chuva forte a encharca.',
                        'Coloque a estrutura sobre um prato ou bandeja para aparar o líquido que escorrer.'
                    ],
                    dica: 'Quanto mais fácil for abrir e revolver a composteira, mais você vai usá-la. Deixe-a onde você passa com frequência.'
                }
            ],
            passos: [
                'Lave as garrafas com água e sabão neutro. Retire os rótulos e deixe secar.',
                'Corte cada garrafa ao meio, na mesma altura, para ter duas metades de cada.',
                'Com o prego aquecido, faça furos pequenos no fundo da parte que vai receber os resíduos. Eles deixam o líquido escorrer.',
                'Encaixe uma metade na outra: a de cima recebe os restos, e a de baixo coleta o chorume.',
                'Se o encaixe ficar frouxo, prenda com fita adesiva por fora.'
            ],
            erros: [
                'Não fazer furos: o excesso de água fica parado e começa a cheirar mal.',
                'Usar garrafas de tamanhos diferentes: o encaixe fica instável.',
                'Deixar a composteira ao sol forte: a mistura resseca e atrai insetos.'
            ],
            imagens: [
                { src: GUIA + 'aula-1/apoio-1.jpg', legenda: 'Corte da composteira de garrafa PET: meia de seda, terra, cascas trituradas, areia e tampa furada.' },
                { src: GUIA + 'aula-1/apoio-2.jpg', legenda: 'Composteira de 5 camadas: folhas secas, resíduos orgânicos, folhas frescas, gravetos e coletor de biofertilizante.' }
            ],
            videos: [
                { id: 'lrVCrCj_TUk', titulo: 'Tutorial: composteira com garrafa PET' },
                { id: 'Di-nAFY9nmY', titulo: 'Mini composteira em garrafa PET' }
            ]
        },
        {
            id: 'o-que-colocar',
            titulo: 'O que colocar na composteira',
            etapa: 'Separar',
            resumo: 'Materiais secos e úmidos, o que pode entrar e o que deve ficar de fora.',
            tempo: '9 min de leitura',
            capa: GUIA + 'aula-2/capa.jpg',
            capaAlt: 'Ilustração de uma composteira de madeira com cascas de frutas, um pássaro, flores e minhocas',
            intro: 'A composteira funciona como uma receita com dois ingredientes principais: material úmido, rico em nitrogênio, e material seco, rico em carbono. Os micro-organismos precisam dos dois para trabalhar sem mau cheiro.',
            secoes: [
                {
                    titulo: 'Materiais secos (carbono)',
                    paragrafos: ['Eles absorvem o excesso de umidade e equilibram a mistura. Quanto mais picados, mais rápido se decompõem.'],
                    itens: [
                        'Folhas secas e galhos finos picados',
                        'Serragem de madeira não tratada',
                        'Papelão e papel sem tinta brilhante, rasgados em pedaços',
                        'Palha e cascas secas'
                    ]
                },
                {
                    titulo: 'Materiais úmidos (nitrogênio)',
                    paragrafos: ['São a parte que alimenta os micro-organismos. Pique os restos antes de colocar.'],
                    itens: [
                        'Cascas de frutas e legumes',
                        'Restos de verduras e folhas',
                        'Borra de café e filtros de papel',
                        'Cascas de ovos trituradas, em pequena quantidade'
                    ]
                },
                {
                    titulo: 'Proporção',
                    paragrafos: [
                        'Como ponto de partida, muitas composteiras caseiras usam cerca de duas partes de material seco para uma parte de material úmido, em volume.',
                        'Se a mistura cheirar mal, aumente a proporção de material seco. Se estiver seca e parada, adicione mais restos úmidos.'
                    ]
                },
                {
                    titulo: 'O que não colocar',
                    paragrafos: ['Alguns materiais atraem pragas, cheiram mal ou podem transmitir doenças.'],
                    itens: [
                        'Carnes, peixes, ossos e laticínios',
                        'Óleos, gorduras e alimentos muito temperados',
                        'Fezes de cães e gatos',
                        'Plantas doentes ou tratadas com agrotóxico',
                        'Excesso de cítricos, que deixa a mistura ácida e lenta'
                    ]
                }
            ],
            erros: [
                'Colocar uma grande quantidade de restos úmidos de uma vez.',
                'Esquecer de cobrir os restos frescos com material seco.'
            ],
            dica: 'Mantenha um pote de material seco ao lado da composteira. Assim, cobrir cada adição fica fácil.',
            imagens: [
                { src: GUIA + 'aula-2/apoio-1.jpg', legenda: 'Pode usar à vontade, com moderação e não pode usar.', credito: 'Morada da Floresta' },
                { src: GUIA + 'aula-2/apoio-2.jpg', legenda: 'Resumo visual dos resíduos que entram e dos que ficam de fora.', credito: 'Morada da Floresta' }
            ],
            videos: [
                { id: '_IyLfSTA5rs', titulo: 'O que colocar na composteira' },
                { id: '3uilBae1XAo', titulo: 'Materiais para compostagem' }
            ]
        },
        {
            id: 'cuidados',
            titulo: 'Cuidados e manutenção',
            etapa: 'Cuidar',
            resumo: 'Camadas, umidade, ar e local: o que mantém a composteira saudável.',
            tempo: '8 min de leitura',
            capa: GUIA + 'aula-3/capa.jpg',
            capaAlt: 'Ilustração de duas pessoas cuidando de uma composteira de madeira e revolvendo o composto',
            intro: 'Quase todos os problemas com composteira, como cheiro, moscas e lentidão, vêm de desequilíbrio. Três cuidados resolvem a maior parte: cobrir, controlar a umidade e garantir ar.',
            secoes: [
                {
                    titulo: 'Cubra sempre',
                    paragrafos: ['Depois de adicionar restos úmidos, cubra com uma camada de material seco. Essa barreira reduz odores e impede que insetos cheguem aos restos.']
                },
                {
                    titulo: 'Controle a umidade',
                    paragrafos: [
                        'O ideal é uma mistura úmida como uma esponja torcida: ao apertar, deve sair no máximo uma gota.',
                        'Se estiver encharcada, adicione material seco e misture. Se estiver seca demais, acrescente restos úmidos em pequenas porções e regue levemente.'
                    ]
                },
                {
                    titulo: 'Revolva e ventile',
                    paragrafos: ['Revolver a mistura com uma pá ou bastão a cada uma ou duas semanas faz o ar circular. Sem ar, a decomposição fica lenta e a mistura pode cheirar mal.']
                },
                {
                    titulo: 'Sinais de alerta',
                    itens: [
                        'Cheiro azedo ou de podre: falta de ar ou excesso de umidade. Revolva e adicione material seco.',
                        'Moscas: há restos expostos. Cubra com material seco e revolva.',
                        'Mofo branco: pouco ar. Revolva e deixe a mistura secar um pouco.',
                        'Mistura seca e parada: falta umidade. Regue levemente e misture.'
                    ]
                }
            ],
            erros: [
                'Adicionar restos sem cobrir.',
                'Deixar a composteira encharcada sob chuva forte.',
                'Nunca revolver a mistura.'
            ],
            dica: 'Quando a mistura estiver bem equilibrada, ela tem cheiro de mato ou de terra molhada, não de lixo.',
            imagens: [
                { src: GUIA + 'aula-3/apoio-1.jpg', legenda: 'Cuidados e manutenção: cobrir, controlar a umidade, revolver e ler os sinais de alerta.' }
            ],
            videos: [
                { id: 'Z7tqMrs3COk', titulo: 'Cuidados e manutenção da composteira' }
            ]
        },
        {
            id: 'chorume',
            titulo: 'Chorume: o que é e como diluir',
            etapa: 'Coletar e diluir',
            resumo: 'O líquido da composteira, como diluir corretamente e quando usar.',
            tempo: '7 min de leitura',
            capa: GUIA + 'aula-4/capa.jpg',
            capaAlt: 'Garrafa de água, pote com chorume escuro e borrifador azul sobre uma mesa ao ar livre',
            intro: 'O chorume, ou biofertilizante líquido, é o líquido que escorre da composteira. Ele é rico em nutrientes, mas muito concentrado: puro, pode queimar raízes e folhas.',
            secoes: [
                {
                    titulo: 'Como coletar',
                    paragrafos: ['Esvazie a parte de baixo com frequência, sobretudo quando a composteira estiver úmida. Guarde o líquido em um recipiente escuro e tampado.']
                },
                {
                    titulo: 'Como diluir',
                    itens: [
                        '100 ml de chorume para 1 litro de água, na proporção de 1 para 10',
                        'Use água sem cloro: deixe a água da torneira descansar por 24 horas em um balde aberto',
                        'Misture bem antes de aplicar'
                    ]
                },
                {
                    titulo: 'Como saber se está no ponto',
                    paragrafos: ['Depois de diluído, o líquido deve ter cor parecida com chá claro. Se estiver muito escuro, dilua mais.']
                },
                {
                    titulo: 'Cuidados',
                    itens: [
                        'Use luvas ao manusear o líquido',
                        'Não use chorume com cheiro de podridão',
                        'Se a origem do líquido for incerta, não aplique em plantas doentes'
                    ]
                }
            ],
            erros: [
                'Aplicar puro: queima raízes.',
                'Usar água com cloro.',
                'Guardar o líquido em recipiente aberto ou sem tampa.'
            ],
            imagens: [
                { src: GUIA + 'aula-4/apoio-1.jpg', legenda: 'Chorume: como coletar, como diluir (1 para 10), como saber se está no ponto e erros comuns.' }
            ],
            videos: [
                { id: 'Xrci-mj_Y-c', titulo: 'Chorume: o que é e como diluir' },
                { id: 'TXSwqdVb3yo', titulo: 'Como usar o chorume da composteira' }
            ]
        },
        {
            id: 'plantas',
            titulo: 'Usar o composto nas plantas',
            etapa: 'Plantar',
            resumo: 'Como saber que o composto está pronto e como aplicá-lo na horta e nos vasos.',
            tempo: '8 min de leitura',
            capa: GUIA + 'aula-5/capa.jpg',
            capaAlt: 'Mão regando uma planta de tomate com chorume diluído, com a composteira ao fundo',
            intro: 'O composto maduro é escuro, solto e tem cheiro de terra. Misturado ao solo, ele melhora a estrutura da terra e alimenta as plantas aos poucos.',
            secoes: [
                {
                    titulo: 'Como saber se está pronto',
                    itens: [
                        'Cor escura e aspecto de terra',
                        'Cheiro de terra, sem odor forte',
                        'Poucos restos reconhecíveis',
                        'Não aquece mais ao ser revolvido'
                    ]
                },
                {
                    titulo: 'Como aplicar',
                    paragrafos: [
                        'Espalhe uma camada fina sobre a terra ou misture ao solo na hora de plantar.',
                        'Em vasos, misture uma parte de composto a três de terra como ponto de partida, e repita a reposição ao trocar a terra.'
                    ]
                },
                {
                    titulo: 'Com que frequência',
                    itens: [
                        'Primavera e verão: a cada 15 dias, com o chorume diluído',
                        'Inverno: uma vez por mês',
                        'Regue a terra ao redor da planta, sem molhar o caule'
                    ]
                },
                {
                    titulo: 'Quando evitar',
                    paragrafos: ['Evite aplicar em dias de sol forte, porque pode queimar folhas. Prefira o fim da tarde.']
                }
            ],
            erros: [
                'Usar composto imaturo direto nas raízes.',
                'Exagerar na quantidade, o que pode deixar a terra salgada.',
                'Molhar as folhas com chorume concentrado.'
            ],
            imagens: [
                { src: GUIA + 'aula-5/apoio-1.jpg', legenda: 'Do composto pronto à planta: proporção 1 para 3, frequência de aplicação e cuidados.' }
            ],
            videos: [
                { id: 'lp7OEI5CzOs', titulo: 'Como usar o composto nas plantas' },
                { id: 'tRYlIeEZd30', titulo: 'Aplicação do composto nas plantas' }
            ]
        }
    ];

    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function embed(video) {
        return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(video.id)}" title="${esc(video.titulo)}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    }

    function indice() {
        const cartoes = AULAS.map((a, i) => `
            <button type="button" class="aula-card ${S.done.includes(i) ? 'concluida' : 'pendente'}" onclick="go('Guia', ${i})">
                <span class="aula-capa"><img src="${esc(a.capa)}" alt="${esc(a.capaAlt)}" loading="lazy">${S.done.includes(i) ? '<span class="aula-selo" aria-hidden="true">✓</span>' : ''}</span>
                <span class="aula-card-corpo">
                    <span class="aula-meta">AULA ${i + 1} · ${esc(a.tempo)}${S.done.includes(i) ? ' · CONCLUÍDA ✓' : ''}</span>
                    <strong>${esc(a.titulo)}</strong>
                    <span class="aula-card-resumo">${esc(a.resumo)}</span>
                </span>
            </button>`).join('');
        return wrap(`
            <section class="aulas">
                <span class="eyebrow">APRENDA NO SEU RITMO</span>
                <h1>Guia de compostagem</h1>
                <p class="intro-home">Cinco aulas com texto, imagens, vídeos e dicas práticas. Conclua cada aula para avançar na sua trilha.</p>
                ${window.Conquistas ? window.Conquistas.aulas(AULAS, S.done) : ''}
                <div class="aulas-grade">${cartoes}</div>
                <div class="c aulas-progresso">
                    <strong>${S.done.length} de ${AULAS.length} aulas concluídas</strong>
                    <progress max="${AULAS.length}" value="${S.done.length}" aria-label="Aulas concluídas"></progress>
                </div>
            </section>`);
    }

    function aula(i) {
        const a = AULAS[i];
        if (!a) return indice();
        const feita = S.done.includes(i);
        const videos = a.videos || [];
        const secoes = a.secoes.map(sec => `
            <div class="c aula-secao">
                <h2>${esc(sec.titulo)}</h2>
                ${(sec.paragrafos || []).map(p => `<p>${esc(p)}</p>`).join('')}
                ${sec.itens ? `<ul class="aula-lista">${sec.itens.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
                ${sec.dica ? `<p class="aula-dica"><b>Dica:</b> ${esc(sec.dica)}</p>` : ''}
            </div>`).join('');
        const passos = a.passos ? `
            <div class="c aula-secao">
                <h2>Passo a passo</h2>
                <ol class="aula-passos">${a.passos.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
            </div>` : '';
        const erros = a.erros ? `
            <div class="c aula-erros">
                <h2>Erros comuns</h2>
                <ul>${a.erros.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>` : '';
        const dicaFinal = a.dica && !a.secoes.some(s => s.dica) ? `<p class="aula-dica"><b>Dica:</b> ${esc(a.dica)}</p>` : '';
        const figuras = (a.imagens || []).map(im => `
            <figure>
                <a href="${esc(im.src)}" target="_blank" rel="noopener" title="Abrir imagem em tamanho maior">
                    <img src="${esc(im.src)}" alt="${esc(im.legenda)}" loading="lazy">
                </a>
                <figcaption>${esc(im.legenda)}${im.credito ? ` · ${esc(im.credito)}` : ''}</figcaption>
            </figure>`).join('');
        const player = videos.length
            ? `<div class="aula-player" id="aulaPlayer">${embed(videos[0])}</div>
               <div class="aula-videos">${videos.map((v, k) => `
                    <button type="button" class="video-mini ${k === 0 ? 'ativo' : ''}" onclick="window.Pages.aulaVideo(${i}, ${k})">
                        <img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy">
                        <span>${esc(v.titulo)}</span>
                    </button>`).join('')}</div>`
            : `<p class="ajuda">Os vídeos desta aula serão adicionados em breve.</p>`;
        const proxima = i < AULAS.length - 1 ? `go('Guia', ${i + 1})` : "go('Quiz')";

        return wrap(`
            <section class="aula">
                <button type="button" class="np" onclick="go('Guia')">← Todas as aulas</button>
                <header class="aula-hero" style="background-image:url('${esc(a.capa)}')">
                    <div class="aula-hero-texto">
                        <span class="eyebrow">AULA ${i + 1} DE ${AULAS.length} · ${esc(a.tempo)}</span>
                        <h1>${esc(a.titulo)}</h1>
                        <p>${esc(a.resumo)}</p>
                    </div>
                </header>
                <progress class="aula-progresso" max="${AULAS.length}" value="${i + 1}" aria-label="Aula ${i + 1} de ${AULAS.length}"></progress>

                <div class="aula-corpo">
                    <article class="aula-texto">
                        <p class="aula-intro">${esc(a.intro)}</p>
                        ${secoes}
                        ${passos}
                        ${dicaFinal}
                        ${erros}
                    </article>
                    <aside class="aula-lateral">
                        <div class="c">
                            <h2>Vídeos da aula</h2>
                            ${player}
                        </div>
                        <div class="c">
                            <h2>Imagens de apoio</h2>
                            ${figuras || '<p class="ajuda">Imagens desta aula serão adicionadas em breve.</p>'}
                        </div>
                    </aside>
                </div>

                <div class="aula-rodape row">
                    <button type="button" onclick="go('Guia')">Voltar às aulas</button>
                    <button type="button" class="p" onclick="done(${i})">${feita ? 'Revisar e continuar' : 'Concluir aula'}</button>
                    <button type="button" onclick="${proxima}">Próxima →</button>
                </div>
            </section>`);
    }

    // Troca o vídeo em exibição sem recarregar a aula.
    function trocarVideo(i, k) {
        const v = AULAS[i] && AULAS[i].videos && AULAS[i].videos[k];
        const player = document.getElementById('aulaPlayer');
        if (!v || !player) return;
        player.innerHTML = embed(v);
        document.querySelectorAll('.video-mini').forEach((b, n) => b.classList.toggle('ativo', n === k));
    }

    window.Pages = Object.assign(window.Pages || {}, {
        guia: () => (arg == null ? indice() : aula(Number(arg))),
        aulaVideo: trocarVideo,
        aulas: AULAS
    });
})();
