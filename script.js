// =================================
// INICIALIZAÇÃO DA LICOD
// =================================

const terminal = document.getElementById("terminal-text");
const terminalCard = document.querySelector(".terminal");

const bootLines = [
    "> Oi, sou a Licod. Carregando o portfólio...",
    "✔ sistema online",
    "✔ preparando as seções...",
    "✔ carregando competências...",
    "✔ renderizando página...",
    "✔ Portfólio Mayane Freire no ar"
];

const startupAudio = new Audio("assets/music/dragon-studio-computer-startup-sound-effect-312870.mp3");
const phraseAudio = new Audio("assets/music/freesound_community-data-reveal-sound-6460.mp3");
const progressBar = document.getElementById("manoSiProgress");
const progressText = document.getElementById("manoSiProgressText");
const matrixCanvas = document.getElementById("boot-matrix");
const matrixContext = matrixCanvas?.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let bootLineIndex = 0;
let bootCharIndex = 0;
let bootStarted = false;
let matrixFrame = 0;
let matrixColumns = [];
let matrixWidth = 0;
let matrixHeight = 0;
let matrixLastFrame = 0;
let matrixResizeObserver;
const matrixFontSize = 18;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function resizeBootMatrix() {
    if (!matrixCanvas || !matrixContext) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const cardBounds = terminalCard.getBoundingClientRect();
    matrixWidth = cardBounds.width;
    matrixHeight = cardBounds.height;
    matrixCanvas.width = Math.floor(matrixWidth * pixelRatio);
    matrixCanvas.height = Math.floor(matrixHeight * pixelRatio);
    matrixContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    matrixContext.font = `${matrixFontSize}px monospace`;
    matrixContext.textBaseline = "top";
    matrixColumns = Array.from(
        { length: Math.ceil(matrixWidth / matrixFontSize) },
        () => ({
            y: Math.random() * matrixHeight,
            speed: 0.35 + Math.random() * 1.1,
            length: 5 + Math.floor(Math.random() * 12)
        })
    );
}

function drawBootMatrix(timestamp = 0) {
    if (!matrixCanvas || !matrixContext) return;

    const frameScale = matrixLastFrame ? Math.min((timestamp - matrixLastFrame) / 16.67, 2) : 1;
    matrixLastFrame = timestamp;
    matrixContext.fillStyle = "rgba(2, 6, 23, 0.2)";
    matrixContext.fillRect(0, 0, matrixWidth, matrixHeight);

    matrixColumns.forEach((column, index) => {
        const x = index * matrixFontSize;
        for (let row = 0; row < column.length; row++) {
            const y = column.y - row * matrixFontSize;
            if (y < 0 || y > matrixHeight) continue;

            matrixContext.fillStyle = row === 0
                ? "rgba(233, 213, 255, 0.95)"
                : `rgba(192, 132, 252, ${0.7 - (row / column.length) * 0.55})`;
            matrixContext.fillText(Math.random() < 0.5 ? "0" : "1", x, y);
        }

        if (!reduceMotion) {
            column.y += column.speed * frameScale;
            if (column.y - column.length * matrixFontSize > matrixHeight) {
                column.y = -Math.random() * matrixHeight * 0.35;
                column.speed = 0.35 + Math.random() * 1.1;
                column.length = 5 + Math.floor(Math.random() * 12);
            }
        }
    });

    if (!reduceMotion) matrixFrame = window.requestAnimationFrame(drawBootMatrix);
}

function startBootMatrix() {
    if (!matrixCanvas || !matrixContext || !terminalCard) return;
    resizeBootMatrix();
    drawBootMatrix();
    matrixResizeObserver = new ResizeObserver(() => {
        resizeBootMatrix();
        if (reduceMotion) drawBootMatrix();
    });
    matrixResizeObserver.observe(terminalCard);
}

function updateStartupProgress(value) {
    const percentage = Math.min(100, Math.round(value));
    if (progressBar) progressBar.style.width = `${percentage}%`;
    if (progressText) progressText.textContent = `${percentage}%`;
}

