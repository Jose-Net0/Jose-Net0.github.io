/**
 * ============================================================================
 * DADOS DO PORTFÓLIO — JOSÉ RANIERI (@Jose-Net0)
 * ============================================================================
 * Estrutura pessoal baseada no perfil e repositórios públicos em:
 * https://github.com/Jose-Net0
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  profile: {
    brand: "JOSÉ RANIERI",
    name: "José Ranieri",
    handle: "@Jose-Net0",
    displayLead: "Um espaço para",
    displayAccent: "compartilhar",
    displayTail: "o que venho construindo.",
    summary:
      "Estudante de Licenciatura em Computação no IFTM (Uberlândia/MG) e bolsista PIBID. Desenvolvo APIs em Java & Spring Boot, pipelines de Machine Learning em Python e interfaces web responsivas.",
    bio: [
      "Sou estudante de Licenciatura em Computação no Instituto Federal do Triângulo Mineiro (IFTM — Uberlândia/MG) e bolsista do programa PIBID, unindo sólida base em lógica, estruturas de dados e engenharia de software com comunicação clara e trabalho em equipe.",
      "Meus estudos práticos vão da construção de APIs RESTful em camadas com Java 21 e Spring Boot 3.5 até pipelines de regressão em Python com Scikit-Learn, além de interfaces front-end e algoritmos clássicos em C/C++. Busco oportunidade como Estagiário ou Desenvolvedor Júnior (presencial em Uberlândia, híbrido ou remoto)."
    ],
    location: "Uberlândia / MG",
    focus: "Java, Spring Boot, Python ML & Web",
    avatar: "https://avatars.githubusercontent.com/u/33164350?v=4",
    avatarFallback: "assets/avatar.svg",
    email: "netoranieri9@gmail.com"
  },

  socials: {
    linkedin: "https://www.linkedin.com/in/joseneto-ti/",
    github: "https://github.com/Jose-Net0",
    beecrowd: "https://judge.beecrowd.com/pt/profile/968928"
  },

  contact: {
    primaryDisplay: "github.com/Jose-Net0",
    primaryCopyValue: "https://github.com/Jose-Net0",
    primaryCopyLabel: "Copiar GitHub",
    primaryActionLabel: "Abrir GitHub",
    primaryActionUrl: "https://github.com/Jose-Net0"
  },

  github: {
    username: "Jose-Net0",
    showLiveRepos: true,
    useAutoReadmeProjects: true,
    featuredRepos: ["Projeto-Biblioteca", "California-Housing-ML", "sistemas"],
    priorityOrder: [
      "Projeto-Biblioteca",
      "California-Housing-ML",
      "sistemas",
      "Java",
      "C",
      "estudos-alan-turing-notebooklm"
    ]
  },

  principles: [
    {
      title: "Arquitetura & Regras de Negócio",
      description:
        "Sistemas estruturados em camadas, validação de domínio e APIs documentadas com OpenAPI/Swagger."
    },
    {
      title: "Rigor Analítico & Dados",
      description:
        "Pipelines de Machine Learning sem vazamento de dados, validação cruzada e análise crítica de métricas."
    },
    {
      title: "Base Algorítmica & Docência",
      description:
        "Prática constante em C/C++ e Beecrowd aliada à vivência no PIBID para comunicar soluções com clareza."
    }
  ],

  skillGroups: [
    {
      category: "Back-end & Engenharia",
      description: "Desenvolvimento de APIs em camadas, persistência relacional e modelagem orientada a objetos.",
      items: [
        { name: "Java 21", level: "Base principal", rank: 3 },
        { name: "POO & Arquitetura", level: "Base principal", rank: 3 },
        { name: "Spring Boot 3.5", level: "Em prática", rank: 2 },
        { name: "Spring Data JPA", level: "Em prática", rank: 2 },
        { name: "APIs RESTful", level: "Em prática", rank: 2 },
        { name: "Swagger / OpenAPI", level: "Em prática", rank: 2 },
        { name: "SQL (MySQL / H2)", level: "Em prática", rank: 2 }
      ]
    },
    {
      category: "Dados, IA & Algoritmos",
      description: "Análise de dados, aprendizado supervisionado e estruturas clássicas de dados.",
      items: [
        { name: "C / C++", level: "Base principal", rank: 3 },
        { name: "Estruturas de Dados", level: "Base principal", rank: 3 },
        { name: "Lógica (Beecrowd)", level: "Base principal", rank: 3 },
        { name: "Python", level: "Em prática", rank: 2 },
        { name: "Scikit-Learn", level: "Em prática", rank: 2 },
        { name: "Pandas & NumPy", level: "Em prática", rank: 2 },
        { name: "Matplotlib & Jupyter", level: "Em prática", rank: 2 }
      ]
    },
    {
      category: "Front-end & Ferramentas",
      description: "Interfaces web responsivas, versionamento e ambiente diário de desenvolvimento.",
      items: [
        { name: "HTML5", level: "Base principal", rank: 3 },
        { name: "CSS3", level: "Base principal", rank: 3 },
        { name: "Git & GitHub", level: "Base principal", rank: 3 },
        { name: "GitHub Pages", level: "Base principal", rank: 3 },
        { name: "Maven", level: "Base principal", rank: 3 },
        { name: "VS Code & NetBeans", level: "Base principal", rank: 3 },
        { name: "JavaScript (ES6+)", level: "Em prática", rank: 2 }
      ]
    }
  ],

  projects: [
    {
      id: "projeto-biblioteca",
      year: "2026",
      title: "Bibliotecar — Sistema de Gestão de Biblioteca",
      category: "Back-end",
      summary:
        "API RESTful em Java 21 e Spring Boot 3.5 com painel web SPA adaptativo para Aluno, Bibliotecário e Administrador.",
      description:
        "Sistema completo concebido na disciplina de Projeto e Desenvolvimento de Sistemas no IFTM para a Biblioteca Aurora do Saber. Implementa integralmente os casos de uso UC001 a UC010: login por e-mail/usuário com hash BCrypt, sessão JWT por perfil, bloqueio temporário após 3 falhas consecutivas, controle de empréstimos em dias úteis, multas e geração de PDF.",
      learnings: [
        "Arquitetura em camadas com Spring Boot 3.5, Spring Data JPA e documentação Swagger (OpenAPI).",
        "Autenticação JWT com BCrypt e controle de acesso distinto para 3 perfis de usuário.",
        "Modelagem fiel de regras de negócio (limite de 3 livros, prazos em dias úteis e bloqueios)."
      ],
      tags: ["Java 21", "Spring Boot 3.5", "Spring Data JPA", "JWT / BCrypt", "Swagger", "MySQL / H2"],
      shape: "grid",
      image: "",
      images: [
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/01-login.png",
          caption: "Tela de Login do Bibliotecar"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/02-dashboard.png",
          caption: "Visão Geral do Bibliotecar"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/03-balcao-emprestimo.png",
          caption: "Balcão de Empréstimo"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/04-devolucoes-multas.png",
          caption: "Devoluções e Multas"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/05-acervo-livros.png",
          caption: "Acervo de Livros"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/06-relatorios-gerenciais.png",
          caption: "Relatórios Gerenciais"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/Projeto-Biblioteca/main/docs/images/07-portal-aluno.png",
          caption: "Portal do Aluno"
        }
      ],
      repoUrl: "https://github.com/Jose-Net0/Projeto-Biblioteca",
      demoUrl: ""
    },
    {
      id: "california-housing-ml",
      year: "2026",
      title: "Previsão de Imóveis na Califórnia (ML)",
      category: "Dados & IA",
      summary:
        "Pipeline de Machine Learning ponta a ponta em Python para regressão de preços imobiliários com Random Forest otimizado (R² = 0,831).",
      description:
        "Projeto de aprendizado supervisionado desenvolvido na disciplina de Inteligência Artificial e Computacional (IFTM). Estruturado desde a análise exploratória e amostragem estratificada até engenharia de atributos autoral, pipelines no Scikit-Learn sem vazamento de dados, validação cruzada, ajuste de hiperparâmetros e análise de resíduos.",
      learnings: [
        "Construção de Pipelines no Scikit-Learn evitando data leakage entre treino e teste.",
        "Engenharia de atributos autoral e comparação sistemática de modelos de regressão.",
        "Otimização de Random Forest alcançando R² = 0,831 e análise detalhada de resíduos."
      ],
      tags: ["Python", "Scikit-Learn", "Pandas", "NumPy", "Matplotlib", "JupyterLab"],
      shape: "prism",
      image: "",
      images: [
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/California-Housing-ML/main/images/01_distribuicoes_atributos.png",
          caption: "Distribuição dos atributos numéricos"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/California-Housing-ML/main/images/02_mapa_geografico_precos.png",
          caption: "Valor mediano dos imóveis por localização"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/California-Housing-ML/main/images/03_matriz_correlacoes.png",
          caption: "Matriz de dispersão dos principais atributos"
        },
        {
          url: "https://raw.githubusercontent.com/Jose-Net0/California-Housing-ML/main/images/04_analise_residuos.png",
          caption: "Análise de resíduos fora da amostra"
        }
      ],
      repoUrl: "https://github.com/Jose-Net0/California-Housing-ML",
      demoUrl: ""
    },
    {
      id: "sistemas-web",
      year: "2024–2026",
      title: "Vitrine de Interfaces Web (sistemas)",
      category: "Front-end",
      summary:
        "Coleção online publicada no GitHub Pages reunindo recriações de interfaces, landing pages e projetos práticos de HTML5, CSS3 e JS.",
      description:
        "Repositório criado durante a graduação no IFTM para consolidar fundamentos de desenvolvimento web na prática. Reúne projetos como História dos Video-Games (Projeto Final), Landing Page estilo Uber, fluxo de cadastro e login estilo iFood, layout institucional do IFTM e Portal Web Design na Prática.",
      learnings: [
        "Construção de layouts responsivos com HTML5 semântico e CSS3 moderno.",
        "Simulação de fluxos interativos de autenticação e navegação com JavaScript.",
        "Publicação contínua de múltiplas páginas estáticas via GitHub Pages."
      ],
      tags: ["HTML5", "CSS3", "JavaScript", "GitHub Pages"],
      shape: "axis",
      image: "",
      repoUrl: "https://github.com/Jose-Net0/sistemas",
      demoUrl: "https://jose-net0.github.io/sistemas/"
    },
    {
      id: "algoritmos-c",
      year: "2025–2026",
      title: "Algoritmos e Estruturas de Dados em C / C++",
      category: "Algoritmos",
      summary:
        "Implementações manuais de Pilha (LIFO), Fila (FIFO) com structs e exercícios de lógica alinhados ao Beecrowd.",
      description:
        "Conjunto de implementações clássicas desenvolvidas na Licenciatura em Computação (IFTM) sem depender de bibliotecas prontas de contêineres: inversão de strings em pilha, criptografia/reposicionamento de vogais, verificação de palíndromos e manipulação de filas com vetores estáticos.",
      learnings: [
        "Implementação manual de Pilhas (LIFO) e Filas (FIFO) usando struct e vetores estáticos.",
        "Controle explícito de memória, ponteiros de topo/início e casos de borda.",
        "Resolução contínua de problemas algorítmicos no perfil do Beecrowd."
      ],
      tags: ["C / C++", "Pilha (LIFO)", "Fila (FIFO)", "Structs"],
      shape: "orbit",
      image: "",
      repoUrl: "https://github.com/Jose-Net0/C",
      demoUrl: "",
      ignoreGithubHomepage: true
    },
    {
      id: "java-poo",
      year: "2026",
      title: "Estudos e 21 Projetos de Java POO",
      category: "Back-end",
      summary:
        "Mais de 20 listas e exercícios práticos estruturados aplicando encapsulamento, classes, métodos e modelagem em Java.",
      description:
        "Repositório organizado para consolidar Programação Orientada a Objetos durante a graduação no IFTM. Abrange separação de responsabilidades, encapsulamento (classes Pessoa e Formacao), geometria analítica (quadrantes) e 21 projetos progressivos de modelagem de domínio.",
      learnings: [
        "Aplicação prática de encapsulamento, construtores e métodos em Java.",
        "Organização de pacotes e separação clara entre classe principal e regras de domínio.",
        "Base sólida que preparou a transição para projetos completos com Spring Boot."
      ],
      tags: ["Java", "POO", "Encapsulamento", "Modelagem"],
      shape: "grid",
      image: "",
      repoUrl: "https://github.com/Jose-Net0/Java",
      demoUrl: ""
    },
    {
      id: "alan-turing-ia",
      year: "2026",
      title: "Caderno Temático — Alan Turing & IA",
      category: "Dados & IA",
      summary:
        "Estudo estruturado sobre a trajetória de Alan Turing, fundamentos da computação, o Teste de Turing e o impacto na IA moderna.",
      description:
        "Caderno temático desenvolvido com apoio do NotebookLM investigando as contribuições históricas e teóricas de Alan Turing para a Ciência da Computação, desde a formulação conceitual da computação até as bases do debate contemporâneo sobre Inteligência Artificial.",
      learnings: [
        "Síntese histórica e técnica sobre os fundamentos teóricos da computação.",
        "Análise crítica do Teste de Turing e sua relevância frente aos modelos atuais.",
        "Organização de pesquisa e curadoria de fontes técnicas."
      ],
      tags: ["Computação", "Teste de Turing", "História da IA", "NotebookLM"],
      shape: "prism",
      image: "",
      repoUrl: "https://github.com/Jose-Net0/estudos-alan-turing-notebooklm",
      demoUrl: ""
    }
  ],

  journey: [
    {
      period: "2024 · IFTM",
      title: "Base em Web e Computação",
      description:
        "Início dos projetos práticos em HTML5, CSS3 e JavaScript na Licenciatura em Computação (IFTM — Uberlândia/MG), publicando interfaces no GitHub Pages (sistemas)."
    },
    {
      period: "2025 · Algoritmos",
      title: "Estruturas de Dados em C/C++ e Beecrowd",
      description:
        "Implementação manual de Pilhas e Filas em C/C++ e prática contínua de lógica e resolução de problemas no Beecrowd."
    },
    {
      period: "2026 · Engenharia de Software",
      title: "Java 21, POO e Spring Boot",
      description:
        "Consolidação com mais de 20 exercícios de POO e desenvolvimento do sistema completo Bibliotecar (API RESTful, JWT, JPA, Swagger e painel web por perfil)."
    },
    {
      period: "2026 · IA & PIBID",
      title: "Machine Learning em Python e Docência",
      description:
        "Pipeline preditivo ponta a ponta (California-Housing-ML, R² = 0,831), estudos em IA e atuação como bolsista PIBID unindo técnica e comunicação."
    }
  ]
};
