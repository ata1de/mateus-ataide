import type { Post } from "./types";

export const awsStagingMoneyLeaks: Post = {
  slug: "aws-staging-money-leaks",
  lang: "en",
  title: "Where AWS Staging Money Leaks",
  summary:
    "The biggest cost drivers in a ~$4,000/month AWS staging environment, how to spot each one in minutes, and the commands to confirm them before cutting.",
  date: "2026-08-21",
  tags: ["finops", "devops", "aws-cost-optimization", "aws", "cloud-computing"],
  medium: "https://medium.com/@mateusataide05/where-aws-staging-money-leaks-e3f43f64734b",
  blocks: [
    { type: "img", src: "/writing/aws-staging-money-leaks/1.gif", alt: "" },
    {
      type: "p",
      html: "Most high AWS bills don’t come from what you actively use, they come from what stays running when nobody is using it.",
    },
    {
      type: "p",
      html: "After auditing a staging environment that was costing <strong>~$4,000/month</strong>, the same culprits kept appearing: compute running overnight, network gateways charging per byte, logs retained forever, and duplicated resources.",
    },
    {
      type: "p",
      html: "This post breaks down the biggest cost drivers, how to identify each one in minutes, and ready-to-run commands to confirm the problem before cutting anything.",
    },
    {
      type: "p",
      html: "The same principles apply to both staging and production; only the aggressiveness of the changes should differ.",
    },
    { type: "h2", html: "First: Find Where the Money Goes" },
    { type: "h3", html: "Cost Explorer Grouped by Usage Type" },
    { type: "p", html: "<strong>AWS path to visualize costs:</strong>" },
    { type: "ul", items: ["Billing and Cost Explorer"] },
    { type: "p", html: "Don’t guess, group the costs." },
    {
      type: "p",
      html: "In Cost Explorer, change <strong>Group by</strong> to Usage Type and the granularity to <strong>Daily</strong>. Within 30 seconds, you can identify the top 10 items that account for roughly 70% of the bill. This is your treasure map.",
    },
    { type: "p", html: "From the command line, you can get the same view:" },
    {
      type: "code",
      code: "aws ce get-cost-and-usage \\\n  --time-period Start=2026-07-01,End=2026-08-01 \\\n  --granularity MONTHLY --metrics UnblendedCost \\\n  --group-by Type=DIMENSION,Key=USAGE_TYPE \\\n  --query 'ResultsByTime[].Groups[] | sort_by(@, &Metrics.UnblendedCost.Amount) | reverse(@)[:10]' \\\n  --output table",
    },
    {
      type: "p",
      html: "<strong>Rule of thumb:</strong> items measured in <em>Hours</em> (Fargate-vCPU-Hours, VpcEndpoint-Hours) are costs driven by how long resources remain running — making them targets for scheduling or consolidation.",
    },
    {
      type: "p",
      html: "Items measured in <em>Bytes</em> (NatGateway-Bytes) are traffic costs — making them targets for changing the network path.",
    },
    { type: "h2", html: "1. Compute Running 24/7 — The Biggest Waste" },
    { type: "h3", html: "Turn Off What Nobody Uses Overnight" },
    {
      type: "p",
      html: "A week has <strong>168 hours</strong>. Staging environments are often actively used for only ~50 of them.",
    },
    {
      type: "p",
      html: "Fargate, RDS, queues, and search services can all generate costs simply by remaining active.",
    },
    {
      type: "p",
      html: "A scheduler using <strong>EventBridge + Lambda</strong> that shuts resources down at 8 PM, starts them again at 8 AM, and keeps them off during weekends can cut <strong>60–70% of compute costs</strong> without meaningful impact on a typical staging environment.",
    },
    {
      type: "ul",
      items: [
        "Check how many tasks are still running overnight: <strong>CloudWatch → ECS → RunningTaskCount</strong>.",
        "If it doesn’t drop to zero overnight, there are probably resources that don’t need to stay running.",
      ],
    },
    {
      type: "code",
      code: "# Tasks running per service (find what isn't shutting down)\naws ecs list-services --cluster <CLUSTER> --output text \\\n  | xargs -n1 -I{} aws ecs describe-services \\\n      --cluster <CLUSTER> --services {} \\\n      --query 'services[].[serviceName,desiredCount,runningCount]' --output table",
    },
    { type: "h2", html: "2. NAT Gateway: The Invisible Toll" },
    { type: "h3", html: "Internet Traffic You May Not Need" },
    {
      type: "p",
      html: "A NAT Gateway charges <strong>both for being provisioned and for the bytes processed through it</strong>.",
    },
    {
      type: "p",
      html: "Containers pulling the same Docker image and packages every time they start can silently generate hundreds of dollars in network costs.",
    },
    {
      type: "ul",
      items: [
        "<strong>S3 and DynamoDB Gateway VPC Endpoints</strong> are free. Adding them immediately removes eligible traffic from the NAT Gateway path.",
        "In staging, a <strong>NAT Instance</strong>, such as a t4g.nano, can sometimes replace a managed NAT Gateway at a much lower cost.",
      ],
    },
    {
      type: "code",
      code: "# Do S3/DynamoDB free Gateway Endpoints already exist?\naws ec2 describe-vpc-endpoints \\\n  --filters \"Name=vpc-endpoint-type,Values=Gateway\" \\\n  --query 'VpcEndpoints[].{Service:ServiceName,State:State}' --output table",
    },
    {
      type: "p",
      html: "To identify the source of the traffic, enable <strong>VPC Flow Logs</strong> for a few days. They can show which resources are generating the traffic and where the bytes are going.",
    },
    { type: "h2", html: "3. CloudWatch Logs That Live Forever" },
    { type: "h3", html: "“Never Expire” Retention Adds Up Forever" },
    {
      type: "p",
      html: "A log group created without a retention policy keeps its logs indefinitely — and you pay to store them.",
    },
    { type: "p", html: "It’s common to find hundreds of GB accumulated this way." },
    { type: "p", html: "Use the following command to understand the size of the problem:" },
    {
      type: "code",
      code: 'aws logs describe-log-groups --output json \\\n  | jq -r \'[ .logGroups[] | select(.retentionInDays==null) ] as $i\n    | "Groups without expiration: \\($i|length)",\n      "Total GB: \\(($i|map(.storedBytes)|add)/1073741824|floor)",\n      ( $i|sort_by(-.storedBytes)[:15][]\n        | "\\((.storedBytes/1048576|floor)) MB\\t\\(.logGroupName)" )\'',
    },
    {
      type: "ul",
      items: [
        "<strong>Staging:</strong> 3–7 days of retention is usually enough.",
        "<strong>Production:</strong> align retention with your compliance requirements, such as 30 or 90 days, but rarely “forever.”",
        "It may also be worth evaluating whether <strong>detailed Container Insights</strong> is necessary in staging, since it can generate a significant amount of paid custom telemetry.",
      ],
    },
    { type: "h2", html: "Not All Logs Have the Same Value" },
    { type: "p", html: "It’s important to distinguish between different types of logs:" },
    {
      type: "ul",
      items: [
        "<strong>Low-value logs</strong> — Datadog connections, instance health checks, routine noise, or other events that can safely expire.",
        "<strong>Auditable logs</strong> — Important application flows and events that may be needed for debugging, investigation, or compliance.",
      ],
    },
    { type: "p", html: "The goal shouldn’t simply be <strong>“delete logs faster.”</strong>" },
    {
      type: "p",
      html: "Instead, the better approach is to <strong>classify logs by value</strong>, then apply different retention policies:",
    },
    {
      type: "quote",
      html: "<em>Low-value logs → short retention<br/>Important logs → longer retention or archival</em>",
    },
    { type: "h2", html: "3.1 Smart Solution: Archive Logs to S3 Before They Expire" },
    { type: "h3", html: "Short Retention Without Losing Historical Data" },
    { type: "p", html: "<strong>Recommended approach</strong>" },
    {
      type: "p",
      html: "Instead of keeping logs indefinitely in CloudWatch, keep <strong>3–7 days</strong> there and periodically archive older logs to S3.",
    },
    { type: "p", html: "Architecture:" },
    {
      type: "p",
      html: "<strong>EventBridge Scheduler → Lambda → CloudWatch Logs → S3 → Glacier</strong>",
    },
    {
      type: "ul",
      items: [
        "EventBridge triggers the Lambda every 6–12 hours.",
        "Lambda exports only new logs from CloudWatch to S3.",
        "S3 Lifecycle moves older logs to Glacier and eventually expires them.",
        "<strong>Athena</strong> can query historical logs directly from S3 when needed.",
      ],
    },
    {
      type: "p",
      html: "This keeps staging logs available for debugging while significantly reducing CloudWatch storage costs.",
    },
    { type: "p", html: "For existing logs, use a one-time CloudWatch export:" },
    {
      type: "code",
      code: 'aws logs create-export-task \\\n  --log-group-name "/aws/ecs/my-service" \\\n  --from <START_TIMESTAMP> \\\n  --to <END_TIMESTAMP> \\\n  --destination "my-logs-bucket" \\\n  --destination-prefix "ecs/my-service"',
    },
    { type: "h2", html: "The Result" },
    { type: "img", src: "/writing/aws-staging-money-leaks/2.gif", alt: "" },
    {
      type: "p",
      html: "Your <strong>CloudWatch storage footprint drops significantly</strong>, while historical logs remain available in S3 and can still be queried through Athena whenever an audit or investigation requires them",
    },
  ],
};

