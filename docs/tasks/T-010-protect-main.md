# T-010 · 👤 Proteger `main`

- Estado: Pendiente del dueño · No frena la cola

## Pasos (GitHub web)
1. **Settings → General → Pull Requests:** dejar solo «Allow squash merging» y marcar «Automatically delete head branches».
2. **Settings → Rules → Rulesets → New branch ruleset:** nombre `main`, Active, «Include default branch». Marcar «Restrict deletions», «Require a pull request before merging» con 0 aprobaciones y «Block force pushes».
3. **No** marcar «Require status checks»: sin minutos de Actions, ningún PR se podría mergear.

## Criterio
- [ ] Un push directo a `main` es rechazado
