# Versión 1.1.0 · 29/12/2026

DOI de todas las versiones: [10.5281/zenodo.25657970](https://doi.org/10.5281/zenodo.25657970).

- Tráfico: segunda conexión IPv4 al XML oficial si falla la primera. Validación de listados completos y errores con su causa. Se conserva la última consulta válida ante fallos.
- «Incidencias y cortes» aparece antes de «Balizas V16».
- Radar: consulta directa al proveedor cada cinco minutos, con copia publicada de respaldo. Predicción de las capitales: consulta directa cuando falta o envejece la copia de Pages. Se mantienen los permisos y las condiciones de cada proveedor. No se convierte predicción en observación.
- Comprobación de antigüedad cada minuto, además de la actualización cada cinco minutos y del botón manual. Una fecha ausente o futura se trata como dato sin vigencia confirmada.
- Estado de fuentes: procedencia, vía utilizada y consulta válida. La barra distingue la consulta de las fuentes de la publicación de GitHub. Las fechas de medida/fotograma se conservan en sus paneles.
- Versión visible en el pie. Citación general actualizada; se conserva la referencia histórica de la primera versión.

La programación de Actions cada cinco minutos no garantiza una publicación cada cinco minutos. En la revisión del 29/12 se observaron intervalos de 43–57 minutos. Las fuentes que no permiten consulta directa dependen de esa publicación. Los avisos meteorológicos oficiales y el 112 deben prevalecer sobre este visor.

Revisión de alternativas y límites: [REVISION_FUENTES_1.1.0.md](REVISION_FUENTES_1.1.0.md).

Se mejora también el contraste del selector de escenario de inundabilidad en los temas oscuro y nocturno. El radar indica la antigüedad de su última imagen en minutos y ofrece accesos a Euskalmet y AEMET.

Tráfico incorpora además un respaldo oficial de avisos recientes cuando no puede obtenerse el listado activo. Se señala como información parcial de actividad no confirmada; no se usa para afirmar cortes activos ni ausencia de incidencias. La API puede contener avisos ya resueltos y no cubre los iniciados antes de las últimas seis horas.