function playPhraseSound() {
    phraseAudio.currentTime = 0;
    phraseAudio.play().catch(() => {});
}

function typeNextPhrase() {
    const line = bootLines[bootLineIndex];
    if (!line) {
        finishBoot();
        return;
    }

    terminal.textContent += `${line}\n`;
    bootLineIndex++;
    updateStartupProgress((bootLineIndex / bootLines.length) * 100);
    setTimeout(typeNextPhrase, reduceMotion ? 80 : 650);
}

function finishBoot() {
    updateStartupProgress(100);
    document.body.classList.add("boot-progress-complete", "booted");
    terminalCard?.classList.add("active");
    setTimeout(() => {
        document.body.classList.remove("booting");
        updateContextFromScroll();
    }, reduceMotion ? 0 : 850);
}

function startBoot() {
    if (bootStarted || !terminal) return;
    bootStarted = true;
    startBootMatrix();
    startupAudio.currentTime = 0;
    startupAudio.play().catch(() => {});

    typeNextPhrase();
}

// Start without waiting for optional fonts, icons or audio from external servers.
startBoot();

// =================================
// MAYA ASSISTENT
// =================================

const mayaContext = {
    home: { title: "Início", message: "Oi! Sou a Licod, sua guia por aqui. Este é o portfólio de Mayane Freire, analista de sistemas e desenvolvedora Python, com foco em processos, dados e tecnologia. Navegue pelas seções e me chame quando quiser um resumo." },
    sobre: { title: "Sobre", message: "Mayane atua com implantação e suporte a ERPs, consultas SQL, documentação e treinamento de usuários. É formada em Análise e Desenvolvimento de Sistemas, pós-graduada em Python e cursa pós em Ciência de Dados." },
    stack: { title: "Tecnologias e ferramentas", message: "Aqui você encontra Python, Node.js, SQL, Docker e ferramentas de sistemas. Modelagem é aplicada até a 3ª forma normal; NoSQL e MongoDB estão em estudo inicial. Clique nas competências para ver o contexto de uso." },
    experiencia: { title: "Experiência", message: "Mayane é Analista de Sistemas na NordesteBoi desde fevereiro de 2024. Antes, foi Analista de Suporte na Livraria Jaqueira e trabalhou em funções operacionais e administrativas." },
    projetos: { title: "Projetos", message: "A galeria de projetos está em preparação. As telas e os detalhes serão adicionados em breve; enquanto isso, você pode conhecer os repositórios no GitHub." },
    formacao: { title: "Formação acadêmica", message: "Mayane cursa pós-graduação em Ciência de Dados na UniCesumar. Já concluiu a pós em Desenvolvimento de Sistemas com Python (2024–2025) e a graduação em Análise e Desenvolvimento de Sistemas (2020–2024), também na UniCesumar." },
    certificados: { title: "Certificados e cursos", message: "Este espaço reúne a formação complementar de Mayane." },
    cursos: { title: "Cursos", message: "Aqui você pode conhecer os cursos e estudos de Mayane." },
    contato: { title: "Contato", message: "Você pode falar com Mayane pelo e-mail mayane.sbfreire@gmail.com, conhecer seu GitHub e LinkedIn e baixar o currículo. Ela está em Pernambuco, Brasil." }
};

