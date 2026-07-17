# Setup del CI/CD — pasos que tenés que hacer vos

Los archivos ya están en el repo (workflows, scaffold, plantillas). Pero un workflow **solo se vuelve obligatorio** cuando (1) el repo está en GitHub y (2) activás la protección de rama. Estos pasos son manuales porque tocan la config del repo en GitHub.

## 1. Subir el repo a GitHub

Desde la carpeta `grantfox-mcp/`:

```bash
git init
git add .
git commit -m "chore: scaffold + CI/CD del Fortgate MCP"
git branch -M main
git remote add origin https://github.com/fortgate/grantfox-mcp.git
git push -u origin main
```

> Creá el repo vacío en GitHub primero (`fortgate/grantfox-mcp`), sin README ni .gitignore para evitar conflictos.

En cuanto pushees, el workflow `ci.yml` corre por primera vez sobre `main`. Andá a la pestaña **Actions** y confirmá que sale verde. (Ya lo dejé validado localmente, así que debería.)

## 2. Proteger `main` y hacer el CI obligatorio

Esto es lo que hace que un PR **no se pueda mergear** si el CI falla.

En GitHub: **Settings → Branches → Add branch ruleset** (o "Branch protection rule" clásico) para `main`:

- ✅ **Require a pull request before merging** → Required approvals: **1**.
- ✅ **Require status checks to pass before merging** → buscá y marcá el check:
  - `Lint · Typecheck · Test · Build (20)`
  - `Lint · Typecheck · Test · Build (22)`
  - (aparecen en la lista recién **después** de la primera corrida del paso 1).
- ✅ **Require branches to be up to date before merging**.
- ✅ **Do not allow bypassing the above settings** (para que aplique también a admins).

Guardá. Desde ahora, todo PR de un contribuidor tiene que tener los checks en verde + 1 review para el botón de merge.

## 3. Habilitar merge por squash (opcional pero recomendado)

**Settings → General → Pull Requests:**

- ✅ Allow squash merging (dejá solo esta).
- ❌ Desactivá merge commit y rebase.
- ✅ "Default to pull request title for squash merge commit".

Así `main` queda con un commit por PR y el historial limpio (clave para el changelog con Conventional Commits).

## 4. Secret para publicar a npm (cuando hagas releases)

El `release.yml` publica a npm al pushear un tag `v*`. Necesita un token:

1. En npm: **Access Tokens → Generate → Automation**.
2. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `NPM_TOKEN`
   - Value: el token de npm.

Para publicar una versión:

```bash
npm version patch   # o minor / major — actualiza package.json y crea el tag
git push --follow-tags
```

## 5. (Opcional) Secret del sandbox para tests de integración

Si más adelante agregás tests que pegan al sandbox de Fortgate:

- **Settings → Secrets → Actions → New secret:** `FORTGATE_SANDBOX_KEY`.
- ⚠️ Los PRs de **forks no reciben secrets** por seguridad. Por eso los tests de integración corren solo en `main` o con aprobación tuya; los unitarios (con mocks) corren en todos los PRs.

---

## Resumen del flujo end-to-end

1. Un contribuidor toma una issue `ready`, hace fork y abre un PR contra `main`.
2. `ci.yml` corre solo: **lint → typecheck → test → build** en Node 20 y 22.
3. Si algo falla, el PR queda bloqueado; el contribuidor lo arregla siguiendo el `CONTRIBUTING.md`.
4. Con los checks en verde + tu review, hacés **squash-merge**.
5. Cuando querés liberar versión, pusheás un tag `v*` y `release.yml` publica a npm.

Eso es todo lo que hace falta para que "los PRs pasen las pruebas de CI/CD" de forma automática y obligatoria.
