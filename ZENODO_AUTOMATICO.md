# Publicación automática en Zenodo

El workflow [zenodo.yml](.github/workflows/zenodo.yml) utiliza la [API oficial de Zenodo](https://developers.zenodo.org/) para crear una **nueva versión del registro existente**. El DOI general sigue siendo **10.5281/zenodo.25657970**. La integración nativa GitHub–Zenodo no debe activarse en paralelo: podría generar otra familia o duplicar depósitos.

## Activación inicial

La automatización necesita un token de la cuenta que gestiona el depósito. El token concede permisos sobre los depósitos de esa cuenta; Zenodo no ofrece en esta API una restricción por un único registro. El script comprueba la familia 25657970 antes de cualquier modificación.

1. En [Zenodo · Personal access tokens](https://zenodo.org/account/settings/applications/tokens/new/), crear un token llamado `Euskadi Observa · GitHub releases` con los permisos **deposit:write** y **deposit:actions**. No añadir otros permisos.
2. Guardarlo en [GitHub · Actions secrets](https://github.com/sendoaballesteros/visor-riesgos-emergencias-euskadi/settings/secrets/actions) como secreto del repositorio llamado **ZENODO_ACCESS_TOKEN**. No pegar el token en el código, en issues, en el chat ni en las notas de una release.
3. En Actions, abrir **Publicar releases en Zenodo** y ejecutar **Run workflow**, con `main` y el modo **check**. Consulta el registro público y prueba el token mediante una lectura autenticada del depósito existente. No crea depósitos ni modifica datos. También permite indicar el tag de una release estable que pertenezca a `main`.
4. Publicar una release estable futura para verificar el ciclo completo. La versión 1.6.1 ya está archivada en [Zenodo](https://zenodo.org/records/25795962) y no debe volver a publicarse con cambios de contenido.

La creación y el almacenamiento del token son una acción del titular. El token debe permanecer en el almacén de secretos de GitHub. Se puede revocar en Zenodo para desactivar las publicaciones.

## Cada nueva entrega

1. Actualizar la versión `X.Y.Z` en `public/release.js`, `.zenodo.json` y `CITATION.cff`. Mantener el DOI general. Añadir las notas de la versión y pasar las pruebas.
2. Subir los cambios a `main` y publicar una **release estable** con tag `vX.Y.Z`, apuntando a ese commit. Las prereleases y los borradores no se archivan automáticamente.
3. GitHub Actions comprueba el tag y los metadatos, ejecuta las pruebas y genera un ZIP de los archivos versionados de ese commit. No incorpora cachés, secretos ni actualizaciones posteriores de datos.
4. La API resuelve el último registro de la familia, solicita `newversion`, carga y verifica el ZIP y publica. No utiliza la operación de crear un depósito independiente. El resumen de Actions y el artefacto `zenodo-publication.json` muestran el DOI específico y el DOI general.

Los pushes y las consultas de datos cada cinco minutos no generan versiones de Zenodo. Cada release obtiene un DOI específico; el DOI general sigue representando todas las versiones.

## Reintentos y errores

- Una versión ya publicada no se vuelve a crear ni se sustituye. Una versión anterior a la última de Zenodo se rechaza para no alterar el orden del historial.
- Un borrador manual o de otra release bloquea el proceso. Se conserva para revisarlo en Zenodo. No se descarta automáticamente.
- Solo se retiran archivos heredados de un borrador recién creado por la ejecución. Nunca se borran archivos de versiones publicadas.
- Si una subida falla, el borrador se conserva. Un reintento solo reutiliza un borrador identificado con el mismo tag y commit. Si no puede identificarlo, requiere revisión manual.
- Una discrepancia de familia DOI, nombre, tamaño o checksum del ZIP impide publicar. No se imprime el token ni se transmite fuera de `https://zenodo.org/api/`.
- El modo `publish` de la ejecución manual permite reintentar una entrega estable. Para una comprobación sin cambios, utilizar `check`.

El modo `check` verifica la lectura autenticada después de guardar el secreto. La creación, subida y publicación se comprueban con la siguiente release estable; este modo no las ejecuta para evitar depósitos de prueba en la familia del proyecto. Las pruebas locales simulan esas operaciones y comprueban los límites de modificación, el historial y los fallos de subida.
