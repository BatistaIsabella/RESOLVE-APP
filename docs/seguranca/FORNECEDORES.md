# Registro e avaliação de fornecedores

Entregável 6 – Gestão de fornecedores (itens 6.1, 6.2 e 6.8). Este arquivo é o registro de cada fornecedor, com os dados que recebe, o país onde os guarda e o resultado da avaliação pelos critérios do item 6.2. Deve ser refletido no mapeamento do item 3.1 e na Política de Privacidade do item 3.5 do Entregável 3.

Legenda da avaliação: **Sim**, **Não**, **A confirmar** (verificar no painel ou na documentação do fornecedor e atualizar a linha). Nenhuma linha foi preenchida sem verificação: o que não foi conferido fica como "A confirmar".

## Inventário

| Fornecedor | Uso | Criticidade | Dados que recebe | País dos dados |
|---|---|---|---|---|
| Servidor próprio (Docker) | Os quatro serviços, PostgreSQL e Redis, pelo `backend/docker-compose.prod.yml` | Alta | Usuários e ocorrências (banco em volume Docker na mesma máquina), chaves e segredos (`.env` da máquina, fora do repositório) | A confirmar com a infra |
| Cloudflare (Tunnel) | Acesso externo ao servidor (smartcity-api.beholder.app.br), sem portas abertas | Alta | Todo o tráfego da API em texto claro, porque o HTTPS termina na Cloudflare (inclusive senhas e dados das ocorrências) | A confirmar |
| GitHub | Código e Actions | Alta | Código e secrets; o fluxo de backup está no Actions, mas ainda não roda em produção | A confirmar |
| Bucket externo do backup | Backup do banco | Alta | Dump cifrado do banco. Previsto, ainda não criado | A confirmar |
| Expo | Atualizações e notificações | Alta | Token de notificação de cada aparelho e conteúdo das notificações | A confirmar |
| Google (Gmail/SMTP) | Envio do token de recuperação de senha e caixa privacidaderesolve@gmail.com | Média | E-mail do usuário e dados enviados pelos titulares. A senha de app do SMTP fica em variável de ambiente, no `.env` do servidor | A confirmar |
| MongoDB Atlas | Análise (versão bruta) | Média | Ocorrências ainda com o e-mail do solicitante | A confirmar |
| Neon | Análise (versão tratada) | Média | Ocorrências com o e-mail pseudonimizado | A confirmar |
| Prefect | Orquestração da pipeline | Baixa | Apenas rotas da API | A confirmar |

O UptimeRobot saiu da lista: ele só mantinha os serviços acordados no plano gratuito do Render e deixou de ser necessário no servidor próprio.

## Avaliação pelos critérios do item 6.2

| Fornecedor | Criptografia (trânsito e repouso) | MFA nas contas | ISO 27001 ou SOC 2 | DPA | Exportação em formato padrão |
|---|---|---|---|---|---|
| Servidor próprio (Docker) | A confirmar (criptografia do disco) | A confirmar | Não se aplica | Não se aplica | Sim (PostgreSQL, `pg_dump`) |
| Cloudflare (Tunnel) | A confirmar | A confirmar | A confirmar | A confirmar | Não se aplica |
| GitHub | A confirmar | A confirmar | A confirmar | A confirmar | Sim (git) |
| Bucket externo do backup | A confirmar | A confirmar | A confirmar | A confirmar | Sim (objetos S3) |
| Expo | A confirmar | A confirmar | A confirmar | A confirmar | A confirmar |
| Google (Gmail/SMTP) | A confirmar | A confirmar | A confirmar | A confirmar | A confirmar |
| MongoDB Atlas | A confirmar | A confirmar | A confirmar | A confirmar | A confirmar |
| Neon | A confirmar | A confirmar | A confirmar | A confirmar | Sim (PostgreSQL) |
| Prefect | A confirmar | A confirmar | A confirmar | A confirmar | Não se aplica |

## Acesso (item 6.4)

| Fornecedor | Responsável pela conta | MFA ativo | Última revisão de acessos | Última troca de segredos |
|---|---|---|---|---|
| (preencher para cada fornecedor) | | | | |

## Dependências de software (item 6.6)

- Node.js: versões travadas em `package-lock.json` e instaladas com `npm ci` (CI e Dockerfiles).
- Imagens Docker com tag de versão exata (`node`, `redis`, `postgres`, `cloudflared`).
- `npm audit` no Quality Gate (`.github/workflows/regressao.yml`) e Dependabot (`.github/dependabot.yml`).
- Python (pipeline Prefect): este repositório não contém a pipeline nem arquivo de requisitos. No repositório onde ela estiver, fixar as versões em `requirements.txt` com `==`.
- Pendência: o app mobile (`frontend/mobile`) ainda tem vulnerabilidades altas na cadeia de ferramentas do Expo, que dependem de atualizar o SDK. No Quality Gate, o `npm audit` do mobile é por isso apenas informativo.
