# T-011 · 👤 Apagar el deploy viejo o cambiarle el secreto

- Estado: Pendiente del dueño · No frena la cola

## Por qué
El secreto que firma los tokens está en el historial público: borrarlo del código no alcanza. Si `woodwork.onrender.com` sigue activo, cualquiera puede entrar como cualquier usuario. No se pudo comprobar desde la nube.

## Pasos
- **Recomendado: apagarlo.** Render → servicio del back → Settings → Suspend. La demo nueva (T-028) no lo necesita.
- Si se quiere conservar, después de T-001: generar un valor con `openssl rand -base64 32`, cargarlo como `JWT_SECRET` en Render → Environment y volver a desplegar. No pegarlo en el repo ni en un chat.

## Criterio
- [ ] El deploy no responde, o corre con un secreto nuevo