const mayaStatusText = document.getElementById("mayaStatusText");
const mayaContextText = document.getElementById("mayaContextText");
const mayaHintsText = document.getElementById("mayaHintsText");
const mayaModal = document.getElementById("mayaModal");
const mayaModalClose = document.getElementById("mayaModalClose");
const mayaInteraction = document.getElementById("mayaInteraction");
const mayaModalStatus = document.getElementById("mayaModalStatus");
const mayaModalContext = document.getElementById("mayaModalContext");
const mayaModalText = document.getElementById("mayaModalText");
function applyMayaContext(sectionKey) {
    const section = document.getElementById(sectionKey);
    const config = mayaContext[sectionKey];
    const title = config?.title || section?.querySelector("h2, h1")?.textContent.trim() || "Portfólio";
    let message = config?.message || "Explore esta seção do portfólio de Mayane.";
    if (["certificados", "cursos"].includes(sectionKey)) {
        const items = [...section.querySelectorAll("#coursesPanel h3, #certificados h3")].map(item => item.textContent.trim()).filter(Boolean);
        message = items.length
            ? `Aqui você encontra ${items.length} ${items.length === 1 ? "formação" : "formações"}: ${items.slice(0, 4).join(", ")}${items.length > 4 ? " e outras" : ""}. Explore os cards para ver os detalhes.`
            : "Os cursos e certificados de Mayane ainda serão adicionados a esta seção.";
    }
    if (sectionKey === 'cursos' && !document.getElementById('badgesPanel').hidden) {
        const badges = [...document.querySelectorAll('#badgesPanel .badge-card h3')].map(item => item.textContent.trim());
        message = `Mayane possui ${badges.length === 1 ? 'a badge' : 'as badges'} ${badges.join(', ')}. A conquista Unleashing the Power of AI Agents é da IBM SkillsBuild e está relacionada ao aprendizado sobre agentes de inteligência artificial.`;
    }
    mayaModalStatus.textContent = "Licod online";
    mayaModalContext.textContent = title;
    mayaModalText.textContent = message;
}

function getCurrentSectionKey() {
    const sections = [...document.querySelectorAll("main section[id]")];
    if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
        return sections.at(-1)?.id || "home";
    }
    const marker = window.innerHeight * 0.4;
    const current = sections.filter(section => section.getBoundingClientRect().top <= marker).at(-1);
    return current?.id || sections[0]?.id || "home";
}

function updateContextFromScroll() {
    const key = getCurrentSectionKey();
    applyMayaContext(key);
}

let licodDismissTimer;
function closeLicod(returnFocus = false) {
    clearTimeout(licodDismissTimer);
    mayaModal.classList.remove("active");
    mayaModal.setAttribute("aria-hidden", "true");
    mayaModal.inert = true;
    mayaInteraction.setAttribute("aria-expanded", "false");
    if (returnFocus) mayaInteraction.focus();
}
function scheduleLicodDismiss() {
    clearTimeout(licodDismissTimer);
    licodDismissTimer = setTimeout(() => {
        if (!mayaModal.contains(document.activeElement) && !mayaModal.matches(":hover")) closeLicod();
    }, 14000);
}
function openLicod() {
    updateContextFromScroll();
    mayaModal.inert = false;
    mayaModal.classList.add("active");
    mayaModal.setAttribute("aria-hidden", "false");
    mayaInteraction.setAttribute("aria-expanded", "true");
    scheduleLicodDismiss();
}
mayaModal.inert = true;
mayaInteraction.addEventListener("click", () => {
    if (mayaModal.classList.contains("active")) closeLicod();
    else openLicod();
});
mayaModalClose.addEventListener("click", () => closeLicod(true));
document.getElementById("licodDismiss").addEventListener("click", () => closeLicod(true));
mayaModal.addEventListener("mouseenter", () => clearTimeout(licodDismissTimer));
mayaModal.addEventListener("mouseleave", scheduleLicodDismiss);
mayaModal.addEventListener("focusin", () => clearTimeout(licodDismissTimer));
mayaModal.addEventListener("focusout", scheduleLicodDismiss);
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mayaModal.classList.contains("active")) closeLicod(true);
});
document.addEventListener("pointerdown", event => {
    if (!mayaModal.contains(event.target) && !mayaInteraction.contains(event.target)) closeLicod();
});
window.addEventListener("hashchange", updateContextFromScroll);
window.addEventListener("scroll", updateContextFromScroll, { passive: true });
updateContextFromScroll();

