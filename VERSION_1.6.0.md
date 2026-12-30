# Versión 1.6.0 · 30/12/2026

## Estado de los puertos de montaña

La revisión detectó que el control del mapa dependía del listado general de Trafikoa. En GitHub Pages ese listado no se obtenía de forma fiable y el respaldo de registros recientes no confirmaba estados vigentes de puertos.

Se incorporan dos servicios oficiales específicos:

- **Bizkaimove:** listado de puertos, coordenadas y estado. En la comprobación había 10. Los códigos del publicador significan 0 abierto, 1 cadenas y 2 cerrado. Los códigos ausentes o desconocidos no se interpretan como abierto. Consulta directa JSONP cada cinco minutos y respaldo del recolector.
- **GeoAraba:** catálogo nominal de puertos y estado de sus tramos de vialidad invernal. En la comprobación se asociaron 13 puertos por coincidencia exacta del nombre publicado. Sin correspondencia inequívoca, el estado queda desconocido. Consulta directa CORS cada cinco minutos y respaldo del recolector.

La nueva tabla en Tráfico muestra puerto o tramo, territorio, estado, consulta y fuente. Un botón activa los estados en el mapa. Los estados recientes tienen un código de colores; las copias antiguas y los datos sin vigencia confirmada se muestran en gris. Cadenas y restricciones a pesados no se convierten en cierre total. Un cierre completo explícito puede aparecer también en la capa de cortes.

Los filtros de territorio y municipio se mantienen. Los estados sin municipio publicado solo se muestran con Todos los municipios. La hora de consulta no es la de observación; estas fuentes no publican una hora global de generación del estado. Un estado abierto publicado no garantiza ausencia de riesgos o de incidencias.

**Gipuzkoa:** sigue dependiendo de Trafikoa para estados actuales. Cuando no llegan estados vigentes, se indica sin sustituirlos por cero puertos afectados. Se conserva el acceso al [estado oficial de puertos de Trafikoa](https://apps.trafikoa.euskadi.eus/lfr/web/trafikoa/estado-de-los-puertos).

## Fuentes

- [Bizkaimove · explicación del servicio](https://www.bizkaimove.eus/bm/acerca_de.html), [listado de puertos](https://www.bizkaimove.eus/bm/consulta.json?solicitud=3). Las correspondencias de códigos se contrastaron con el visor oficial. Atribución a la Diputación Foral de Bizkaia; condiciones de Bizkaimove.
- [GeoAraba · catálogo nominal](https://geo.araba.eus/geoaraba/rest/services/OGC_ARABA/WMS_Bidesarea_Egoera/FeatureServer/2?f=pjson), [estado de las carreteras](https://web.araba.eus/es/estado-carreteras). Atribución a la Diputación Foral de Álava; CC BY 4.0 según el catálogo de estado de carreteras.

Se mantienen el filtro municipal y la corrección documentados en [VERSION_1.5.1.md](VERSION_1.5.1.md), las licencias y el DOI general 10.5281/zenodo.25657970.
