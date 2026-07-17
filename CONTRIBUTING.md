# Contribuir a Fortgate MCP

Este repo es parte del ecosistema [GrantFox](https://grantfox.xyz/) en Stellar. Un **PR = una issue = un milestone de bounty**. Esta guía te lleva de cero a tu primer PR mergeado y explica exactamente qué tiene que pasar para que se acepte.

## Antes de empezar

1. Leé el [README](README.md) y el [PLAN](PLAN.md).
2. Elegí una issue etiquetada `ready` y con una de las tres pistas: `track: frontend`, `track: fullstack` o `track: qa`.
3. **Comentá la issue para reclamarla** antes de trabajar, así no se duplica esfuerzo.

## Setup local

Necesitás [Node.js 20+](https://nodejs.org/) (LTS).

```bash
git clone https://github.com/<tu-usuario>/grantfox-mcp.git
cd grantfox-mcp
npm ci
cp .env.example .env   # completá FORTGATE_API_KEY con tu key de sandbox
```

Verificá que todo corre antes de tocar nada:

```bash
npm run lint        # ESLint + Prettier
npm run typecheck   # tsc --noEmit
npm test            # vitest
npm run build       # compila a build/
```

## Flujo de trabajo (gitflow)

`main` está **protegida**: no se hace push directo. Todo entra por PR con CI verde + 1 review.

1. **Fork** del repo y cloná tu fork.
2. Rama por tipo e issue: `git checkout -b feat/123-verify-credential`
   (prefijos válidos: `feat/`, `fix/`, `test/`, `docs/`, `chore/`).
3. Hacé el cambio, acotado a esa sola issue.
4. Commits con [Conventional Commits](https://www.conventionalcommits.org/): `feat(tools): add verify_credential`.
5. `git push` y abrí un **PR contra `main`**. Completá la plantilla de PR.

**Regla de oro:** una herramienta por archivo en `src/tools/`. Así tu PR toca un archivo nuevo + su test + un renglón en `server.ts`, y no choca con otro contribuidor.

## Qué revisa el CI (y qué tenés que hacer para que pase)

Cuando abrís el PR, GitHub Actions (`.github/workflows/ci.yml`) corre automáticamente en Node 20 y 22. **Los cuatro checks tienen que estar en verde para poder mergear:**

| Check       | Comando local para reproducirlo | Cómo lo arreglás si falla                                  |
| ----------- | ------------------------------- | ---------------------------------------------------------- |
| Lint        | `npm run lint`                  | `npm run format` arregla el formato; el resto lo corregís a mano según el error de ESLint. |
| Typecheck   | `npm run typecheck`             | Resolvé los errores de tipos que reporta `tsc`.            |
| Test        | `npm run test:coverage`         | Que tus tests pasen y no baje la cobertura. Agregá tests para el código nuevo. |
| Build       | `npm run build`                 | Que `tsc` compile sin errores.                             |

**Consejo:** corré los cuatro comandos localmente antes de pushear. Si pasan en tu máquina, pasan en el CI.

### Sobre secrets y tests de integración

Los tests unitarios usan **mocks** y corren en todos los PRs (incluidos los de forks). Los tests de integración contra el sandbox de Fortgate necesitan la API key, que vive como **GitHub Secret** (`FORTGATE_SANDBOX_KEY`) y **no** se expone a PRs de forks por seguridad. Por eso: **tu test no debe depender de secrets para correr en un PR** — usá mocks.

## Checklist de PR

La plantilla de PR ya trae el checklist. Lo esencial:

- [ ] La rama sigue `tipo/issue-descripcion`.
- [ ] Commits en Conventional Commits.
- [ ] `lint`, `typecheck`, `test` y `build` pasan localmente.
- [ ] No hay secrets, API keys ni `.env` en el diff.
- [ ] El PR resuelve **una sola** issue.

## Preguntas

Abrí una [Discussion](../../discussions) o preguntá en la issue. ¡Gracias por contribuir!
