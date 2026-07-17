# Fortgate MCP — Plan de proyecto para GrantFox

> Objetivo: que cualquier agente pueda integrar la API de Fortgate en su proyecto en **menos de 5 minutos**, usando un servidor MCP en TypeScript. Este documento define la estructura del repo, el gitflow, el CI/CD y las tres pistas de tareas (Frontend, Fullstack, QA) que abriremos como issues en GrantFox.

---

## 1. Contexto: qué es y por qué

**GrantFox** es una plataforma open source del ecosistema Stellar que conecta proyectos con contribuidores. Los contribuidores navegan repos activos, toman *issues* de GitHub y reciben recompensas transparentes vía smart escrows en Stellar. Esto tiene dos implicaciones directas para nosotros:

Primero, **las issues son el producto**. Un contribuidor externo va a llegar frío, sin contexto de Fortgate. Cada issue tiene que ser autocontenida: qué hay que hacer, cómo se ve "terminado", cómo probarlo y a qué parte del código toca. Si la issue es ambigua, no se completa (o se completa mal) y se traba el escrow.

Segundo, **el pago va por milestone**. Conviene que cada issue sea una unidad entregable e independiente, con criterios de aceptación verificables. Nada de "mejorar el SDK" — sí "agregar el tool `verify_credential` con su test".

**Fortgate** orquesta KYC y emite una credencial reusable (verifiable credential). El MCP expone esa capacidad para que un agente la consuma como herramientas: iniciar un flujo KYC, consultar estado, verificar una credencial, etc. El valor es el "menos de 5 minutos": el agente instala el server, pone su API key y ya tiene identidad/KYC funcionando.

## 2. El "menos de 5 minutos" como principio de diseño

Todo el scaffold se optimiza para ese time-to-first-call. En la práctica significa: instalación por un solo comando (`npx @fortgate/mcp`), configuración por variables de entorno (`FORTGATE_API_KEY`), un `.env.example` claro, un README con un bloque de config copy-paste para Claude Desktop / Cursor, y un `quickstart` que hace la primera llamada real contra un sandbox. Cada issue de la pista debe respetar este principio: si algo agrega fricción al setup, no entra.

## 3. Estructura del repositorio

