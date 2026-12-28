Revisión del 28 de diciembre de 2026

## Localidad de preferencia

Preferencias → Tema y territorio permite elegir una localidad del catálogo de Euskadi, agrupado por provincia y ordenado alfabéticamente. La elección se guarda en este navegador. Se utiliza al abrir el visor y al cambiar la preferencia en estos lugares:

- Cuarta tarjeta meteorológica de la cabecera.
- Localidad principal de Mi cuadro de mando.
- Meteorología y Astronomía.
- Cuarta tarjeta de Ambiente, entre los municipios con mediciones recibidas.
- Referencia inicial de proximidad en cámaras, directorios externos y tráfico.

Cada apartado permite cambiar su selector durante la consulta. Las referencias fijadas en tarjetas individuales del cuadro de mando permanecen fijadas. La preferencia inicial de una instalación nueva es Bilbao. En una instalación anterior se conserva como preferencia la localidad que estaba elegida en la cuarta tarjeta meteorológica. RESET conserva esta preferencia cuando no se restablece el grupo Preferencias.

Si Ambiente no dispone de la localidad elegida, se selecciona la referencia municipal con datos más próxima y se informa del cambio. Los valores siguen perteneciendo a la estación identificada; no se presentan como una medición del municipio preferido.

## Proximidad en cámaras y tráfico

Los tres directorios tienen un control «Ordenar por proximidad» y un selector municipal. La ordenación se activa al marcar la opción o cambiar el municipio. El filtro y la referencia se guardan en este navegador; al abrir prevalece como referencia inicial la localidad preferida. No se solicita GPS.

| Directorio | Distancia utilizada | Límites |
|---|---|---|
| Cámaras de tráfico y webcams | Línea recta entre la referencia municipal y las coordenadas publicadas de cada cámara | No representa distancia por carretera, orientación de la cámara ni área visible. Conserva búsqueda, proveedor, favoritas y selección de ocho cámaras. |
| Cámaras de costa y paisaje | Línea recta entre referencias municipales identificadas en el nombre del acceso publicado | Distancia aproximada entre municipios; no se atribuyen coordenadas exactas a una cámara sin ellas. Los accesos sin referencia verificable quedan al final. Incluye «Todos» y los tres proveedores. |
| Incidencias y cortes | Línea recta entre la referencia municipal y el punto publicado validado | Los avisos sin ubicación válida se conservan al final con «Sin coordenadas». No calcula itinerarios ni tiempos de llegada. |

Cuando un directorio no contiene la localidad preferida, utiliza la referencia disponible más próxima e indica su nombre y distancia. Los proveedores de costa y paisaje continúan siendo accesos externos: no se copian sus emisiones ni se acredita que estén emitiendo por el mero hecho de existir una ficha.

## Dirección de desfibriladores y alertas

La tabla de Desfibriladores y recursos de emergencia incorpora Dirección después de Municipio, tomada de `DIRECCION` del registro oficial. Cuando falta se muestra «No publicada». El registro no acredita acceso libre ni estado técnico actual.

Las tarjetas del Centro de alertas incluyen un pictograma y el nombre de la naturaleza del aviso. Al marcarlas como leídas, se neutraliza el fondo y el borde y se atenúan el distintivo y el icono. El texto y los datos permanecen legibles. La lectura se conserva cuando se renueva un mismo aviso; no equivale a que la incidencia haya finalizado ni desactiva avisos nuevos.

## Nuevas incidencias de movilidad

