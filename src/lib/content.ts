export type Lang = "en" | "pt";

export const contact = {
  email: "mateusataide.contact@gmail.com",
  github: "https://github.com/ata1de",
  linkedin: "https://linkedin.com/in/mateus-ataide",
  x: "https://x.com/ata1de",
  medium: "https://medium.com/@mateusataide05",
} as const;

/** A number worth remembering from a stint, read as "value — what it measures". */
export type Figure = { value: string; label: string };

export type Role = { title: string; period: string; bullets: string[] };

export type Kind = "work" | "school";

/** Everything that gets its own page at /<slug>. */
export type Entry = {
  slug: string;
  kind: Kind;
  name: string;
  /** Short range shown next to the name in the home lists. */
  years: string;
  site?: string;
  /** One line on what the place or thing is. */
  blurb: string;
  /** A few sentences in first person — the part of the page about me, not the metrics. */
  story: string[];
  roles?: Role[];
  figures?: Figure[];
  image?: Shot;
  /** Press coverage, newest first — outside proof of where the company is heading. */
  news?: News[];
};

export type News = { title: string; source: string; date: string; url: string };

/**
 * A picture of the company's product, from its own site. `contain` images are
 * cut-outs shown on a backdrop in the brand's colour; `cover` ones fill the frame.
 */
export type Shot = {
  src: string;
  alt: string;
  fit: "contain" | "cover";
  /** Backdrop behind a cut-out. */
  backdrop?: string;
};

/**
 * When each stint ran, as "YYYY-MM". No `to` means it's still going. The home
 * timeline draws these on one shared axis.
 */
export const spans: Record<string, { from: string; to?: string }> = {
  stone: { from: "2026-09" },
  robbin: { from: "2026-07", to: "2026-09" },
  "amigo-tech": { from: "2024-09", to: "2026-05" },
  ufpe: { from: "2023-01" },
};

/**
 * A run of prose. `{ slug }` is a link to that entry's page, with its logo;
 * `{ post, text }` links to one of my articles; `{ b }` is a figure worth
 * reading at a glance, set in ink.
 */
export type Rich = (string | { slug: string } | { post: string; text: string } | { b: string })[];

type Copy = {
  role: string;
  /** The bio: short paragraphs naming every company and school with a link. */
  intro: Rich[];
  findMe: { on: string; or: string; copied: string; copy: string };
  onSite: {
    title: string;
    items: { to: "/work" | "/writing" | "/ufpe"; letter: string; label: string; desc: string }[];
  };
  lists: { work: string; school: string; writing: string };
  work: { title: string; intro: string };
  writing: {
    title: string;
    intro: string;
    original: string;
    minRead: (minutes: number) => string;
    langName: Record<Lang, string>;
  };
  /** Tag on the stint that is still going. */
  now: string;
  back: string;
  next: string;
  /** Back link on an entry page. */
  backWork: string;
  backWriting: string;
  visit: string;
  figures: string;
  news: string;
  notFound: { title: string; body: string; home: string };
  theme: { light: string; dark: string };
  entries: Entry[];
};

