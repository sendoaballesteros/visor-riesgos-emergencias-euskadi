Revisión del 26 de diciembre de 2026

**Cambios en el visor**

Recursos y DEA están dentro de Emergencias y salud. Se conserva el buscador por municipio, el horario original, las fichas y la apertura en el mapa. Se elimina la pestaña separada y el bloque genérico «Información oficial».

La tarjeta bajo la fase lunar y la mini marea muestra el estado del boletín de Euskalmet, la fecha de consulta y acceso al texto completo. «Sin avisos publicados» exige una respuesta reconocida que lo declare. Un fallo o una consulta antigua no significa ausencia de avisos. El boletín puede incluir los próximos días: hay que comprobar las franjas y zonas.

**Transporte público: datos dentro del panel**

| Fuente | Acceso validado | Cobertura y actualización | Límites |
|---|---|---|---|
| Metro Bilbao | [API Open Data](https://www.metrobilbao.eus/es/open-data/dataset/api-guide), recurso JSON `/get/open_data/json/avisos/es?limit=500&offset=0` en `cms.metrobilbao.eus` | Avisos publicados de Metro; consulta cada 5 minutos | Filtra `is_published`, retirados y fecha de publicación futura. Conserva la hora original sin añadir una zona que el dato no declara. No calcula esperas ni retrasos. Atribución al operador. |
| Dbus | [Avisos del operador](https://dbus.eus/es/usuarios/avisos/) | Donostia, últimas publicaciones del listado; consulta cada 5 minutos | Se extraen fecha, líneas, título y enlace. Excluye noticias promocionales. Solo hechos y referencias breves; no reproduce artículos. Un cambio permanente publicado puede llevar meses en el listado. |
| Alavabus | [Avisos del operador](https://alavabus.eus/es/avisos) | Álava, listado público; consulta cada 5 minutos | Descarta promociones; interpreta intervalos con año explícito y eventos de día único identificables. Si falta finalización, lo indica. No deduce la vigencia de un aviso de su fecha de publicación. |

El panel presenta tarjetas por operador, iconos por tipo de afección, líneas, filtros y fechas. Muestra hasta 12 publicaciones por operador y permite incluir eventos con fecha final pasada. Las fechas en formato AAAA-MM-DD son fechas de calendario del operador, no instantes UTC. Una consulta parcial identifica qué operador falta. Un listado vacío no demuestra servicio normal. No hay un semáforo de puntualidad ni una monitorización completa de todos los operadores. Los demás accesos quedan agrupados al final.

Los datos de Metro son Open Data; Dbus y Alavabus se presentan mediante referencias breves a hechos y el enlace a su publicación. No se distribuye una copia de sus artículos, imágenes ni bases completas. La difusión pública debe mantener atribuciones y condiciones de cada proveedor.

**Actividad geomagnética y auroras**

El primer bloque de Comunicaciones muestra Kp numérico y en escala visual, su historia real de las últimas 24 horas, la puntuación local OVATION y las escalas oficiales G/S/R. Incluye fechas y distingue datos antiguos. El diálogo de actividad espacial utiliza el mismo componente. Los boletines y la previsión NOAA permanecen en el panel. No se vuelve a crear una ventana flotante de propagación.

Kp acepta valores 0–9 y descarta muestras futuras, vacías y duplicadas. La curva admite el intervalo real de tres horas; un hueco mayor interrumpe el trazo. OVATION usa las celdas que cubren el entorno de Euskadi, sin convertir la puntuación en probabilidad de ver una aurora. Oscuridad, nubes y horizonte condicionan la observación. G/S/R son indicadores planetarios de fenómenos distintos, sin confirmación de efectos locales ni estimación sanitaria. [NOAA SWPC](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast).

**Farmacias de guardia: viabilidad y datos necesarios**

Los tres buscadores de colegios oficiales están integrados en Emergencias y salud: [Álava](https://cofalava.org/farmacias-de-guardia/), [Bizkaia](https://www.cofbizkaia.eus/farmacias_de_guardia/) y [Gipuzkoa](https://www.cofgipuzkoa.eus/ciudadano/farmacias-gipuzkoa/farmacias-de-guardia-2/).

Es técnicamente posible colocar los turnos en el mapa. La página pública de Álava incorpora coordenadas, fecha, teléfono y turnos: se comprobaron 16 entradas para el 26/12/2026. Esto no equivale a 16 farmacias abiertas simultáneamente. Hay turnos de día, noche y localizados, y algunos cruzan la medianoche.

No se ha incorporado una extracción automática de esas bases. Los avisos legales de [Álava](https://cofalava.org/aviso-legal/) y [Gipuzkoa](https://www.cofgipuzkoa.eus/aviso-legal) restringen la reproducción sin autorización. No se ha validado una API con condiciones de reutilización suficientes para los tres territorios. Tampoco se han empleado accesos privados ni contactado a los colegios.

Una integración acordada necesitaría estos campos por turno:

| Campo | Tratamiento |
|---|---|
| Identificador de farmacia y turno, colegio y URL de origen | Evitar duplicados y conservar trazabilidad |
| Nombre, dirección, municipio, latitud y longitud | Coordenadas oficiales o geocodificación autorizada; no situar en el centro del municipio |
| Inicio y fin del turno con zona Europe/Madrid | Fechas ISO con desfase; considerar el turno iniciado el día anterior y cambios de hora |
| Modalidad de guardia y teléfono | Distinguir acceso presencial, guardia localizada y refuerzo |
| Última actualización y licencia/acuerdo de uso | Caducidad por turno; un fallo no debe mantener una farmacia marcada como abierta |

El mapa podría filtrar «de guardia ahora» y «próximo turno», abrir la ficha y mostrar cómo llegar cuando estos datos y sus condiciones estén disponibles. El prototipo actual conserva los buscadores oficiales y no añade una capa vacía.

**Radiación: valoración del nuevo botón**

La [red REA del CSN](https://www.csn.es/valores-ambientales-rea) es una fuente adecuada para tasa de dosis gamma ambiental cuando se dispone de fecha. Eso no identifica por sí solo un origen nuclear ni permite declarar un riesgo sanitario.

En la comprobación técnica, el catálogo público devolvió valores gamma en nSv/h sin hora de medida. Las series de una hora de Bilbao (7949469), Vitoria (7949485) y San Sebastián (210459) devolvieron listas vacías. Las series documentadas de 10 minutos y un día de Bilbao también devolvieron `[]`. No se recupera el adaptador retirado ni se presentan esas cifras como mediciones actuales.

Para radiofrecuencias no ionizantes, el [servicio oficial de estaciones radioeléctricas y niveles de exposición](https://digital.gob.es/telecomunicaciones-infraestructuras-digitales/areas-interes/inspeccion-telecomunicaciones/niveles-exposicion/servicio-estaciones-radioelectricas) ofrece información de comprobaciones y certificaciones. No se ha validado un flujo continuo de mediciones para Euskadi. Una ubicación de antena no es una medida de exposición. UVI, tasa gamma y escalas solares S son magnitudes diferentes y no se mezclan en un índice.

La consulta CSN sin fecha permanece retirada. En una revisión posterior se integra una alternativa oficial: medias diarias de la red radiológica del Gobierno Vasco con fecha de medición y modificación. El nuevo panel y capa se describen en [AMPLIACION_DATOS.md](AMPLIACION_DATOS.md). La medición RF continua sigue sin fuente validada.

**Fondos revisados**

Se retiran las tres URL WMTS U11 de geoEuskadi: devolvieron HTTP 500 con una página de error en las teselas de Bilbao y Donostia. No afecta al servicio URA V06GIS, cuya imagen de inundabilidad T100 sí se comprobó.

Los fondos CARTO claro y oscuro devuelven HTTP 200 y una imagen con el texto «API KEY REQUIRED». La inspección visual evita confundir esa respuesta con un mapa válido. Se eliminan del selector. No se solicita ni se incorpora una clave de pago.

Se mantienen cinco fondos: callejero OpenStreetMap, ortofoto PNOA, híbrido PNOA con etiquetas IGNBaseOrto, topográfico IGN MTN y relieve IGN. Se verificaron imágenes reales y la carga desde el navegador. El híbrido conserva posición y capas. Las ortofotos son la última cartografía publicada por el proveedor, sin fecha de captura uniforme ni carácter de imagen en directo. [Servicios PNOA](https://pnoa.ign.es/pnoa-imagen/visualizadores-y-servicios-web).


Revisión del 28/12/2026: localidad preferida compartida por cabecera, cuadro de mando, Meteorología, Ambiente y Astronomía; proximidad en cámaras y tráfico; Dirección en DEA; alertas leídas atenuadas e iconos; Bizkaibus y Cercanías de Bilbao y Donostia integrados; próximos perigeo y apogeo. Fichas, métodos y límites en [PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md](PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md).
