Publicación en GitHub y Zenodo.

DOI del proyecto: [10.5281/zenodo.25657970](https://doi.org/10.5281/zenodo.25657970).

CITATION.cff y Acerca de usan el DOI general de todas las versiones. .zenodo.json incluye ese DOI como relación isVersionOf, sin asignarlo como DOI de un depósito nuevo. Para conservar esta familia de versiones, crear la nueva versión desde el registro existente de Zenodo, no un depósito independiente. La integración automática GitHub–Zenodo no se activa sobre otro registro sin comprobar que conserva esta familia.

El workflow `Publicar releases en Zenodo` automatiza esa operación mediante la API. Su configuración y el único secreto necesario se explican en [ZENODO_AUTOMATICO.md](ZENODO_AUTOMATICO.md). Se ejecuta al publicar una release estable; no con cada consulta de datos. La versión 1.6.1 está archivada en [Zenodo](https://zenodo.org/records/25795962). La activación requiere que el titular guarde `ZENODO_ACCESS_TOKEN` en los secretos de GitHub.

Antes de una publicación externa:

1. Revisar la distribución y los derechos de cada fuente, especialmente imágenes, MeshMap y productos sin licencia específica contrastada. Los JSON son una copia temporal de consulta; no un archivo autorizado de redistribución ilimitada.
2. El código original de Euskadi Observa se distribuye bajo la [licencia MIT](LICENSE). La documentación y los contenidos divulgativos originales se distribuyen bajo CC BY 4.0. Al preparar cada depósito, conservar los avisos de terceros y comprobar que la licencia del software figure como MIT.
3. Utilizar el DOI del proyecto y completar los metadatos y archivos de citación al publicar el depósito.
4. Crear el repositorio autorizado, añadir el contenido de esta carpeta como raíz y revisar el workflow preparado. No subir cachés privadas, `.env`, claves ni registros.
5. Ejecutar las pruebas y generar los archivos estáticos. Crear una release con código, documentación, licencias y notas de limitaciones. El ZIP de entrega permite revisar ese contenido previamente.

Para GitHub Pages, seleccionar **GitHub Actions** como origen en Settings → Pages y ejecutar el workflow desde la rama principal. GitHub puede exigir habilitar Actions o aceptar permisos del entorno de despliegue. Estos pasos se harán solo con autorización del titular. No se han contratado servicios.

El workflow recoge datos y publica un artefacto estático, sin hacer commits de cada consulta. Su cron está preparado en los minutos 2, 7, 12… 57 de cada hora UTC. GitHub documenta posibles retrasos y descartes de ejecuciones, y desactiva programaciones de repositorios públicos tras 60 días sin actividad. No es una infraestructura de alertas garantizada. [Documentación de GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).


Repositorio de esta distribución: [https://github.com/sendoaballesteros/visor-riesgos-emergencias-euskadi](https://github.com/sendoaballesteros/visor-riesgos-emergencias-euskadi). Visor: [https://sendoaballesteros.github.io/visor-riesgos-emergencias-euskadi/](https://sendoaballesteros.github.io/visor-riesgos-emergencias-euskadi/). La copia pública fechada de public/data/live/ se incluye en el repositorio para que la primera carga y las pruebas funcionen sin una recogida previa. Actions renueva los archivos en su espacio de trabajo y publica el artefacto de Pages; no añade un commit por cada consulta. Las cachés de ejecución siguen excluidas.