// Competências: níveis descritivos e contextos confirmados.
const skills = {
  "python": {
    "title": "Python",
    "icon": "devicon-python-plain",
    "level": "Desenvolvimento profissional e formação",
    "description": "Uso Python para desenvolver aplicações que organizam rotinas da empresa. Concluí a pós-graduação em Desenvolvimento de Sistemas com Python.",
    "projects": [
      "Aplicativo de fornecedores para acompanhar contas, datas e links dos portais",
      "Acesso aos portais para obter boletos e encaminhá-los ao financeiro e à contabilidade"
    ]
  },
  "nodejs": {
    "title": "Node.js",
    "icon": "devicon-nodejs-plain",
    "level": "Desenvolvimento profissional",
    "description": "Uso Node.js no back-end da maioria das aplicações que desenvolvo, incluindo painéis internos implantados em Docker.",
    "projects": [
      "Back-end do painel de tecnologia",
      "Visões de técnicos e projetos"
    ]
  },
  "javascript": {
    "title": "JavaScript",
    "icon": "devicon-javascript-plain",
    "level": "Desenvolvimento profissional",
    "description": "Uso JavaScript com Node.js no back-end de aplicações e nas interações de interfaces web.",
    "projects": [
      "Painel de tecnologia",
      "Interatividade neste portfólio"
    ]
  },
  "html": {
    "title": "HTML5 e CSS3",
    "icon": "devicon-html5-plain",
    "level": "Desenvolvimento profissional",
    "description": "Estruturo interfaces com HTML5 e uso CSS3 para definir a apresentação visual das telas que desenvolvo.",
    "projects": [
      "Interfaces de painéis internos",
      "Layout deste portfólio"
    ]
  },
  "flutter": {
    "title": "Flutter",
    "icon": "devicon-flutter-plain",
    "level": "Noções",
    "description": "Noções de Flutter, conforme a formação e os estudos em desenvolvimento.",
    "projects": [
      "Fundamentos de desenvolvimento de interfaces"
    ]
  },
  "api": {
    "title": "APIs REST",
    "icon": "devicon-nodejs-plain",
    "level": "Desenvolvimento e testes",
    "description": "Trabalho com APIs REST nas telas que desenvolvo e uso o Postman para testar requisições HTTP e conferir as respostas.",
    "projects": [
      "Integração entre telas e serviços",
      "Validação de requisições e respostas"
    ]
  },
  "sql": {
    "title": "SQL",
    "icon": "devicon-azuresqldatabase-plain",
    "level": "Uso profissional diário",
    "description": "Uso SQL diariamente para consultar dados, rastrear a origem de inconsistências e preparar consultas que alimentam relatórios no Report Builder.",
    "projects": [
      "Investigação de incidentes e validação de dados",
      "Consultas para relatórios operacionais"
    ]
  },
  "oracle": {
    "title": "Oracle",
    "icon": "devicon-oracle-plain",
    "level": "Uso profissional com autonomia",
    "description": "Trabalho com o Oracle da empresa para consultar e validar dados, investigar inconsistências e executar atividades operacionais de banco com autonomia.",
    "projects": [
      "Verificação de tabelas, triggers e packages",
      "Diagnóstico de locks e verificação de tablespaces"
    ]
  },
  "mariadb": {
    "title": "MariaDB",
    "icon": "devicon-mariadb-plain",
    "level": "Experiência profissional",
    "description": "Uso MariaDB para consultar e investigar dados do GLPI, sistema de chamados da empresa.",
    "projects": [
      "Banco de dados do GLPI"
    ]
  },
  "mysql": {
    "title": "MySQL",
    "icon": "devicon-mysql-plain",
    "level": "Experiência profissional",
    "description": "Uso MySQL para consultar e analisar dados do PDV Super.",
    "projects": [
      "Banco de dados do PDV Super"
    ]
  },
  "modelagem": {
    "title": "Modelagem de dados",
    "icon": "devicon-azuresqldatabase-plain",
    "level": "Prática até a 3ª forma normal",
    "description": "Modelo bancos relacionais definindo tabelas, chaves e relacionamentos, com normalização até a 3ª forma normal (3FN).",
    "projects": [
      "Modelagem de bancos relacionais",
      "Normalização até 3FN"
    ]
  },
  "mongodb": {
    "title": "MongoDB e NoSQL",
    "icon": "devicon-mongodb-plain",
    "level": "Estudo e prática inicial",
    "description": "Estudo os conceitos de bancos NoSQL e uso um ambiente gratuito de MongoDB para experimentar o banco.",
    "projects": [
      "Fundamentos de NoSQL",
      "Testes exploratórios com MongoDB"
    ]
  },
  "docker": {
    "title": "Docker",
    "icon": "devicon-docker-plain",
    "level": "Desenvolvimento, testes e produção",
    "description": "Uso Docker para desenvolver e testar aplicações. Valido as alterações e homologo os testes na minha máquina antes de implantar a versão aprovada no ambiente ativo da empresa, que também roda em Docker.",
    "projects": [
      "Desenvolvimento e testes locais",
      "Implantação de versões aprovadas em produção"
    ]
  },
  "postman": {
    "title": "Postman",
    "icon": "devicon-postman-plain",
    "level": "Testes de APIs",
    "description": "Uso o Postman para enviar requisições HTTP, conferir as respostas e investigar falhas nas integrações.",
    "projects": [
      "Testes de endpoints de aplicações internas",
      "Validação de respostas HTTP"
    ]
  },
  "git": {
    "title": "Git e GitHub",
    "icon": "devicon-git-plain",
    "level": "Versionamento profissional",
    "description": "Adotei Git e GitHub no meu fluxo de trabalho na empresa. Versiono o código dos projetos em repositórios privados e publico demonstrações aprovadas no GitHub Pages.",
    "projects": [
      "Versionamento de projetos internos",
      "Demonstrações públicas após homologação"
    ]
  },
  "vscode": {
    "title": "VS Code",
    "icon": "devicon-vscode-plain",
    "level": "Uso profissional diário",
    "description": "Uso o VS Code como editor principal para desenvolver e manter aplicações e painéis internos.",
    "projects": [
      "Desenvolvimento de aplicações e interfaces",
      "Manutenção de projetos"
    ]
  },
  "dbeaver": {
    "title": "DBeaver",
    "icon": "devicon-dbeaver-plain",
    "level": "Uso profissional diário",
    "description": "Uso o DBeaver para gerenciar conexões, executar consultas e explorar bancos de teste. Comparo como cada banco trata comandos, funções e palavras reservadas.",
    "projects": [
      "Acesso a bancos relacionais",
      "Testes de compatibilidade entre dialetos SQL"
    ]
  },
  "glpi": {
    "title": "GLPI",
    "icon": "devicon-plain",
    "level": "Experiência profissional",
    "description": "Uso o GLPI para acompanhar chamados, investigar incidentes e registrar o atendimento aos usuários.",
    "projects": [
      "Controle de chamados de TI",
      "Suporte técnico e funcional"
    ]
  },
  "reportbuilder": {
    "title": "Report Builder",
    "icon": "devicon-plain",
    "level": "Experiência profissional",
    "description": "Transformo consultas SQL em relatórios, visões e etiquetas no Report Builder para que os usuários possam interpretar e usar os dados em suas rotinas.",
    "projects": [
      "Relatórios operacionais na rotina 8000 do WinThor",
      "Etiquetas para a operação de embalagem"
    ]
  },
  "design": {
    "title": "Canva e Genially",
    "icon": "devicon-canva-plain",
    "level": "Documentação e comunicação visual",
    "description": "Uso Canva para criar materiais visuais e Genially para montar procedimentos operacionais com instruções e capturas de tela. Reviso as informações antes de compartilhar esses materiais.",
    "projects": [
      "Materiais visuais e apresentações no Canva",
      "Procedimentos operacionais padrão (POPs) no Genially"
    ]
  },
  "ia": {
    "title": "ChatGPT e Lovable",
    "icon": "devicon-plain",
    "level": "Apoio ao desenvolvimento",
    "description": "Uso ChatGPT para tirar dúvidas, revisar código e investigar erros em SQL. Uso Lovable para criar protótipos a partir de prompts e explorar soluções para novos projetos.",
    "projects": [
      "Revisão de código e consultas SQL",
      "Prototipagem de interfaces"
    ]
  },
  "winthor": {
    "title": "WinThor",
    "icon": "devicon-plain",
    "level": "Uso profissional diário",
    "description": "Atuo com o ERP WinThor na parametrização e no suporte às rotinas da empresa, incluindo a entrega de relatórios aos usuários.",
    "projects": [
      "Suporte técnico e funcional",
      "Relatórios na rotina 8000"
    ]
  },
  "maxima": {
    "title": "Máxima Sistemas",
    "icon": "devicon-plain",
    "level": "Experiência profissional",
    "description": "Presto suporte à equipe de vendas externas no aplicativo Android da Máxima e aos gestores no Max Gestão, em Android e iOS.",
    "projects": [
      "Aplicativo da equipe de vendas externas",
      "Suporte ao Max Gestão"
    ]
  },
  "senior": {
    "title": "Sênior HCM",
    "icon": "devicon-plain",
    "level": "Experiência profissional",
    "description": "Atuo com o Senior HCM nas rotinas que atendem Departamento Pessoal, Recursos Humanos e SESMT.",
    "projects": [
      "Suporte aos usuários das áreas de pessoal e segurança do trabalho"
    ]
  },
  "consinco": {
    "title": "Consinco · TOTVS",
    "icon": "devicon-plain",
    "level": "Implantação e treinamento",
    "description": "Fui responsável pela implantação do PDV Super, pela configuração do Monitor PDV e pelo treinamento dos usuários.",
    "projects": [
      "Implantação do PDV Super",
      "Monitoramento dos pontos de venda e treinamento de usuários"
    ]
  },
  "infra": {
    "title": "AD, cloud e Terminal Server",
    "icon": "devicon-windows-plain",
    "level": "Administração e implantação",
    "description": "Administro usuários, grupos e acessos a pastas no Active Directory. Atuo na administração do Terminal Server em nuvem e defini a infraestrutura do servidor dedicado ao Monitor PDV, com instalação do IIS e configuração de portas e acessos.",
    "projects": [
      "Controle de acessos no Active Directory",
      "Seleção da infraestrutura e implantação do servidor do Monitor PDV"
    ]
  },
  "postgresql": {
    "title": "PostgreSQL",
    "icon": "devicon-postgresql-plain",
    "level": "Desenvolvimento e testes",
    "description": "Uso PostgreSQL como banco relacional em aplicações em desenvolvimento e em ambientes de teste.",
    "projects": [
      "Banco de dados do SESMT Digital",
      "Testes de consultas e estrutura relacional"
    ]
  },
  "prompting": {
    "title": "Prompting",
    "icon": "devicon-plain",
    "level": "Prática aplicada",
    "description": "Escrevo prompts com o objetivo, o contexto e os requisitos do projeto para orientar protótipos e revisões de código.",
    "projects": [
      "Criação de protótipos com Lovable",
      "Investigação de erros e refinamento de soluções com ChatGPT"
    ]
  }
};