export const importanciaDoSwagger: Post = {
  slug: "importancia-do-swagger",
  lang: "pt",
  title: "Importância do Swagger para o desenvolvimento de software",
  summary:
    "Por que documentar APIs com Swagger e um passo a passo para configurá-lo num projeto Express.",
  date: "2024-08-27",
  tags: ["backend", "web-development", "documentation", "swagger", "technology"],
  medium:
    "https://medium.com/@mateusataide05/import%C3%A2ncia-do-swagger-para-o-desenvolvimento-de-software-b4b10d29a4b8",
  blocks: [
    {
      type: "img",
      src: "/writing/importancia-do-swagger/1.png",
      alt: "Swagger UI listing the CRUD endpoints of an Order entity",
    },
    {
      type: "p",
      html: "O Swagger é uma ferramenta poderosa no desenvolvimento de APIs que permite a criação de documentação interativa e automática para APIs RESTful. Sua importância reside na capacidade de fornecer uma interface clara e padronizada para desenvolvedores, e até clientes, visualizarem, testarem e entenderem as funcionalidades expostas por uma API, sem a necessidade de ler diretamente o código. Com o Swagger, a comunicação entre diferentes partes do projeto é facilitada, garantindo que todos estejam na mesma página em relação às especificações e ao comportamento esperado da API.",
    },
    {
      type: "p",
      html: "Além disso, o Swagger oferece suporte à validação de entrada e saída de dados, tornando a API mais robusta e menos propensa a erros. Ele também permite a execução de testes diretamente pela interface web, o que agiliza o desenvolvimento e a correção de bugs. Em resumo, o uso do Swagger melhora a produtividade, a colaboração e a qualidade do software desenvolvido.",
    },
    { type: "p", html: "<strong>Benefícios do Swagger:</strong>" },
    {
      type: "ul",
      items: [
        {
          html: "<strong>Documentação interativa e intuitiva:</strong>",
          items: [
            "Descrever a capacidade do Swagger de gerar documentação interativa e fácil de navegar, com exemplos de requisições e respostas.",
            "Mencionar a possibilidade de testar a API diretamente a partir da documentação.",
          ],
        },
        {
          html: "<strong>Geração automática de código:</strong>",
          items: [
            "Explicar como o Swagger permite gerar automaticamente código em diversas linguagens de programação, facilitando a criação de clientes para a API.",
          ],
        },
        {
          html: "<strong>Padronização e consistência:</strong>",
          items: [
            "Destacar a importância da padronização na documentação de APIs e como o Swagger contribui para isso.",
            "Mencionar a possibilidade de validar a especificação da API para garantir a sua conformidade.",
          ],
        },
        {
          html: "<strong>Integração com diversas ferramentas:</strong>",
          items: [
            "Apresentar a compatibilidade do Swagger com diversas ferramentas e frameworks populares, como Postman, Spring, Node.js, etc.",
          ],
        },
      ],
    },
    { type: "h2", html: "Exemplos de Tutoriais sobre Implementação" },
    { type: "lead", html: "Implementação de Swagger no Express" },
    { type: "h3", html: "1. Instalar as dependências necessárias" },
    {
      type: "p",
      html: "Execute o comando abaixo para instalar as bibliotecas que permitirão a integração do Swagger ao seu projeto Express.",
    },
    { type: "code", code: "npm install swagger-ui-express swagger-jsdoc" },
    { type: "h3", html: "2. Criar o arquivo de configuração <code>SwaggerOptions.ts</code>" },
    {
      type: "p",
      html: "Crie um arquivo <code>SwaggerOptions.ts</code> na pasta <code>config</code> do seu projeto para definir as configurações do Swagger. Este arquivo irá configurar o Swagger para gerar a documentação da API com base nas rotas e nos arquivos de especificação.",
    },
    {
      type: "code",
      code: "import swaggerJSDoc from 'swagger-jsdoc';\nimport swaggerUi from 'swagger-ui-express';\n\nconst swaggerDefinition = {\n  openapi: '3.0.0',\n  info: {\n    title: 'Libertas API',\n    version: '1.0.0',\n    description: 'API para o projeto Libertas',\n  },\n  servers: [\n    {\n      url: 'http://localhost:3333',\n      description: 'Servidor local',\n    },\n  ],\n};\n\nconst options = {\n  definition: swaggerDefinition,\n  apis: ['./src/routes.ts', './src/docs/*.ts'], // Certifique-se de que esses caminhos estão corretos\n};\n\nconst swaggerSpec = swaggerJSDoc(options);\n\nexport { swaggerSpec, swaggerUi };",
    },
    { type: "p", html: "<strong>Explicação do Código:</strong>" },
    {
      type: "ul",
      items: [
        "<strong>swaggerDefinition:</strong> Define as informações básicas da API, como título, versão, descrição, e os servidores onde a API pode ser acessada.",
        "<strong>options:</strong> Especifica as configurações do Swagger, incluindo o caminho para os arquivos de rotas e documentações.",
        "<strong>swaggerSpec:</strong> Gera a especificação do Swagger com base nas definições e nas rotas fornecidas.",
      ],
    },
    { type: "h3", html: "3. Criar a rota para visualizar o Swagger" },
    {
      type: "p",
      html: "No arquivo <code>server.ts</code>, adicione a seguinte linha para configurar a rota onde a documentação gerada pelo Swagger estará disponível.",
    },
    {
      type: "code",
      code: "import { swaggerUi, swaggerSpec } from './config/SwaggerOptions';\n\napp.use('/documentation', swaggerUi.serve, swaggerUi.setup(swaggerSpec));",
    },
    {
      type: "p",
      html: "Agora, ao rodar o servidor, você poderá acessar a documentação da API em <code>http://localhost:3333/documentation</code>.",
    },
    { type: "h3", html: "4. Criar um arquivo para cada rota com as especificações do Swagger" },
    {
      type: "p",
      html: "Para que o Swagger gere corretamente a documentação, é necessário criar um arquivo para cada rota, detalhando seu funcionamento e as informações que devem ser exibidas na documentação.",
    },
    { type: "p", html: "Exemplo de arquivo de rota (<code>src/routes.ts</code>):" },
    {
      type: "code",
      code: "import express from 'express';\n\nconst router = express.Router();\n\n/**\n * @swagger\n * /users:\n *   get:\n *     summary: Retorna a lista de usuários\n *     responses:\n *       200:\n *         description: Lista de usuários\n *         content:\n *           application/json:\n *             schema:\n *               type: array\n *               items:\n *                 type: object\n *                 properties:\n *                   id:\n *                     type: integer\n *                     example: 1\n *                   name:\n *                     type: string\n *                     example: John Doe\n */\nrouter.get('/users', (req, res) => {\n  res.json([{ id: 1, name: 'John Doe' }]);\n});\n\nexport default router;",
    },
  ],
};

