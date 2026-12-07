# Portfólio Pessoal — José Neto (`@Jose-Net0`)

Site de portfólio desenvolvido para centralizar minha trajetória acadêmica e técnica em **Licenciatura em Computação (IFTM — Uberlândia/MG)**, atuação como **bolsista PIBID**, habilidades e projetos práticos em desenvolvimento de software, ciência de dados e web.

O objetivo da página é apresentar meu trabalho de forma direta e objetiva para recrutadores, professores e visitantes, reunindo tanto projetos detalhados manualmente quanto atualizações sincronizadas direto do meu perfil no GitHub.

---

## O que foi utilizado no projeto

### 1. Estrutura e Acessibilidade (`HTML5`)
- **Marcação semântica** separando cabeçalho fixo, conteúdo principal, seções navegáveis, rodapé e janela modal (`role="dialog"`, `aria-modal="true"`).
- **Acessibilidade por teclado**: atalho `Pular para o conteúdo`, fechamento de modal e menu via tecla `Esc`, retorno automático de foco ao elemento de origem e rótulos `ARIA` dinâmicos nos controles.

### 2. Direção Visual, Tema Invertível e Affordance (`CSS3`)
- **Estética Editorial Suíça Monocromática**: layout baseado em grade de alto contraste com linhas divisórias de `1px`, priorizando legibilidade e hierarquia tipográfica (`Space Grotesk`, `Instrument Serif` e `IBM Plex Mono`).
- **Inversão completa de polaridade**: por meio de `CSS Custom Properties` (`[data-theme="dark"]` e `[data-theme="light"]`), o visitante pode alternar instantaneamente entre **fundo preto com elementos brancos** e **fundo branco com elementos pretos**, com preferência salva no `localStorage`.
- **Decisões de Affordance**: uso consistente de significantes direcionais (`↓` para rolagem na página, `→` para abrir detalhes, `↗` para links externos), inversão tátil de cor ao passar o mouse sobre projetos/botões e feedback imediato ao copiar links.

### 3. Interatividade, Canvas 2D e Integração GitHub (`JavaScript Puro`)
- **Fundo cinético autoral (`<canvas>`)**: formas geométricas em três camadas de profundidade com movimento contínuo normalizado por `deltaTime`, interação com o cursor do mouse, inversão imediata de cores junto com o tema e botão dedicado para pausar ou retomar a animação.
- **Rolagem suave customizada**: navegação animada entre seções usando `requestAnimationFrame` e curva `easeInOutCubic`, interrompida automaticamente caso o usuário assuma o controle pelo scroll ou teclado.
- **Integração híbrida com a GitHub REST API**:
  - Os projetos principais curados em `js/data.js` são mesclados em tempo real com os repositórios públicos de `@Jose-Net0` (com cache de 20 minutos em `localStorage` e botão para sincronização manual).
  - Estrelas, tópicos e links de demonstração são atualizados automaticamente, e novos repositórios criados no GitHub aparecem no topo da lista com extração automática de resumo do `README.md` no modal de detalhes.
- **Arquitetura 100% estática**: construído sem frameworks ou etapa de build, pronto para execução direta no navegador e hospedagem no GitHub Pages.

---

## Projetos em constante evolução

A lista de projetos exibida no portfólio não é estática: o site se mantém conectado ao meu perfil [`@Jose-Net0`](https://github.com/Jose-Net0) pela **GitHub REST API**, incorporando automaticamente novos repositórios públicos, estrelas, tópicos e links de demonstração à medida que novos projetos são criados ou atualizados no GitHub.

---

## Estrutura de arquivos

```text
Meu_Site/
├── index.html          # Estrutura semântica da página e modal de projetos
├── css/
│   └── style.css       # Sistema visual monocromático, temas invertíveis e responsividade
├── js/
│   ├── data.js         # Dados estruturados do perfil, projetos, stack e trajetória
│   └── main.js         # Motor Canvas 2D, rolagem suave, filtros, modal e sync com GitHub
└── assets/
    ├── avatar.svg      # Fallback geométrico para a imagem de perfil
    └── favicon.svg     # Ícone monocromático do site
```

---

## Onde me encontrar

- **LinkedIn:** [linkedin.com/in/joseneto-ti](https://www.linkedin.com/in/joseneto-ti/)
- **GitHub:** [github.com/Jose-Net0](https://github.com/Jose-Net0)
- **Beecrowd:** [judge.beecrowd.com/pt/profile/968928](https://judge.beecrowd.com/pt/profile/968928)
