# Actualización, respaldo y límites · 29/12/2026

Se revisaron las 36 fuentes del manifiesto publicado, las ejecuciones de Actions, las respuestas HTTP de tráfico y las alternativas oficiales. El estado de consulta describe el acceso a la fuente; no certifica que el proveedor haya producido una medición nueva.

| Grupo | Actualización y recuperación | Límite |
| --- | --- | --- |
| Tráfico | XML oficial Trafikoa; segundo transporte IPv4 si falla fetch; última copia válida conservada con aviso | No publica una hora global de generación ni permite CORS. La fecha de inicio de cada incidencia no prueba la vigencia del listado |
| Radar | Catálogo RainViewer; consulta directa cada cinco minutos con el visor abierto; se mantiene la hora de cada fotograma | La consulta puede responder con imágenes antiguas. Se comprueba también la hora del último fotograma |
| Predicción meteorológica | Open-Meteo; copia publicada y consulta directa de las capitales. Localidades ya disponían de consulta directa | Son modelos, incluidos los valores actuales. Mismo proveedor: protege frente al retraso de Pages, no frente a una caída total de Open-Meteo |
| Estaciones meteorológicas, aforos y aire | Consulta directa de detalle y copia publicada de respaldo | No se intercambia caudal por nivel ni medición por predicción; unidades y fechas originales se conservan |
| Sismos | SismoLive/IGN y comprobaciones de estaciones ya integradas | Catálogos de terremotos y registros instrumentales son productos distintos; no se sustituyen sin indicarlo |
| Cámaras | Inventarios de Trafikoa, Bizkaia y Vitoria obtenidos por separado; se mantienen resultados parciales | Una imagen cargada no acredita su hora de captura; el proveedor debe publicarla |
| Mareas y costa | Mareógrafos de Puertos del Estado y EUSKOOS; predicción marina separada | Diferente punto y referencia vertical. No se usa un modelo como sustituto silencioso de un mareógrafo |
| NOAA, rayos, radiación, polen y demás productos | Reintento según el intervalo propio, resultados parciales cuando procede y última copia válida ante fallo | No se ha validado una segunda fuente equivalente para todos los productos. Los datos se marcan antiguos al vencer el plazo |
| Inventarios y cartografía | Frecuencias propias, normalmente 24 h; los fondos se solicitan al proveedor | Un inventario no necesita renovarse cada cinco minutos. Una capa de riesgo no describe un suceso en curso |

Alternativas de tráfico examinadas:

- API REST oficial `api.euskadi.eus/traffic/v1.0/incidences`: catálogo histórico paginado. La consulta del día incluía 443 registros frente a un listado activo diferente. La ausencia de `endDate` no certifica que una incidencia siga activa. No sustituye al listado activo. Se admite como respaldo parcial de registros recientes, marcados de forma expresa como actividad no confirmada.
- DATEX II DT-GV en `nap.dgt.es/datex2/dt-gv/SituationPublication/all/content.xml`: HTTP 200, pero `publicationTime` 21/12/2026, ocho días antes de la revisión. Se descarta como fuente actual. La dirección anterior en infocar devolvía 502.
- DATEX II general DGT: su ficha excluye Euskadi y Cataluña; no se utiliza una respuesta sin puntos vascos como prueba de ausencia de incidencias.
- No se añaden proxies públicos de terceros ni se desactiva la verificación de certificados.

Los intervalos de Actions observados fueron superiores a cinco minutos, aun terminando correctamente. El visor consulta cada cinco minutos mientras permanece abierto, pero la publicación estática puede retrasarse. El estado de publicación y de cada fuente queda visible. Una web cerrada no monitoriza ni garantiza notificaciones.

Fuentes: [Open Data Euskadi](https://opendata.euskadi.eus/catalogo/-/incidencias-trafico-euskadi/), [API de tráfico](https://opendata.euskadi.eus/api-traffic/?api=traffic&num=4), [NAP DT-GV](https://nap.dgt.es/es/dataset/incidencias-dt-gv), [NAP DGT](https://nap.dgt.es/es/dataset/incidencias-dgt-datex2-v3-7), [programación de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

## Comprobación adicional del radar · 29/12/2026, 20:12 UTC

RainViewer ofrecía un último fotograma de las 20:10 UTC: aproximadamente dos minutos de antigüedad. La copia de GitHub podía tener mucho más retraso. El radar consulta ahora el catálogo directamente en cada actualización, sin esperar a que venza la copia publicada. Si falla la consulta directa, se conserva la copia más reciente disponible, no una copia anterior del repositorio.

Euskalmet permite acceder a las imágenes de Kapildui y publica su georreferenciación. Se comprobó una imagen PNG de intensidad de las 19:50 UTC: contenía «Sin datos / Ez dago daturik», pese a devolver HTTP 200. No se integra como respaldo automático válido. El catálogo usado por el visor oficial de AEMET respondió con «Request Rejected»; no se intenta eludir esa restricción. Sus visores oficiales quedan enlazados desde el panel del radar. La integración con AEMET OpenData requeriría una clave gratuita y validar el producto y sus metadatos antes de activarlo.

## Respaldo parcial de tráfico

La prueba en Actions confirmó un tiempo de conexión agotado con Trafikoa tanto en Linux como en Windows, incluidas las conexiones IPv4. La prueba autorizada en BiONorte tampoco obtuvo el XML; el complemento se dejó desactivado. No se ha configurado como fuente del visor.

Cuando el listado activo no puede renovarse, se utiliza la API oficial de avisos del día, con paginación completa y un límite de seis horas desde el inicio registrado. Se excluyen fechas futuras y registros con un fin conocido ya transcurrido. La ausencia de fin no se interpreta como actividad vigente. El panel y los puntos indican que son avisos recientes de actividad no confirmada; no se generan cortes activos a partir de este respaldo. Un resultado sin registros recientes no se describe como circulación normal. Este respaldo permite consultar información pública reciente, pero no recupera la confirmación operativa del listado activo. El visor identifica esa limitación como información parcial.