export const copy: Record<Lang, Copy> = {
  en: {
    role: "Software Engineer",
    intro: [
      [
        "Software engineer at ",
        { slug: "stone" },
        ", where I built the queue that ingests telemetry from ",
        { b: "5M card machines" },
        ", about ",
        { b: "12M events a day" },
        ".",
      ],
      [
        "Before that, I led the fintech squad at ",
        { slug: "amigo-tech" },
        ", on a platform processing ",
        { b: "R$60M+ a month" },
        ", and at ",
        { slug: "robbin" },
        " helped cut payment reprocessing from an hour to ",
        { b: "under 2 minutes" },
        ". I study computer technology at ",
        { slug: "ufpe" },
        ".",
      ],
    ],
    findMe: { on: "Find me on", or: "or", copied: "Copied to clipboard", copy: "Copy email" },
    onSite: {
      title: "On this site",
      items: [
        { to: "/work", letter: "W", label: "Work", desc: "Where I've built things, and what" },
        {
          to: "/writing",
          letter: "A",
          label: "Articles",
          desc: "Notes on cloud costs, APIs and mobile",
        },
        { to: "/ufpe", letter: "S", label: "School", desc: "Computer science at UFPE" },
      ],
    },
    lists: { work: "Work", school: "School", writing: "Writing" },
    work: {
      title: "Work",
      intro:
        "Payments, credit and the infrastructure under them. Pick a place to see what I did there.",
    },
    writing: {
      title: "Articles",
      intro: "Things I've learned the slow way, written down so you don't have to.",
      original: "First published on Medium",
      minRead: (minutes) => `${minutes} min read`,
      langName: { en: "English", pt: "Portuguese" },
    },
    now: "Now",
    back: "Mateus",
    next: "Next",
    backWork: "Work",
    backWriting: "Articles",
    visit: "Visit",
    figures: "In numbers",
    news: "In the news",
    notFound: {
      title: "Nothing here",
      body: "This page doesn't exist. It may have moved, or the link has a typo.",
      home: "Go to the home page",
    },
    theme: { light: "Switch to light theme", dark: "Switch to dark theme" },
    entries: [
      {
        slug: "stone",
        kind: "work",
        name: "Stone",
        years: "2026 –",
        site: "https://www.stone.com.br",
        blurb:
          "One of Brazil's largest payment acquirers — payments, banking and credit for merchants.",
        image: {
          src: "/images/stone.webp",
          alt: "Stone's card machine",
          fit: "contain",
          backdrop: "#0b4a32",
        },
        news: [
          {
            title: "Retail grew 6.3% in Q3, according to the Stone Retail Index",
            source: "Poder360",
            date: "2026-10-13",
            url: "https://www.poder360.com.br/poder-economia/varejo-sobe-63-no-3o-trimestre-ante-2025-diz-stone/",
          },
          {
            title: "Adjusted net income of R$549.1M in Q1, up 3.5% year on year",
            source: "InfoMoney",
            date: "2026-05-14",
            url: "https://www.infomoney.com.br/mercados/stone-stoc34-resultados-primeiro-trimestre-2026/",
          },
        ],
        story: [
          "At Stone, one of Brazil's largest payment acquirers, I built the queue that ingests telemetry from the card machines: 5 million payment terminals, about 12 million events a day.",
          "Keeping it correct while consumers crash, messages are retried and traffic spikes showed me that my hardest problems are open questions: how should a distributed system stay consistent and available when parts of it fail or slow down? I want to study this as research at EPFL.",
        ],
        roles: [
          {
            title: "Software Engineer",
            period: "Sep 2026 – present",
            bullets: [
              "Built the queue that ingests telemetry from Stone's card machines: 5M payment terminals, ~12M events a day.",
              "Kept it correct through consumer crashes, message retries and traffic spikes.",
            ],
          },
        ],
        figures: [
          { value: "5M", label: "payment terminals sending telemetry" },
          { value: "~12M", label: "events ingested a day" },
        ],
      },
      {
        slug: "robbin",
        kind: "work",
        name: "Robbin",
        years: "2026",
        site: "https://robbin.com.br",
        blurb: "Private-label B2B credit infrastructure for industries and distributors.",
        image: { src: "/images/robbin.webp", alt: "The Robbin logo over clouds", fit: "cover" },
        news: [
          {
            title: "Launches a credit MCP that brings credit limits into Claude and ChatGPT",
            source: "Mundo das Fintechs",
            date: "2026-10-26",
            url: "https://mundodasfintechs.com/robbin-mcp-credito-claude-chatgpt-leonardo-moura-fidc-100-milhoes.html",
          },
          {
            title: "Raises US$108M to digitise B2B credit",
            source: "Startupi",
            date: "2026-05-22",
            url: "https://startupi.com.br/robbin-capta-us-108-milhoes/",
          },
        ],
        story: [
          "Robbin lets industries and distributors offer credit under their own brand. My time there was short and dense, and most of it went into taking developers out of loops they never needed to be in.",
        ],
        roles: [
          {
            title: "Software Engineer",
            period: "Jul – Sep 2026",
            bullets: [
              "Helped build an agentic Slack tool for payment reprocessing: from 30–60 min with a developer to under 2 min, run by ops alone.",
              "Scoped a 50%+ cut in AWS spend (~R$30k a year) via S3 log retention and right-sized ECS.",
              "Moved database migrations into CI/CD, removing 70%+ of manual AWS work.",
            ],
          },
        ],
        figures: [
          { value: "< 2 min", label: "payment reprocessing, down from 30–60 min" },
          { value: "−50%", label: "projected AWS spend, about R$30k a year" },
          { value: "−70%", label: "manual migration work" },
        ],
      },
      {
        slug: "amigo-tech",
        kind: "work",
        name: "Amigo Tech",
        years: "2024 – 2026",
        site: "https://amigotech.com.br",
        blurb: "Software and payments for clinics and healthcare professionals.",
        image: {
          src: "/images/amigo-tech.webp",
          alt: "The Amigo Pay card machine taking a payment",
          fit: "contain",
          backdrop: "#e6f0fd",
        },
        news: [
          {
            title: "Raises R$160M from Riverwood Capital to launch its fintech",
            source: "Exame",
            date: "2024-08-01",
            url: "https://exame.com/bussola/com-aporte-de-r-160-mi-amigo-tech-quer-ser-o-proximo-unicornio-da-saude-ou-melhor-o-proximo-bode/",
          },
          {
            title: "Riverwood injects capital into Brazilian healthtech",
            source: "Latin Lawyer",
            date: "2024-02-02",
            url: "https://latinlawyer.com/article/riverwood-injects-capital-brazilian-healthtech",
          },
        ],
        story: [
          "Amigo Pay is the payments side of Amigo's clinic software. I joined as an engineer and ended up leading its fintech squad.",
        ],
        roles: [
          {
            title: "Team Leader",
            period: "Sep 2025 – May 2026",
            bullets: [
              "Led the fintech squad: technical decisions, planning and mentoring through reviews and 1:1s.",
              "Launched a partner checkout API (Pix and card installments) with rate limiting. Projected +30% revenue.",
              "Cut boleto generation from 2+ minutes to 100ms with async installments.",
              "Built the Pix dispute (MED) system in one week, a Central Bank requirement touching 75% of transactions.",
            ],
          },
          {
            title: "Software Engineer",
            period: "Sep 2024 – May 2026",
            bullets: [
              "Evolved Amigo Pay in NestJS and Go, on a platform with 100M+ in TPV.",
              "Took an accounts-receivable query from 13s to 150ms (~85x) in PostgreSQL.",
              "Built the OTP API that guards R$35M+ a month in payment operations.",
            ],
          },
        ],
        figures: [
          { value: "R$60M+", label: "processed every month" },
          { value: "13s → 150ms", label: "accounts-receivable query" },
          { value: "2 min → 100ms", label: "boleto generation" },
          { value: "R$35M+", label: "a month behind the OTP layer" },
          { value: "1 week", label: "to ship the Pix dispute system" },
        ],
      },
      {
        slug: "ufpe",
        kind: "school",
        name: "UFPE",
        years: "2023 – 2026",
        site: "https://portal.cin.ufpe.br",
        blurb:
          "Centro de Informática — one of the leading computer science schools in Latin America.",
        story: [
          "I study computer technology at CIn, UFPE's computer science centre. Algorithms, data structures, operating systems, systems architecture, databases and AI.",
          "Since 2023 I've been a teaching assistant for algorithms & data structures and programming logic, helping students with problem solving, complexity analysis and computational thinking.",
        ],
      },
    ],
  },

  pt: {
    role: "Engenheiro de Software",
    intro: [
      [
        "Engenheiro de software na ",
        { slug: "stone" },
        ", onde construí a fila que ingere a telemetria de ",
        { b: "5M de maquininhas" },
        ", cerca de ",
        { b: "12M de eventos por dia" },
        ".",
      ],
      [
        "Antes, liderei o squad de fintech da ",
        { slug: "amigo-tech" },
        ", numa plataforma que processa ",
        { b: "R$60M+ por mês" },
        ", e na ",
        { slug: "robbin" },
        " ajudei a levar o reprocessamento de pagamentos de uma hora para ",
        { b: "menos de 2 minutos" },
        ". Estudo tecnologia da computação na ",
        { slug: "ufpe" },
        ".",
      ],
    ],
    findMe: { on: "Me encontre no", or: "ou", copied: "Copiado", copy: "Copiar email" },
    onSite: {
      title: "Neste site",
      items: [
        { to: "/work", letter: "T", label: "Trabalho", desc: "Onde construí coisas, e o quê" },
        {
          to: "/writing",
          letter: "A",
          label: "Artigos",
          desc: "Notas sobre custos na nuvem, APIs e mobile",
        },
        { to: "/ufpe", letter: "E", label: "Estudo", desc: "Computação na UFPE" },
      ],
    },
    lists: { work: "Trabalho", school: "Estudo", writing: "Escrita" },
    work: {
      title: "Trabalho",
      intro:
        "Pagamentos, crédito e a infraestrutura por baixo deles. Escolha um lugar para ver o que fiz lá.",
    },
    writing: {
      title: "Artigos",
      intro: "Coisas que aprendi do jeito difícil, escritas para você não precisar.",
      original: "Publicado originalmente no Medium",
      minRead: (minutes) => `${minutes} min de leitura`,
      langName: { en: "Inglês", pt: "Português" },
    },
    now: "Atual",
    back: "Mateus",
    next: "Próximo",
    backWork: "Trabalho",
    backWriting: "Artigos",
    visit: "Visitar",
    figures: "Em números",
    news: "Na mídia",
    notFound: {
      title: "Nada por aqui",
      body: "Essa página não existe. Ela pode ter mudado de lugar, ou o link tem um erro de digitação.",
      home: "Ir para a página inicial",
    },
    theme: { light: "Mudar para o tema claro", dark: "Mudar para o tema escuro" },
    entries: [
      {
        slug: "stone",
        kind: "work",
        name: "Stone",
        years: "2026 –",
        site: "https://www.stone.com.br",
        blurb:
          "Uma das maiores credenciadoras do Brasil — pagamentos, conta PJ e crédito para quem empreende.",
        image: {
          src: "/images/stone.webp",
          alt: "A maquininha da Stone",
          fit: "contain",
          backdrop: "#0b4a32",
        },
        news: [
          {
            title: "Varejo sobe 6,3% no 3º trimestre, segundo o Índice do Varejo Stone",
            source: "Poder360",
            date: "2026-10-13",
            url: "https://www.poder360.com.br/poder-economia/varejo-sobe-63-no-3o-trimestre-ante-2025-diz-stone/",
          },
          {
            title: "Lucro líquido ajustado de R$ 549,1 milhões no 1º trimestre, alta de 3,5%",
            source: "InfoMoney",
            date: "2026-05-14",
            url: "https://www.infomoney.com.br/mercados/stone-stoc34-resultados-primeiro-trimestre-2026/",
          },
        ],
        story: [
          "Na Stone, uma das maiores credenciadoras de pagamento do Brasil, construí a fila que ingere a telemetria das maquininhas: 5 milhões de terminais de pagamento, cerca de 12 milhões de eventos por dia.",
          "Mantê-la correta enquanto consumidores caem, mensagens são reprocessadas e o tráfego dá picos me mostrou que meus problemas mais difíceis são perguntas em aberto: como um sistema distribuído deve continuar consistente e disponível quando partes dele falham ou ficam lentas? Quero estudar isso como pesquisa na EPFL.",
        ],
        roles: [
          {
            title: "Engenheiro de Software",
            period: "set 2026 – atual",
            bullets: [
              "Construí a fila que ingere a telemetria das maquininhas da Stone: 5M de terminais de pagamento, ~12M de eventos por dia.",
              "Mantive a fila correta diante de quedas de consumidores, reprocessamento de mensagens e picos de tráfego.",
            ],
          },
        ],
        figures: [
          { value: "5M", label: "terminais de pagamento enviando telemetria" },
          { value: "~12M", label: "eventos ingeridos por dia" },
        ],
      },
      {
        slug: "robbin",
        kind: "work",
        name: "Robbin",
        years: "2026",
        site: "https://robbin.com.br",
        blurb: "Infraestrutura de crédito private label para indústrias e distribuidores.",
        image: { src: "/images/robbin.webp", alt: "O logo da Robbin sobre nuvens", fit: "cover" },
        news: [
          {
            title: "Lança MCP que entrega limite de crédito dentro do Claude e do ChatGPT",
            source: "Mundo das Fintechs",
            date: "2026-10-26",
            url: "https://mundodasfintechs.com/robbin-mcp-credito-claude-chatgpt-leonardo-moura-fidc-100-milhoes.html",
          },
          {
            title: "Capta US$ 108 milhões para digitalizar o crédito B2B",
            source: "Startupi",
            date: "2026-05-22",
            url: "https://startupi.com.br/robbin-capta-us-108-milhoes/",
          },
        ],
        story: [
          "A Robbin permite que indústrias e distribuidores ofereçam crédito com a própria marca. Fiquei pouco tempo, mas foi intenso — e a maior parte dele foi tirando desenvolvedores de processos dos quais eles nunca precisaram participar.",
        ],
        roles: [
          {
            title: "Engenheiro de Software",
            period: "jul – set 2026",
            bullets: [
              "Ajudei a construir uma tool agêntica no Slack para reprocessar pagamentos: de 30–60 min com um dev para menos de 2 min, feito pelo operacional sozinho.",
              "Mapeei um corte de 50%+ nos custos da AWS (~R$30 mil por ano) com retenção de logs no S3 e ajuste do ECS.",
              "Levei as migrations de banco para o CI/CD, eliminando 70%+ do trabalho manual na AWS.",
            ],
          },
        ],
        figures: [
          { value: "< 2 min", label: "reprocessamento de pagamento, antes 30–60 min" },
          { value: "−50%", label: "gasto projetado na AWS, cerca de R$30 mil por ano" },
          { value: "−70%", label: "trabalho manual com migrations" },
        ],
      },
      {
        slug: "amigo-tech",
        kind: "work",
        name: "Amigo Tech",
        years: "2024 – 2026",
        site: "https://amigotech.com.br",
        blurb: "Software e pagamentos para clínicas e profissionais de saúde.",
        image: {
          src: "/images/amigo-tech.webp",
          alt: "A maquininha do Amigo Pay recebendo um pagamento",
          fit: "contain",
          backdrop: "#e6f0fd",
        },
        news: [
          {
            title: "Recebe R$ 160 milhões da Riverwood para lançar sua fintech",
            source: "Exame",
            date: "2024-08-01",
            url: "https://exame.com/bussola/com-aporte-de-r-160-mi-amigo-tech-quer-ser-o-proximo-unicornio-da-saude-ou-melhor-o-proximo-bode/",
          },
          {
            title: "Riverwood investe em healthtech brasileira",
            source: "Latin Lawyer",
            date: "2024-02-02",
            url: "https://latinlawyer.com/article/riverwood-injects-capital-brazilian-healthtech",
          },
        ],
        story: [
          "O Amigo Pay é o lado de pagamentos do software de clínicas da Amigo. Entrei como engenheiro e acabei liderando a squad de fintech.",
        ],
        roles: [
          {
            title: "Team Leader",
            period: "set 2025 – mai 2026",
            bullets: [
              "Liderei a squad de fintech: decisões técnicas, planejamento e mentoria via code review e 1:1s.",
              "Lancei uma API de checkout para parceiros (Pix e cartão parcelado) com rate limiting. Receita projetada de +30%.",
              "Reduzi a geração de boleto de 2+ minutos para 100ms com parcelas assíncronas.",
              "Construí o sistema de MED (contestação de Pix) em uma semana, exigência do Bacen que afeta 75% das transações.",
            ],
          },
          {
            title: "Engenheiro de Software",
            period: "set 2024 – mai 2026",
            bullets: [
              "Evoluí o Amigo Pay em NestJS e Go, numa plataforma com 100M+ de TPV.",
              "Levei uma consulta de contas a receber de 13s para 150ms (~85x) no PostgreSQL.",
              "Construí a API de OTP que protege R$35M+ por mês em operações de pagamento.",
            ],
          },
        ],
        figures: [
          { value: "R$60M+", label: "processados por mês" },
          { value: "13s → 150ms", label: "consulta de contas a receber" },
          { value: "2 min → 100ms", label: "geração de boleto" },
          { value: "R$35M+", label: "por mês protegidos pela camada de OTP" },
          { value: "1 semana", label: "para entregar o sistema de MED" },
        ],
      },
      {
        slug: "ufpe",
        kind: "school",
        name: "UFPE",
        years: "2023 – 2026",
        site: "https://portal.cin.ufpe.br",
        blurb:
          "Centro de Informática — uma das principais escolas de computação da América Latina.",
        story: [
          "Estudo tecnologia da computação no CIn, o centro de computação da UFPE. Algoritmos, estruturas de dados, sistemas operacionais, arquitetura de sistemas, bancos de dados e IA.",
          "Desde 2023 sou monitor de algoritmos & estruturas de dados e lógica de programação, ajudando a turma com resolução de problemas, análise de complexidade e pensamento computacional.",
        ],
      },
    ],
  },
};