export const reactNativeNativewindRebuilding: Post = {
  slug: "react-native-nativewind-rebuilding",
  lang: "pt",
  title:
    "Saiba como resolver o erro padrão de iniciante no react native — “V4 tailwindcss(native) rebuilding… all time”",
  summary:
    "O erro de “rebuilding” infinito do Nativewind v4 no React Native, e a causa mais comum.",
  date: "2024-07-17",
  tags: [
    "mobile-app-development",
    "error-code",
    "front-end-development",
    "react-native",
    "nativewind",
  ],
  medium:
    "https://medium.com/@mateusataide05/saiba-como-resolver-o-erro-padr%C3%A3o-de-iniciante-no-react-native-v4-tailwindcss-native-433b07fb7413",
  blocks: [
    {
      type: "img",
      src: "/writing/react-native-nativewind-rebuilding/1.png",
      alt: "Illustration of an error dialog",
    },
    {
      type: "p",
      html: "Esse erro é bastante comum ao aspirante desenvolvedor que vai alugar tempo e determinação no estudo do desenvolvimento mobile, em específico ao <strong>React Native</strong>.",
    },
    {
      type: "p",
      html: "Inicialmente, o <strong>React Native</strong> é um framework de código aberto, desenvolvido pelo <strong>Meta Plataform</strong>, que possibilita a criação de aplicações mobiles em diferentes plataformas (<strong>IOS</strong> e <strong>Android</strong>) o que o torna nativo.",
    },
    {
      type: "p",
      html: 'Já relacionado ao erro que encontramos, ele vem de origem quando tentamos instalar o <strong>Nativewind</strong>, framework baseado no <strong>Tailwind</strong>, para a estilização do mobile. Se você tentou instalar e encontrou algum erro relacionado as configurações indico seguir o passo a passo detalhado a própria documentação do Nativewind: <a href="https://www.nativewind.dev/v4/overview">(https://www.nativewind.dev/v4/overview)</a>',
    },
    { type: "h2", html: "Resolução:" },
    {
      type: "quote",
      html: "Na maior parte das vezes a razão desse erro acontecer é por conta de alguma pasta no caminho da sua aplicação estar com um nome com uma formatação não adequada, por exemplo, um nome com espaço. Então, verifique os nomes das pastas que se apresentam no caminho do seu projeto, se tiver algum estranho ajeite que dará certo!",
    },
    {
      type: "img",
      src: "/writing/react-native-nativewind-rebuilding/2.png",
      alt: "A terminal path with a folder name containing a space, marked with a red arrow",
    },
    {
      type: "p",
      html: "Espero que eu tenha ajudado e obrigado a todos por terem lido até aqui!! 😉",
    },
    { type: "img", src: "/writing/react-native-nativewind-rebuilding/3.gif", alt: "" },
  ],
};
