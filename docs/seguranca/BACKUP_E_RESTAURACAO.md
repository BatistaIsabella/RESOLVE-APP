# Backup e restauração do banco

**Status:** fluxo implementado ([`.github/workflows/backup.yml`](../../.github/workflows/backup.yml)), **ainda não ativo em produção**. Enquanto os secrets não forem cadastrados, cada execução só registra um aviso e não gera backup.

## 1. O que o fluxo faz

Uma vez por dia (06:00 UTC), e quando acionado à mão:

1. Confere se o usuário `backup_svc` consegue ler todas as tabelas e sequences dos schemas `auth` e `demand`.
2. Gera o dump desses dois schemas com `pg_dump --format=custom` e confere se ele é legível com `pg_restore -l`.
3. Cifra o arquivo com GPG (AES-256) antes de ele sair do runner.
4. Envia o arquivo cifrado a um bucket S3-compatível **fora do GitHub**: `diario/` sempre, `semanal/` aos domingos e `mensal/` no dia 1. Confere se o arquivo chegou e com o mesmo tamanho.
5. Apaga os arquivos do runner. Nada vai para artefatos ou logs do Actions, porque o repositório é público.
6. Se algo falhar, abre (ou comenta) uma issue com o rótulo `backup-falhou`.

## 2. Para ativar

1. **Criar o bucket** com regras de expiração: `diario/` em 7 dias, `semanal/` em 28 e `mensal/` em 90. A chave de acesso usada pelo fluxo deve poder gravar e listar, **mas não apagar**: assim, quem obtiver a chave não consegue destruir os backups existentes.
2. **Criar o usuário `backup_svc`** no banco com [`backend/postgres-init/sql/backup-role.sql`](../../backend/postgres-init/sql/backup-role.sql). Ele só tem leitura (`SELECT`) nos schemas `auth` e `demand`, sem nenhuma escrita.
3. **Cadastrar os 6 secrets** no repositório: `BACKUP_DATABASE_URL`, `BACKUP_PASSPHRASE`, `BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY_ID` e `BACKUP_S3_SECRET_ACCESS_KEY`. As variáveis opcionais estão descritas no cabeçalho do `backup.yml`.
4. **Resolver o acesso ao banco.** No servidor próprio, o PostgreSQL não fica exposto à internet, então o GitHub Actions não o alcança. **Não abra a porta do banco para isso.** A alternativa recomendada é rodar os mesmos passos (dump, verificação, GPG e envio com rclone) **na própria máquina, por cron**, enviando ao mesmo bucket. O `backup.yml` serve de roteiro para esse script.

Guarde a `BACKUP_PASSPHRASE`, a `DADOS_ENCRYPTION_KEY` e a `EMAIL_HASH_KEY` num cofre de senhas da equipe, **separadas** do bucket. Um backup restaurado sem as mesmas `DADOS_ENCRYPTION_KEY` e `EMAIL_HASH_KEY` sobe, mas nenhum e-mail pode ser lido e nenhum login funciona.

## 3. Teste de restauração

Scripts em [`scripts/teste-restauracao/`](../../scripts/teste-restauracao/). Precisa de Docker e de Bash.

- `gerar-dump-teste.sh` sobe o backend num ambiente descartável, cria dados fictícios pela API e gera um dump no mesmo formato do backup.
- `rodar.sh` restaura um dump num ambiente descartável, sobe os serviços sobre ele, roda quatro verificações, mede o tempo e remove tudo, mesmo em caso de falha. Só aceita banco em `localhost`, para nunca restaurar por cima de um banco real.

| | Verificação | O que comprova |
|---|---|---|
| A | `/health` do gateway responde 200 | Os quatro serviços sobem sobre a base restaurada |
| B | Um e-mail cifrado é decifrado e o `email_hash` confere | As chaves guardadas são as certas e o login vai encontrar as contas |
| C | Existe denúncia RESOLVIDA com histórico e foto | O dado de negócio mais completo voltou inteiro |
| D | Com o Redis vazio, as métricas batem com `count(*)` | Os indicadores saem da base restaurada, não de cache |

## 4. Registro das execuções

| Data | Arquivo | Verificações | Tempo do `pg_restore` | Tempo total | Falhas |
|---|---|---|---|---|---|
| 18/11/2026 | Dump de teste (`gerar-dump-teste.sh`): 2 contas, 2 denúncias, 1 RESOLVIDA com foto e histórico | A, B, C e D aprovadas | 9 s | 129 s | Nenhuma |

Ainda falta o primeiro teste com um backup real, que depende da ativação (seção 2).

Modelo para as próximas execuções:

| Data | Arquivo | Verificações | Tempo do `pg_restore` | Tempo total | Falhas |
|---|---|---|---|---|---|
| dd/mm/aaaa | nome do arquivo (pasta do bucket) | quais passaram | x s | x s | o que falhou e o que foi feito |