const modal = document.getElementById('modalOverlay');
const closeModal = document.getElementById('closeModal');
let activeSkill;
function closeSkillModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modal.inert = true;
    document.body.classList.remove('skill-modal-open');
    activeSkill?.focus({ preventScroll: true });
}
document.querySelectorAll('[data-skill]').forEach(button => {
    button.addEventListener('click', () => {
        const data = skills[button.dataset.skill];
        if (!data) return;
        activeSkill = button;
        closeLicod();
        const icon = document.querySelector('#modalIcon i');
        icon.className = data.icon === 'devicon-plain' ? 'skill-initials' : data.icon;
        icon.textContent = data.icon === 'devicon-plain' ? data.title.slice(0, 2).toUpperCase() : '';
        icon.setAttribute('aria-hidden', 'true');
        document.getElementById('modalTitle').textContent = data.title;
        document.getElementById('modalDescription').textContent = data.description;
        document.getElementById('modalLevel').textContent = data.level;
        document.getElementById('modalProjects').replaceChildren(...data.projects.map(text => {
            const item = document.createElement('li'); item.textContent = text; return item;
        }));
        modal.inert = false;
        modal.setAttribute('aria-hidden', 'false');
        modal.classList.add('active');
        document.body.classList.add('skill-modal-open');
        closeModal.focus();
    });
});
closeModal.addEventListener('click', closeSkillModal);
modal.addEventListener('click', event => { if (event.target === modal) closeSkillModal(); });
modal.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); closeSkillModal(); }
    if (event.key === 'Tab') { event.preventDefault(); closeModal.focus(); }
});

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
}
menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    mainNav.classList.toggle('is-open', open);
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(); menuToggle.focus();
    }
});
document.addEventListener('click', event => {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});

