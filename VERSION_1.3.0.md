# Versión 1.3.0 · 30/12/2026

## Fuentes de tráfico de Gipuzkoa y Álava

Se incorporan fuentes con coberturas distintas. No se presentan los calendarios de obras como accidentes o cortes confirmados en directo.

| Fuente | Cobertura y contenido | Actualización y límites | Condiciones |
| --- | --- | --- | --- |
| GeoAraba | Puntos de referencia de vialidad invernal de la red foral de Álava. En la comprobación había 50. | Consulta directa desde GitHub Pages cada cinco minutos y respaldo del recolector. No publica hora de modificación por tramo. Un estado «abierta» no equivale a tráfico fluido ni descarta accidentes. Solo se dibujan las afecciones publicadas; los estados completos pueden consultarse en una tabla. | Diputación Foral de Álava, CC BY 4.0 según el catálogo oficial. |
| Donostia | Cortes y ocupaciones programados de calles del municipio, con coordenadas y horario. | Se filtran fechas y estado del servicio «cortes de hoy». La programación no confirma ejecución física. El servicio no permite CORS válido para Pages: se publica la copia del recolector, conservando su fecha. | Atribución al Ayuntamiento de Donostia y enlace al publicador; condiciones municipales. |
| Vitoria-Gasteiz | Calendario municipal de obras y trabajos, con coordenadas. | Se excluyen registros futuros, eliminados y finalizados. El intervalo no se interpreta como una ocupación diaria continua. Sin CORS validado para Pages: copia publicada, con su fecha. | Atribución al Ayuntamiento de Vitoria-Gasteiz y enlace al calendario; condiciones municipales. |
| Álava · afecciones | Boletín foral de trabajos previstos, carretera, PK y municipio. | Publicación con precisión de día, sin hora de ejecución. No publica coordenadas: no se inventan puntos en el mapa. Copia del recolector identificada. | Atribución a la Diputación Foral de Álava; condiciones del publicador. |
| Bidegi | Panel de avisos del gestor de las autopistas AP-1/AP-8 de Gipuzkoa. | Se conserva el texto del panel y la hora de consulta. La hora de actualización no está publicada. No se geolocalizan avisos sin coordenadas ni se interpreta «No hay incidencias» como ausencia de afecciones en toda Gipuzkoa. Copia del recolector. | Atribución a Bidegi y enlace al panel; condiciones del gestor. |

«Obras y cortes programados» aparece separado de los avisos activos. Una casilla permite añadir los puntos con coordenadas a la capa de tráfico, con un símbolo **P**. No generan alertas de cortes activos. Ante fallos se conserva la copia y su fecha. La actividad sin confirmar sigue identificada. Las recogidas programadas de GitHub Actions pueden retrasarse; no se promete una publicación exacta cada cinco minutos para los servicios que no admiten consulta directa.

En la comprobación local se obtuvieron 6 afecciones programadas de Donostia, 10 de Vitoria-Gasteiz y 13 del boletín de Álava. Bidegi mostraba «No hay incidencias». Son resultados de esa consulta, no cifras fijas.

## Radar de lluvia

Se han revisado RainViewer, el radar de Kapildui de Euskalmet y Tiempo.com. Un intervalo de barrido de diez minutos y la distribución del producto pueden producir una demora de diez minutos o mayor. Consultar más a menudo no genera observaciones nuevas.

El 30/12/2026 a las 08:32 UTC, las imágenes de Kapildui `intensity/today/webmet00-0820.png` y `webmet00-0830.png` respondían HTTP 200, pero contenían el cartel **«Sin datos / Ez dago daturik»**. También se comprobaron los directorios públicos y el código del visor oficial. Los nombres horarios y la fecha de modificación del archivo no bastan para afirmar que exista una observación válida de lluvia. Se descarta sustituir el radar por esos fotogramas.

Tiempo.com identifica su visor como radar de AEMET. No se ha validado una interfaz de radar con condiciones de reutilización que permitan trasladar sus capas al visor. Su API pública documentada de predicción no demuestra acceso al radar. Se añade como acceso de contraste, sin copiar teselas de servicios internos ni claves. Se mantiene RainViewer con consulta directa, reproducción, fecha del fotograma, fecha del catálogo y antigüedad visible. No se afirma que la demora haya desaparecido.

## Tarjetas emergentes del mapa

Las tarjetas adaptan ancho y alto al espacio del mapa, incluyendo cambios al reducir el panel superior. El contenido largo tiene desplazamiento interno. La apertura, las imágenes cargadas y el cambio de tamaño actualizan la colocación para mantener el contenido dentro del marco.

## Referencias

- [GeoAraba · catálogo y licencia](https://datos.gob.es/es/catalogo/l02000001-estado-de-las-carreteras), [servicio consultado](https://geo.araba.eus/geoaraba/rest/services/OGC_ARABA/WMS_Bidesarea_Egoera/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=json).
- [Donostia · cortes de hoy](https://www.donostia.eus/BEP-ProxyREST-1.0-SNAPSHOT/api/public/zig/dameCortesTraficoHoy.form).
- [Vitoria-Gasteiz · calendario de obras](https://www.vitoria-gasteiz.org/wb021/was/we001Action.do?accion=calMunicipales&accionWe001=ficha&calendariosID=704&claveArea=1&idioma=es).
- [Álava · afecciones](https://web.araba.eus/es/carreteras/incidencias), [Bidegi · avisos](https://www.bidegi.eus/es/trafikoaren-egoera).
- [Euskalmet · Kapildui](https://www.euskalmet.euskadi.eus/observacion/radar-kapildui-precipitaciones/), [Tiempo.com · radar](https://www.tiempo.com/radar-espana-reflect.html), [documentación de su API](https://www.tiempo.com/documentacion_api/es/manual_es.pdf).

Se mantienen las licencias y el DOI general 10.5281/zenodo.25657970.
