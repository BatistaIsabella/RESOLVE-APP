# Entregável 6 – Gestão de fornecedores

**CESAR School · Segurança da Informação · Projeto Integrador RESOLVE**

Alunos: José Leandro, Alvaro Silva, Thays Barbosa, Icaro Leonardo, Arthur Estevão, Cecília Medeiros, Isabella Batista, Gabriel Souza, Beatriz Paredes, Melissa Vitória e Aquiles Pereira

Data de entrega: 11/12/2026

## 6. Gestão de fornecedores

### 6.1 Inventário dos fornecedores

A aplicação e o banco rodam num servidor próprio, mas o RESOLVE depende de serviços de terceiros para o acesso externo, o código, as notificações, o e-mail, a análise e o backup, a maioria em planos gratuitos. A criticidade de cada fornecedor considera o que ele acessa e o impacto caso falhe ou seja comprometido.

**Servidor próprio (Docker):** Alta. Executa os quatro serviços, o PostgreSQL e o Redis pelo docker-compose de produção, e guarda as chaves e segredos num arquivo .env da máquina, fora do repositório. Por concentrar banco, aplicação e chaves, o comprometimento da máquina dá acesso a tudo de uma vez, e a perda dela leva junto a base e as chaves (item 5.3 do Entregável 5). O banco fica num volume Docker da mesma máquina, sem backup automático, o que torna necessário o fluxo de backup externo do item 5.2.

**Cloudflare (Tunnel):** Alta. Leva o tráfego da internet até o servidor pelo endereço smartcity-api.beholder.app.br, sem portas abertas na máquina. Como a conexão HTTPS termina na Cloudflare, as requisições passam por ela em texto claro antes de seguir pelo túnel, inclusive senhas e dados das ocorrências.

**GitHub (código e Actions):** Alta. Guarda o código e os secrets e executa os testes. O fluxo de backup diário também está no GitHub Actions, mas ainda não roda em produção (item 5.10 do Entregável 5). Como o repositório é público, nenhum dado ou segredo pode ficar em artefatos ou logs dos fluxos.

**Bucket externo do backup:** Alta. Destino previsto para o dump cifrado do banco (item 5.2 do Entregável 5). Ainda não foi criado, e o backup só passa a rodar quando o bucket e os secrets forem configurados.

**Expo (atualizações e notificações do app):** Alta. Publica atualizações no aplicativo e envia as notificações de mudança de status, recebendo o token de notificação de cada aparelho. Uma atualização indevida publicada por ele chegaria diretamente aos aparelhos dos usuários.

**Google (Gmail):** Média. Envia, pelo SMTP de uma conta institucional da equipe, o e-mail com o token de recuperação de senha, e por isso recebe o e-mail do usuário (item 1.5 do Entregável 1). Também recebe as solicitações dos titulares no e-mail privacidaderesolve@gmail.com (item 3.4 do Entregável 3). A senha do SMTP é uma senha de app, guardada numa variável de ambiente definida no arquivo .env do servidor, fora do repositório.

**MongoDB Atlas e Neon (análise):** Média. Recebem cópias das ocorrências pela pipeline (item 4.3 do Entregável 4). O MongoDB Atlas guarda a versão bruta, que ainda inclui o e-mail do solicitante, e o Neon recebe a versão tratada, com o e-mail pseudonimizado.

**Prefect (orquestração da pipeline):** Baixa. Acessa apenas rotas da API, sem acesso ao banco. O UptimeRobot, usado para manter os serviços acordados na fase do Render (item 4.2 do Entregável 4), deixou de ser necessário no servidor próprio.

### 6.2 Critérios de seleção

Antes de adotar um fornecedor que trate dados pessoais, a equipe deve verificar se ele oferece criptografia em trânsito e em repouso, autenticação multifator (MFA) nas contas, certificações reconhecidas (como ISO/IEC 27001 ou SOC 2), país onde os dados ficam armazenados, termo de processamento de dados (DPA) e exportação dos dados em formato padrão, para permitir a troca de fornecedor sem perda de dados. Os fornecedores já em uso foram adotados antes desses critérios e devem ser avaliados por eles, registrando o resultado no mapeamento do item 3.1 do Entregável 3.

### 6.3 Requisitos contratuais e LGPD

Hoje o projeto usa os termos padrão dos planos gratuitos. Em uma operação com órgão público, o órgão é o controlador e a equipe é a operadora (item 3.1 do Entregável 3), e os fornecedores passam a atuar como suboperadores, seguindo as instruções do controlador (art. 39 da LGPD). Nesse cenário, os contratos devem prever a finalidade do tratamento, a proibição de uso dos dados pelo fornecedor, medidas de segurança (art. 46), a exclusão dos dados ao fim do contrato e o aviso rápido de incidentes, já que o controlador tem três dias úteis para comunicar a ANPD (Resolução CD/ANPD nº 15/2024). Os contratos também devem exigir autorização prévia para que o fornecedor repasse os dados a terceiros e indicar o país onde os dados ficam armazenados, o que vale também para a máquina do servidor próprio. Quando esse país for estrangeiro, como pode ocorrer com a Cloudflare, o MongoDB Atlas e o Neon, a transferência internacional precisa de um dos mecanismos do art. 33 da LGPD, como as cláusulas-padrão contratuais aprovadas pela Resolução CD/ANPD nº 19/2024.

### 6.4 Controle de acesso