const courseTabs = [...document.querySelectorAll('.courses-tabs [role="tab"]')];
function selectCourseTab(tab) {
    courseTabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    // Keep the selected panel and its heading in view after the layout changes.
    document.getElementById('cursos').scrollIntoView({ block: 'start', behavior: 'instant' });
    updateContextFromScroll();
}
courseTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectCourseTab(tab));
    tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = courseTabs[(index + 1) % courseTabs.length];
        if (event.key === 'ArrowLeft') next = courseTabs[(index - 1 + courseTabs.length) % courseTabs.length];
        if (event.key === 'Home') next = courseTabs[0];
        if (event.key === 'End') next = courseTabs.at(-1);
        if (next) { event.preventDefault(); selectCourseTab(next); next.focus(); }
    });
});


const projectTrack = document.querySelector(".project-track");

if (projectTrack) {
    const carousel = projectTrack.closest(".projects-carousel");
    const rotation = document.getElementById("project-rotation");
    const projectSlides = Array.from(projectTrack.children);
    const rotationDelay = 3000;
    let playing = true;
    let visible = false;
    let timer;

    function slideOffset(slide) {
        return slide.getBoundingClientRect().left - projectTrack.getBoundingClientRect().left;
    }

    function showProject(slide, wrap = false) {
        projectTrack.scrollBy({
            left: slideOffset(slide),
            behavior: wrap || reduceMotion ? "instant" : "smooth"
        });
    }

    function scheduleRotation() {
        window.clearTimeout(timer);
        if (!playing || !visible || document.hidden) return;

        timer = window.setTimeout(() => {
            const focusedElement = document.activeElement;
            if (projectTrack.contains(focusedElement)) {
                setRotation(false);
                return;
            }

            const current = projectSlides.reduce((nearest, slide, index) => {
                return Math.abs(slideOffset(slide)) < Math.abs(slideOffset(projectSlides[nearest]))
                    ? index
                    : nearest;
            }, 0);
            const next = (current + 1) % projectSlides.length;
            showProject(projectSlides[next], next === 0);
            scheduleRotation();
        }, rotationDelay);
    }

    function setRotation(enabled) {
        playing = enabled;
        rotation.textContent = playing ? "Pausar rotação" : "Retomar rotação";
        scheduleRotation();
    }

    rotation.hidden = false;
    rotation.addEventListener("click", () => setRotation(!playing));

    carousel.querySelectorAll("[data-project-slide]").forEach(button => {
        button.addEventListener("click", () => {
            setRotation(false);
            showProject(document.getElementById(button.dataset.projectSlide));
        });
    });

    projectTrack.addEventListener("pointerdown", () => setRotation(false));
    projectTrack.addEventListener("focusin", () => setRotation(false));
    projectTrack.addEventListener("wheel", event => {
        if (event.deltaX || event.shiftKey) setRotation(false);
    }, { passive: true });

    // A click inside a cross-origin frame is delivered to that frame.
    window.addEventListener("blur", () => {
        window.setTimeout(() => {
            if (document.activeElement instanceof HTMLIFrameElement &&
                projectTrack.contains(document.activeElement)) setRotation(false);
        }, 0);
    });
    document.addEventListener("visibilitychange", scheduleRotation);

    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        scheduleRotation();
    });
    observer.observe(projectTrack);
    setRotation(playing);
}

