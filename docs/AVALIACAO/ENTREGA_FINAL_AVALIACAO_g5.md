# Avaliação Final - Grupo G5

## Resumo do Projeto
O grupo G5 desenvolveu o **RESOLVE**, plataforma Smart City para registro e acompanhamento de demandas urbanas, com backend em microsserviços (API Gateway, auth-service, demand-service e metrics-service em Node.js, Express, Prisma, PostgreSQL e Redis) e aplicativo mobile em React Native/Expo (`grupos/g5/frontend/mobile/`). O app mobile cobre cadastro e login com perfis Cidadão e Gestor, sessão em `expo-secure-store`, registro de denúncia com câmera e GPS, listagem e busca, painel do gestor com KPIs e gráficos, e atualização de status e prioridade. Não há notificações, OTA, cache offline nem camada visual de terceiros (GlueStack/NativeWind).

Todos os caminhos de arquivo abaixo são relativos a `grupos/g5/`, salvo indicação em contrário.

## Membros

- Arthur Estevão Ramos de Lima
- Alvaro Antonio e Silva
- Beatriz Paredes do Nascimento
- Cecília Medeiros Souza
- Gabriel dos Santos Souza
- Icaro Leonardo Silva de Souza Costa
- Isabella Batista
- José Leandro de morais Alves luz
- Melissa Vitória Filgueiras Pereira
- Thays Barbosa Santos da Costa

## Tabela de Avaliação (Total: 4,0 pontos)

Cada item vale 0,25 e aceita 0, 0,125 ou 0,25.