```
grantfox-mcp/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── frontend_task.yml
│   │   ├── fullstack_task.yml
│   │   ├── qa_task.yml
│   │   └── config.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       ├── ci.yml              # lint + typecheck + test en cada PR
│       └── release.yml         # publish a npm en tag
├── src/
│   ├── index.ts               # entrypoint del server MCP
│   ├── server.ts              # registro de tools/resources
│   ├── tools/                 # una herramienta por archivo
│   │   ├── start-kyc.ts
│   │   ├── get-kyc-status.ts
│   │   └── verify-credential.ts
│   ├── client/                # wrapper del API HTTP de Fortgate
│   │   └── fortgate-client.ts
│   ├── config.ts              # carga y valida env vars
│   └── types.ts               # tipos compartidos
├── test/                      # tests unitarios y de integración
├── examples/                  # demos de integración (Claude Desktop, Cursor)
├── .env.example
├── package.json
├── tsconfig.json
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

La regla de oro es **una herramienta por archivo** en `src/tools/`. Así una issue de "agregar el tool X" toca un solo archivo nuevo + su test + un renglón de registro en `server.ts`, y no pisa el trabajo de otro contribuidor. Esto reduce conflictos de merge, que es lo que más traba a colaboradores paralelos.

## 4. Stack técnico

TypeScript sobre Node 20 LTS, con el SDK oficial `@modelcontextprotocol/sdk`. Validación de esquemas con Zod (los tools de MCP se definen con schema Zod, así que sirve para input validation y para autodocumentar). Cliente HTTP nativo (`fetch`) o `undici`. Tests con Vitest. Lint con ESLint + Prettier. Build con `tsup` o `tsc`. Publicación como paquete npm ejecutable vía `npx`.

## 5. Las tres pistas de tareas

Cada issue se etiqueta con **una** de estas tres pistas. Definen qué perfil de contribuidor la toma y qué parte del repo toca.

**Frontend.** Todo lo que es experiencia del desarrollador que integra: el README y su quickstart, los ejemplos de `examples/` (config para Claude Desktop, Cursor, VS Code), diagramas, la landing/docs del MCP si la hay, mensajes de error legibles, y el `--help` de la CLI. No toca la lógica del API. Su métrica es directa: ¿reduce el time-to-first-call?

**Fullstack.** El corazón del MCP: implementar tools nuevas en `src/tools/`, el wrapper del cliente Fortgate en `src/client/`, manejo de auth y refresh de tokens, paginación, manejo de errores del API, tipos, y el registro en `server.ts`. Es la pista con más issues y la que exige entender el API de Fortgate.

**QA.** Garantía de calidad: tests unitarios por tool, tests de integración contra el sandbox de Fortgate, mocks del API, fixtures, cobertura, y validación del propio pipeline de CI. También pruebas de humo del "menos de 5 minutos" (que un setup limpio realmente funcione). Su entregable típico es "test X que hoy no existe, que falla antes del fix y pasa después".

## 6. Sistema de labels

Cada issue lleva tres dimensiones de label para que GrantFox y los contribuidores filtren bien:

**Pista** — `track: frontend`, `track: fullstack`, `track: qa`.

**Dificultad** — `good first issue` (setup mínimo, 1-2 h), `intermediate` (medio día), `advanced` (requiere entender el API a fondo). El `good first issue` es clave para captar contribuidores nuevos en GrantFox.

**Estado / meta** — `ready` (lista para tomar, bien especificada), `needs-scoping` (aún la estamos definiendo, no tomar), `blocked` (depende de otra issue). Solo se pagan/toman las `ready`.

Opcional pero recomendado para GrantFox: un label `bounty` y el monto en el cuerpo de la issue, para que el escrow quede claro desde el título.

## 7. Gitflow

Estrategia liviana orientada a contribuidores externos, no GitFlow pesado:

`main` siempre desplegable y protegida (requiere PR + CI verde + 1 review). No se hace push directo. Cada contribuidor trabaja en su fork y abre PR contra `main`. Ramas nombradas por tipo e issue: `feat/123-verify-credential`, `fix/130-kyc-timeout`, `test/140-client-mocks`, `docs/150-cursor-example`.

Commits con **Conventional Commits** (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). Esto habilita changelog y versionado automáticos, y ayuda al reviewer a entender el alcance de un vistazo. Un PR = una issue = un milestone de escrow, idealmente. Squash-merge para mantener el historial de `main` limpio: un commit por PR.

## 8. CI/CD

**CI (`ci.yml`)** corre en cada push y cada PR: instala dependencias, `lint`, `typecheck`, `test` (con cobertura) y `build`. Ninguna de estas etapas puede fallar para poder mergear — se configura como required check en la protección de `main`. Esto es lo que le da confianza a un maintainer para aceptar código de un contribuidor que no conoce.

**CD (`release.yml`)** corre al pushear un tag `v*`: build y `npm publish` con provenance. El versionado sale de los Conventional Commits (semantic-release o changesets). Así, mergear PRs con `feat:`/`fix:` va acumulando el próximo release sin trabajo manual.

Para las pruebas de integración contra el sandbox de Fortgate, la API key vive como **GitHub Secret** (`FORTGATE_SANDBOX_KEY`), nunca en el repo. Los PRs de forks no reciben secrets por seguridad, así que los tests de integración corren solo en `main` o con aprobación del maintainer; los unitarios (con mocks) corren en todos.

## 9. Secuencia de arranque sugerida

Primero el scaffold base + CI (para que cualquier PR ya tenga red de seguridad). Después el cliente Fortgate y la primera tool end-to-end (`start-kyc`), que sirve de patrón a copiar. Con ese patrón vivo, se abren en paralelo las issues de tools nuevas (fullstack), ejemplos y README (frontend) y baterías de tests (QA). El README con el quickstart de "menos de 5 minutos" se valida al final con una issue de QA de prueba de humo.

## 10. Entregables de esta pasada

Junto a este plan van los templates listos para el repo: tres formularios de issue (Frontend, Fullstack, QA), el `config.yml` del selector de issues, y el `PULL_REQUEST_TEMPLATE.md`. La segunda pasada será el scaffold de código (`src/`, `package.json`, `tsconfig`) y los workflows de CI/CD.