function easterSunday(year) {
    // Gregorian computus. UTC keeps date arithmetic independent of device time zones.
    const cycle = year % 19;
    const century = Math.floor(year / 100);
    const centuryYear = year % 100;
    const moon = (19 * cycle + century - Math.floor(century / 4)
        - Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3) + 15) % 30;
    const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(centuryYear / 4)
        - moon - centuryYear % 4) % 7;
    const correction = Math.floor((cycle + 11 * moon + 22 * weekday) / 451);
    const date = moon + weekday - 7 * correction + 114;
    return Date.UTC(year, Math.floor(date / 31) - 1, date % 31 + 1);
}

function headerSeason(year, month, day) {
    const today = Date.UTC(year, month - 1, day);
    const oneDay = 86400000;
    const easter = easterSunday(year);
    const carnival = easter - 47 * oneDay;
    const fixed = (m, d) => Date.UTC(year, m - 1, d);
    const secondSunday = m => fixed(m, 8 + (7 - new Date(fixed(m, 1)).getUTCDay()) % 7);
    const mothersDay = secondSunday(5);
    const fathersDay = secondSunday(8);
    const seasons = [
        [fixed(12, 26), fixed(12, 31), "🎆 ✨", "#f9ce76"],
        [fixed(1, 1), fixed(1, 6), "🎆 ✨", "#f9ce76"],
        [fixed(12, 1), fixed(12, 25), "🎄 ✨", "#86efac", "christmas"],
        [carnival - 3 * oneDay, carnival, "🎭 🎊", "#d8b4fe"],
        [fixed(3, 8), fixed(3, 8), "🌷 ✦", "#f9a8d4"],
        [easter - 6 * oneDay, easter, "🐰 🥚", "#f9a8d4"],
        [mothersDay - 2 * oneDay, mothersDay, "💐 ♡", "#f9a8d4"],
        [fixed(6, 20), fixed(6, 29), "🎏 🔥", "#fdba74"],
        [fathersDay - 2 * oneDay, fathersDay, "💙 ✦", "#93c5fd"],
        [fixed(9, 7), fixed(9, 7), "🇧🇷 ✦", "#86efac"],
        [fixed(10, 12), fixed(10, 12), "🎈 ✦", "#f9a8d4"],
        [fixed(11, 15), fixed(11, 15), "🇧🇷 ✧", "#fde68a"]
    ];
    return seasons.find(([start, end]) => today >= start && today <= end);
}

function decorateHeader() {
    const logo = document.querySelector(".header .logo");
    if (!logo) return;

    const parts = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Recife", year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(new Date());
    const dates = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
    const season = headerSeason(dates.year, dates.month, dates.day);
    if (!season) return;

    const [, , symbols, color, theme] = season;
    const header = logo.closest(".header");
    if (theme === "christmas") {
        const lights = document.createElement("div");
        lights.className = "header-christmas-lights";
        lights.setAttribute("aria-hidden", "true");
        for (let index = 0; index < 52; index++) {
            lights.append(document.createElement("span"));
        }
        header.append(lights);
        return;
    }

    const ornaments = document.createElement("span");
    ornaments.className = "header-ornaments";
    ornaments.setAttribute("aria-hidden", "true");
    ornaments.textContent = symbols;
    logo.append(ornaments);
    header.style.setProperty("--season-accent", color);
}

decorateHeader();