| Item | Acompanhamento | Máx | Nota | Evidência / Observações |
| :--- | :--- | :---: | :---: | :--- |
| 1. Estado global com `useContext` ou Zustand | 06/11 | 0,25 | 0,25 | `frontend/mobile/contexts/AuthContext.tsx` e `contexts/DemandContext.tsx` com `createContext`/`useContext` e providers montados em `app/_layout.tsx`. O histórico registra a troca de Zustand por Context API (commit "Troca o Zustand por Context API com useState, useEffect e SecureStore"). |
| 2. Signup, login/logout e perfis Cidadão/Gestor | 06/11 | 0,25 | 0,25 | `services/authService.ts` (`/auth/login`, `/auth/register`, `/auth/logout`), `AuthContext.tsx` (`login`, `register`, `logout`). Perfis via `role` (`cidadao`/`gestor`); cadastro de gestor exige código de acesso (`viewmodels/useCadastroViewModel.ts`). Backend: `backend/auth-service/prisma/schema.prisma` (enum `Papel`) e `backend/demand-service/prisma/schema.prisma` (modelos `Cidadao` e `Gestor`). |
| 3. Sessão persistida, token nas requisições e rotas privadas | 06/11 | 0,25 | 0,25 | Token guardado com `expo-secure-store` em `lib/secureStorage.ts`; `lib/api.ts` injeta `Authorization: Bearer` por interceptor; `components/AuthGuard.tsx` protege `app/denuncias/_layout.tsx` (cidadao) e `app/gestor/_layout.tsx` (gestor). Backend: `backend/demand-service/src/middlewares/authMiddleware.ts` valida o JWT e a versão de sessão via `services/sessaoService.ts`, e `roleMiddleware.ts` restringe por papel. |
| 4. CRUD de demandas integrado à API real (sem mocks) | 06/11 | 0,25 | 0,25 | `services/demandService.ts` chama `/demands`, `/demands/my-demands`, `/demands/gestor/...` (PATCH de status e prioridade, DELETE). Persistência em PostgreSQL via Prisma (`backend/demand-service/prisma/schema.prisma`, modelo `Denuncia`). O app mobile não tem dados mockados. Os mocks em `frontend/src/mocks/` pertencem ao web, não ao mobile. |
| 5. Notificações com Expo Notifications ligadas ao fluxo | 13/11 | 0,25 | 0,00 | Não há `expo-notifications` em `frontend/mobile/package.json`, nem `app.json` com plugin, nem chamada de envio ao mudar status em `services/demandService.ts` (`updateStatus`). O backend também não envia push. Item não atendido. |
| 6. Integração com Segurança e Dados (métricas no painel do gestor) | 13/11 | 0,25 | 0,125 | Segurança: `backend/metrics-service/src/middlewares/authMiddleware.ts` aplica JWT e `sessaoValida` ao `/metrics`. Dados: `frontend/mobile/viewmodels/useGestorDashboardViewModel.ts` exibe total, distribuição por categoria, região e status (`services/metricsService.ts`, `utils/metricsMapper.ts`). Faltou o **tempo médio de atendimento**: `backend/metrics-service/src/services/metricsService.ts` não agrega nada com `data_conclusao`, embora o campo exista no schema e seja preenchido em `backend/demand-service/src/services/denunciaService.ts`. Além disso, com filtros ativos os números são recontados no cliente. |
| 7. Filtros por categoria/tipo, região e status integrados à API | 13/11 | 0,25 | 0,125 | Só a busca textual vai à API (`services/demandService.ts`, `listParams` envia `q`). Categoria, região, status e prioridade são filtrados no cliente por `utils/demandFilters.ts` (`filterDemands`) sobre a lista de `page: 1, limit: 100`, sem paginação. Não há parâmetros de filtro no backend para esses campos. |
| 8. Configuração do EAS e primeiro build (APK/IPA) | 13/11 | 0,25 | 0,25 | `frontend/mobile/eas.json` com perfis `development`, `preview` (`buildType: apk`) e `production`, e arquivo `pi/APKs/G5_RESOLVE-1.0.0-botao.apk` (fora de `grupos/g5`, em `pi/APKs/`). Observação: `app.json` não tem `extra.eas.projectId`, o que indica que o projeto EAS pode não estar vinculado. Não foi possível confirmar a conta EAS só lendo o código. |
| 9. Atualizações OTA com `expo-updates` | 20/11 | 0,25 | 0,00 | Não há `expo-updates` no `package.json` nem configuração `updates` no `app.json`. |
| 10. Modo offline / cache local (AsyncStorage) | 20/11 | 0,25 | 0,125 | Sessão preservada em `lib/secureStorage.ts` (SecureStore, não AsyncStorage), o que atende parcialmente. Não há cache de demandas consultadas: `contexts/DemandContext.tsx` mantém a lista só em memória e não há tratamento de modo offline. |
| 11. Loading, validação de formulário e erros de comunicação | 20/11 | 0,25 | 0,25 | Estados de carregamento (`components/ui/LoadingScreen.tsx`, `loadingList`/`saving` em `DemandContext.tsx`). Validação com mensagens em `viewmodels/useCadastroViewModel.ts` e `useLoginViewModel.ts`, e validação de fotos no backend (`backend/demand-service/src/utils/imagem.ts`). Tratamento de erros em `lib/api.ts`: timeout, servidor indisponível, 401 com logout, 429 e 5xx com mensagens próprias. |
| 12. Organização arquitetural (rotas, componentes, serviços, stores, tipos) | 20/11 | 0,25 | 0,25 | Separação clara: `app/` (rotas), `viewmodels/` (MVVM), `services/`, `contexts/`, `types/demand.ts`, `utils/`, `components/ui/`. `ARQUITETURA.md` documenta a estrutura. Resíduos do template Expo (`hooks/use-color-scheme.ts`, `constants/theme.ts`) ainda estão no repositório, o que pesa levemente. |
| 13. Refinamento de UX/UI com GlueStack UI e/ou NativeWind | 27/11 | 0,25 | 0,125 | Há refinamento real em componentes próprios (`components/ui/GradientHeader.tsx`, `components/ui/charts/*`, `constants/colors.ts`), mas não há GlueStack UI nem NativeWind em `package.json`. Atendido só parcialmente, pois o critério cita bibliotecas de terceiros. |
| 14. Fluxo end-to-end (cadastro/login, registro com foto e GPS, filtros, status pelo gestor, notificação) | 27/11 | 0,25 | 0,125 | Cadastro/login, registro com câmera e GPS (`viewmodels/useNovaDenunciaViewModel.ts`, `expo-camera`, `expo-location`) e atualização de status pelo gestor (`viewmodels/useGestorDemandaViewModel.ts`) estão implementados. Faltam a notificação ao cidadão (item 5) e os filtros server-side (item 7). |
| 15. Build final empacotado (APK) gerado e executável | 27/11 | 0,25 | 0,25 | APK presente em `pi/APKs/G5_RESOLVE-1.0.0-botao.apk` (cerca de 80 MB) e perfil `preview` em `eas.json` com `buildType: apk`. A execução real do APK não foi verificada (ver "Itens não verificados"). Nota condicionada à execução. |
| 16. Repositório documentado: README, endpoints e vídeo | 27/11 | 0,25 | 0,125 | `README.md` cobre execução, `.env.example` (`backend/`, `frontend/mobile/`), migrações Prisma e Docker. Documentação de endpoints via Postman (`https://documenter.getpostman.com/view/40719566/2sBXwtrADd`). Não há link de vídeo demonstrativo no README (pesquisa por "vídeo", "video", "youtube" sem resultado). |
| **TOTAL** | | **4,0** | **2,75** | Acompanhamento 06/11: 1,00. Acompanhamento 13/11: 0,50. Acompanhamento 20/11: 0,625. Acompanhamento 27/11: 0,625. |