Cada integração usa credenciais próprias e com o mínimo de permissão, seguindo o item 2.6 do Entregável 2: o fluxo de backup usa um usuário de banco somente de leitura e a pipeline acessa os dados apenas pela API, ainda com um token de gestor até que seja criada a conta técnica somente de leitura prevista no item 4.8 do Entregável 4. As contas da equipe nos painéis dos fornecedores devem ter MFA, e o acesso deve ser removido quando um integrante deixar o projeto. Os segredos e tokens que ele conhecia também devem ser trocados, registrando a data de troca das chaves de criptografia conforme o item 5.3 do Entregável 5. No próprio aplicativo, a verificação em duas etapas prevista no item 1.7 do Entregável 1 foi implementada para as contas de gestor, com código de app autenticador e códigos de recuperação de uso único, e vem desligada por padrão (MFA_HABILITADO=false), sendo ligada no servidor por configuração. O segredo de cada autenticador fica cifrado no banco com a chave MFA_ENCRYPTION_KEY, que, assim como as chaves do item 5.3, deve ter cópia guardada fora do servidor: sem ela, quem ativou a verificação perde o acesso. A MFA também afeta a pipeline: se a conta de gestor que ela usa ativar a verificação, ou se a verificação passar a ser obrigatória para gestores, o login automático da pipeline deixa de funcionar, porque passa a pedir o código do autenticador. Até existir a conta técnica, essa conta de gestor deve ficar sem MFA e ter acesso restrito.

### 6.5 Minimização dos dados

Cada fornecedor deve receber apenas o necessário. A pipeline não copia a tabela de usuários e descarta as fotos na extração, mas o e-mail do solicitante, que a listagem do gestor devolve, chega à versão bruta guardada no MongoDB Atlas e só é pseudonimizado no tratamento com Pandas, antes da carga no Neon (item 4.3 do Entregável 4). Por isso, recomenda-se removê-lo já na extração. O fluxo de backup cifra o arquivo antes de ele sair do GitHub Actions, de modo que o bucket só recebe o dump cifrado.

### 6.6 Dependências de software

O projeto usa pacotes de terceiros em Node.js e Python, que podem conter vulnerabilidades (OWASP A06:2021). As versões são travadas pelos arquivos package-lock.json e instaladas com npm ci, inclusive na construção das imagens Docker, garantindo que a aplicação use exatamente as versões testadas. Travar as versões evita mudanças inesperadas, mas não corrige vulnerabilidades já conhecidas; por isso, o Quality Gate do item 4.7 do Entregável 4 passou a executar o npm audit no aplicativo mobile, no backend e no frontend web, sinalizando vulnerabilidades altas ou críticas. No backend e no frontend web, uma vulnerabilidade alta ou crítica reprova o Quality Gate; no aplicativo mobile, o resultado é por enquanto apenas informativo, porque as vulnerabilidades restantes dependem da atualização da versão do SDK do Expo. O Dependabot verifica semanalmente as dependências npm, as imagens Docker e as GitHub Actions. No aplicativo mobile, os pacotes do Expo são atualizados em grupo, para manter a compatibilidade com a versão do SDK. As imagens base dos contêineres Docker, que também são componentes de terceiros, passaram a usar versões fixas, e as dependências Python da pipeline devem ser fixadas da mesma forma, em arquivo de requisitos com versões exatas.

### 6.7 Monitoramento e saída de fornecedores

A disponibilidade é acompanhada pelo endpoint /health do Gateway e, quando o backup estiver ativo, pelos alertas do fluxo de backup. Esses sinais mostram falhas dos próprios serviços, mas não os incidentes dos fornecedores, por isso a equipe deve acompanhar também as páginas de status e os avisos de segurança de cada um, em especial os de criticidade alta. Ao trocar ou encerrar um fornecedor, a equipe deve exportar os dados, revogar as credenciais ligadas a ele e solicitar a exclusão das cópias mantidas pelo fornecedor, conforme o art. 16 da LGPD.

### 6.8 Recomendações

Como próximos passos, recomenda-se: ativar o backup, criando o bucket, configurando os secrets e dando ao GitHub Actions um caminho seguro até o banco do servidor próprio; remover o e-mail do solicitante já na extração da pipeline; e registrar cada fornecedor, com os dados que recebe e o país onde os guarda, no mapeamento do item 3.1 do Entregável 3 e na Política de Privacidade do item 3.5 do Entregável 3.

Como melhorias futuras, recomenda-se ativar MFA em todas as contas administrativas dos fornecedores, revisar periodicamente quem tem acesso a cada painel, atualizar as imagens do backend do Node.js 20, que deixou de receber correções de segurança em abril de 2026, para uma versão com suporte e, em operação com órgão público, contratar infraestrutura com redundância e DPA assinado.

### 6.9 Referências

1. ISO/IEC 27001:2022 – Anexo A, controles 5.19 (relações com fornecedores), 5.20 (contratos com fornecedores), 5.21 (cadeia de suprimentos de TIC) e 5.22 (monitoramento dos serviços de fornecedores).
2. NIST SP 800-161 Rev. 1 – Cybersecurity Supply Chain Risk Management Practices for Systems and Organizations.
3. OWASP Top 10 (2021) – A06:2021, Vulnerable and Outdated Components.
4. Lei nº 13.709, de 14 de agosto de 2018 – Lei Geral de Proteção de Dados Pessoais (LGPD), art. 16, art. 33, art. 39, art. 46 e art. 48.
5. Resolução CD/ANPD nº 15, de 24 de abril de 2024 – Regulamento de Comunicação de Incidente de Segurança.
6. Resolução CD/ANPD nº 19, de 23 de agosto de 2024 – Regulamento de Transferência Internacional de Dados e conteúdo das cláusulas-padrão contratuais.