Se revisó [Horarios Bilbao](https://horariosbilbao.com.es/incidencias), que se conserva como consulta independiente complementaria. Para integrar datos se utilizan los recursos oficiales de cada operador.

| Fuente | Cobertura y actualización | Condiciones | Límites |
|---|---|---|---|
| [Open Data Bizkaia · alertas SIRI de Bizkaibus](https://www.opendatabizkaia.eus/es/catalogo/bizkaibus/recurso/alertas-servicio-siri) | XML público de CTB/Bizkaibus, consultado cada cinco minutos. Agrupa el mismo texto y periodo publicado en varias líneas. | CC BY 4.0, atribución a Open Data Bizkaia / CTB. | Conserva los códigos de línea originales, sin añadir prefijos supuestos. Distingue inicio y fin con su zona horaria. La respuesta comprobada no declara hora de generación ni fecha individual de publicación. La consulta y la modificación HTTP del archivo se etiquetan por separado. Esta carencia se presenta como información parcial. |
| [Renfe Data · incidencias y avisos](https://data.renfe.com/dataset/incidencias-avisos) | JSON GTFS-RT oficial. El catálogo declara actualización cada 20 segundos; el visor consulta cada cinco minutos. Rutas verificadas de Cercanías Bilbao y Donostia, o estaciones geolocalizadas dentro de Euskadi. | CC BY 4.0, atribución a Renfe Data. | La cabecera fecha el fichero completo, no cada aviso. Se conservan los intervalos publicados y se advierte si el fichero tiene más de 15 minutos, una hora futura o carece de fecha. No integra retrasos de trenes ni avisos sin referencia territorial verificable. |
| [Renfe Data · horarios Cercanías GTFS](https://data.renfe.com/dataset/horarios-cercanias) | Catálogo de referencia verificado el 28/12/2026: 17 identificadores de ruta de los núcleos 60 y 61 y 99 estaciones con coordenadas dentro de Euskadi. | CC BY 4.0, atribución a Renfe. | Copia reducida de identificación territorial, no datos de circulación en directo. Se debe revisar cuando cambien los identificadores del GTFS. Se conserva fecha, fuente y alcance en `public/data/renfe-scope.json`. |

Recursos comprobados mediante HTTP 200: [Bizkaibus XML](https://ctb-siri.s3.eu-south-2.amazonaws.com/bizkaibus-service-alerts.xml), [Renfe JSON](https://gtfsrt.renfe.com/alerts.json) y [GTFS de Cercanías](https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip).

La primera consulta integrada extrajo 26 avisos agrupados de Bizkaibus y 11 de Renfe en el ámbito admitido. Son cifras de esa consulta, no valores fijos. Se conservan Metro Bilbao, Dbus y Alavabus. Cada operador tiene estado y fecha propios. Un fallo de uno conserva los demás. El panel muestra los primeros doce avisos que cumplen los filtros, permite desplegar el resto y busca en todo el listado extraído. Los avisos con fecha final pasada se ocultan por defecto. Un listado vacío nunca acredita servicio normal. Euskotren, Bilbobus, Lurraldebus y TUVISA mantienen acceso externo, sin integración de avisos validada en esta revisión.

## Perigeo y apogeo

Distancia a la Luna muestra la fecha local y distancia geocéntrica del próximo perigeo y apogeo posteriores a la Fecha de Observación. Utiliza `SearchLunarApsis` y `NextLunarApsis` de [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js#SearchLunarApsis). El perigeo es el punto más cercano y el apogeo el más lejano de cada órbita. Las ayudas funcionan al pasar el cursor, pulsar o usar el teclado. Las distancias se miden entre los centros de Tierra y Luna. Un fallo de cálculo se muestra como ausencia de efeméride, sin introducir una distancia cero.

## Comprobaciones

Suite completa: 157 pruebas automáticas aprobadas con `node --test *.test.cjs`. Incluye coincidencia municipal antes de proximidad, conservación de puntos sin coordenadas, alias sin coincidencias parciales falsas, migración de preferencias, llegada tardía de datos ambientales, vigencia de avisos en la misma jornada, agrupación SIRI, filtro territorial de Renfe y cálculo físico de extremos lunares.

Navegador: cambio a Getxo propagado a los cinco paneles, persistencia al recargar, ordenación real de cámaras e incidencias, directorio «Todos» con 58 accesos, selección de referencia cercana para Durango, direcciones DEA, lectura e iconos de alertas y ayuda de perigeo. Se restauraron las preferencias originales tras las pruebas. No se simularon alertas ni se solicitó GPS o notificaciones.

La validación es funcional y local; no es una certificación de continuidad de los proveedores ni de uso operativo de emergencias.


## Aeropuerto de Bilbao / Loiu

Se revisaron [Infovuelos de Aena](https://www.aena.es/es/infovuelos.html?iata=BIO), la página de Bilbao y el [aviso legal de Aena](https://www.aena.es/es/aviso-legal.html). HTTP 200 en la comprobación del 28/12/2026. Aena indica que utiliza datos confirmados y estimaciones de las compañías y muestra horas locales. No se ha confirmado una API abierta, documentada y con permiso de republicación para este visor. Su aviso legal reserva la reproducción de contenidos y la integración en marcos, y pide que los enlaces se dirijan a su página principal salvo autorización.

Movilidad incorpora una tarjeta compacta de acceso a la consulta de vuelos de Loiu, identificada como consulta externa y sin contadores de retrasos o cancelaciones. El enlace abre la página principal de Aena; se indica cómo entrar en Infovuelos y elegir Bilbao (BIO). No se crea una fuente de vuelos en el manifiesto ni una falsa hora de actualización de vuelos.

[AirLabs documenta una API de horarios y estados](https://airlabs.co/docs/schedules), con clave obligatoria y cobertura variable por vuelo; permite estados y minutos de retraso cuando se publican. [Aviation Edge ofrece un producto específico para Bilbao](https://aviation-edge.com/airports-data/bilbao-airport-api-departures-arrival-schedules/) también con clave. Se valoran como alternativas sujetas a acceso autorizado y condiciones de redistribución, sin contratar ni crear cuentas. El resumen público de map.flights diferencia observaciones y estimaciones y no aporta una base libre verificada para confirmar todos los retrasos de llegadas. Se descarta como sustituto de un panel oficial de estado de vuelos.

Para una futura integración automática: identificar vuelo operativo y códigos compartidos para evitar duplicados, separar llegadas y salidas, conservar hora programada/estimada/real y fecha de actualización de cada registro, distinguir cancelación explícita de datos ausentes, y tratar las horas con su zona. La disponibilidad de API y permiso de publicación deben resolverse antes de conectar ese listado.


Revisión posterior del 28/12/2026: vuelos de Bilbao/Loiu integrados con el módulo gratuito de Flightera y fecha de actualización del panel diferenciada de la consulta; línea Ahora en el gráfico del día civil; cabecera Reducir/Ampliar; X para quitar cámaras previsualizadas. Fuentes, condiciones y comprobaciones en [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md).