## Pontos Positivos
- Autenticação e sessão bem resolvidas: token em `expo-secure-store` (`frontend/mobile/lib/secureStorage.ts`), `Authorization: Bearer` por interceptor (`frontend/mobile/lib/api.ts`) e revogação de sessão com versão em Redis (`backend/demand-service/src/services/sessaoService.ts`).
- Proteção de rotas por perfil em duas camadas: `AuthGuard` no app (`frontend/mobile/components/AuthGuard.tsx`) e `roleMiddleware` no backend (`backend/demand-service/src/middlewares/roleMiddleware.ts`).
- Tratamento de erros de comunicação centralizado e legível em `frontend/mobile/lib/api.ts`, com timeout, mensagens por status e logout automático em 401.
- Validação de foto no backend com conferência de assinatura de bytes e limites de tamanho e quantidade (`backend/demand-service/src/utils/imagem.ts`).
- Arquitetura MVVM clara no app (`frontend/mobile/viewmodels/`, `contexts/`, `services/`), com a decisão registrada em `frontend/mobile/ARQUITETURA.md`.

## Pontos de Melhoria / Pendências
- **Notificações ausentes (itens 5 e 14).** Sem `expo-notifications` e sem push ao mudar status em `frontend/mobile/services/demandService.ts` (`updateStatus`). O fluxo "notificar o cidadão" não existe.
- **Filtros e listagem no cliente com limite fixo (item 7).** `frontend/mobile/services/demandService.ts` usa `limit: 100` e `page: 1` sem paginação. Categoria, região, status e prioridade são filtrados em `frontend/mobile/utils/demandFilters.ts`. Gestor com mais de 100 demandas não vê o restante.
- **Tempo médio de atendimento ausente (item 6).** `backend/metrics-service/src/services/metricsService.ts` não calcula média com `data_conclusao`, apesar do campo existir em `backend/demand-service/prisma/schema.prisma`.
- **Localização sem campos estruturados.** O schema `Denuncia` não tem latitude e longitude. As coordenadas viram texto em `endereco` (`frontend/mobile/viewmodels/useNovaDenunciaViewModel.ts`, `formatarCoordenadas`). Isso impede filtro por região geográfica.
- **Fotos como base64 no banco.** `backend/demand-service/src/services/denunciaService.ts` (por volta da linha 270) grava a data URI na coluna `caminho_file` da tabela `imagens`. O nome da coluna não corresponde ao conteúdo, e o banco cresce rápido.
- **Sem OTA e sem cache offline (itens 9 e 10).** Falta `expo-updates` e a configuração `updates` em `frontend/mobile/app.json`. Falta também cache de demandas com AsyncStorage em `frontend/mobile/contexts/DemandContext.tsx`.
- **EAS não vinculado.** `frontend/mobile/app.json` não tem `extra.eas.projectId`.
- **Sem camada visual de terceiros (item 13).** Não há GlueStack UI nem NativeWind em `frontend/mobile/package.json`.
- **Vídeo demonstrativo ausente (item 16).** Não há link no `README.md`.
- **Resíduos do template Expo.** `frontend/mobile/hooks/use-color-scheme.ts` e `frontend/mobile/constants/theme.ts` (o próprio comentário de `theme.ts` cita NativeWind como alternativa).
- **Cobertura de testes do app.** O script `npm test` em `frontend/mobile/package.json` roda só três arquivos de utilitários (`utils/__tests__/`). Não há testes de ViewModels nem de contexts.

## Itens não verificados

- **Build EAS e conta do Expo:** não foi possível confirmar pela leitura se o projeto está vinculado a uma conta EAS e se o `eas build` roda sem erro.
- **Backend em produção** (`https://smartcity-api.beholder.app.br`, citado em `eas.json` e `.env.example`): não foi testado. A configuração de deploy está em `grupos/g5/render.yaml`, mas não é possível confirmar o estado atual do serviço.
- **Documentação Postman:** o link foi registrado, mas o conteúdo público não foi acessado.
- **Testes automatizados:** não foram executados (leitura apenas). Os arquivos de teste existem em `backend/demand-service/src/tests/` e `e2e/tests/`, mas o status de aprovação não foi confirmado.
- **Requisito de tela de métricas por região e pela série de 7 dias:** a leitura confirma a lógica, mas não a aparência em dispositivo.
