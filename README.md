# Meu Portfólio Pessoal

Site de portfólio desenvolvido para centralizar minha trajetória acadêmica e técnica em **Licenciatura em Computação (IFTM — Uberlândia/MG)**, atuação como **bolsista PIBID**, habilidades e projetos práticos em desenvolvimento de software, ciência de dados e web.

O objetivo da página é apresentar meu trabalho de forma direta e objetiva para recrutadores, professores e visitantes, reunindo tanto projetos detalhados manualmente quanto atualizações sincronizadas direto do meu perfil no GitHub.

---

## Prévia visual

### Início & fundo cinético (tema escuro)
![Tela inicial do portfólio no tema escuro](png_readme/01-inicio-tema-escuro.png)

### Stack & domínio
![Seção Stack e domínio com chips organizados por área](png_readme/02-stack-e-dominio.png)

### Projetos no GitHub — Tema escuro e Tema claro invertido
![Vitrine de projetos no tema escuro com filtros e sincronização GitHub](png_readme/03-projetos-tema-escuro.png)

![Vitrine de projetos no tema claro com inversão completa de polaridade](png_readme/04-projetos-tema-claro.png)

---

## O que foi utilizado no projeto

### 1. Estrutura e Acessibilidade (`HTML5`)
- **Marcação semântica** separando cabeçalho fixo, conteúdo principal, seções navegáveis, rodapé e janela modal (`role="dialog"`, `aria-modal="true"`).
- **Acessibilidade por teclado**: atalho `Pular para o conteúdo`, fechamento de modal e menu via tecla `Esc`, retorno automático de foco ao elemento de origem e rótulos `ARIA` dinâmicos nos controles.

### 2. Direção Visual, Tema Invertível e Affordance (`CSS3`)
- **Estética Editorial Suíça Monocromática**: layout baseado em grade de alto contraste com linhas divisórias de `1px`, seções ordenadas (`Sobre`, `Trajetória`, `Stack`, `Projetos` e `Contato`) e hierarquia tipográfica (`Space Grotesk`, `Instrument Serif` e `IBM Plex Mono`).
- **Inversão completa de polaridade**: por meio de `CSS Custom Properties` (`[data-theme="dark"]` e `[data-theme="light"]`), o visitante pode alternar instantaneamente entre **fundo preto com elementos brancos** e **fundo branco com elementos pretos**, com preferência salva no `localStorage`.
- **Leitura sobre o fundo animado**: desfoque óptico sutil (`backdrop-filter`) nos painéis de texto e halo discreto nos títulos abertos para preservar a legibilidade sem perder o movimento do fundo.
- **Decisões de Affordance**: uso consistente de significantes direcionais (`↓` para rolagem na página, `→` para abrir detalhes, `↗` para links externos), inversão tátil de cor ao passar o mouse sobre projetos/botões e feedback imediato ao copiar o e-mail.

### 3. Interatividade, Canvas 2D e Automação GitHub (`JavaScript Puro` & `Python`)
- **Fundo cinético autoral (`<canvas>`)**: formas geométricas em três camadas de profundidade com movimento contínuo normalizado por `deltaTime`, interação com o cursor do mouse, inversão imediata de cores junto com o tema (incluindo o favicon `P` da aba) e botão dedicado para pausar ou retomar a animação.
- **Rolagem suave customizada**: navegação animada entre seções usando `requestAnimationFrame` e curva `easeInOutCubic`, interrompida automaticamente caso o usuário assuma o controle pelo scroll ou teclado.
- **Vitrine de projetos com filtros e galeria**:
  - Filtros dinâmicos por categoria (incluindo `Demo Online`) e expansão progressiva com **`Mostrar mais / Mostrar menos`**.
  - Modal com **galeria interativa** que extrai imagens diretamente dos `README.md` dos repositórios, com navegação por setas, teclado e opção de ampliar.
- **Sincronização automática via `README.md` (`Python` + `GitHub Actions`)**:
  - Um script em Python puro (`scripts/sync-github.py`), executado automaticamente por workflow no GitHub Actions, lê os repositórios públicos de `@Jose-Net0` e gera `js/github-auto.js` extraindo título, resumo, descrição, destaques, tags, imagens e validando links de demonstração.
  - Em conjunto com a GitHub REST API no navegador (cache de 20 minutos em `localStorage` e botão de atualização manual), novos projetos aparecem sozinhos no portfólio.
- **Arquitetura 100% estática**: construído sem frameworks ou etapa de build, pronto para execução direta no navegador e hospedagem no GitHub Pages.

---

## Projetos em constante evolução

A lista de projetos exibida no portfólio não é estática: o site se mantém conectado ao meu perfil [`@Jose-Net0`](https://github.com/Jose-Net0) pela **GitHub REST API**, incorporando automaticamente novos repositórios públicos, estrelas, tópicos e links de demonstração à medida que novos projetos são criados ou atualizados no GitHub.

---

## Estrutura de arquivos

```text
Jose-Net0.github.io/
├── .github/
│   └── workflows/
│       └── sync-github.yml # Rotina automática diária para sincronizar projetos via GitHub Actions
├── scripts/
│   └── sync-github.py      # Extrator em Python (sem IA) de títulos, descrições e imagens dos READMEs
├── index.html              # Estrutura semântica da página e modal de projetos
├── css/
│   └── style.css           # Sistema visual monocromático, temas invertíveis, blur e responsividade
├── js/
│   ├── data.js             # Dados estruturados do perfil, stack e trajetória
│   ├── github-auto.js      # Catálogo de projetos gerado automaticamente a partir dos READMEs
│   └── main.js             # Motor Canvas 2D, rolagem suave, filtros, galeria e sync ao vivo
└── assets/
    ├── avatar.svg          # Fallback geométrico para a imagem de perfil
    └── favicon.svg         # Ícone monocromático ("P") do site
└── png_readme/             # Capturas de tela utilizadas na prévia deste README
```

---

## Onde me encontrar

- **E-mail:** [netoranieri9@gmail.com](mailto:netoranieri9@gmail.com)
- **LinkedIn:** [linkedin.com/in/joseneto-ti](https://www.linkedin.com/in/joseneto-ti/)
- **GitHub:** [github.com/Jose-Net0](https://github.com/Jose-Net0)
- **Beecrowd:** [judge.beecrowd.com/pt/profile/968928](https://judge.beecrowd.com/pt/profile/968928)
