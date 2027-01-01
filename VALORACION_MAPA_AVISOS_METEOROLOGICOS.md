# Avisos meteorológicos por zonas · AEMET / Meteoalarm

Capa incluida en la entrega 1.8.0, autorizada para publicación el 1 de enero de 2027. Se conserva el DOI general 10.5281/zenodo.25657970.

En **Mapa → Situación** se incorpora «Avisos AEMET / Meteoalarm», desactivada al abrir el visor. Se dibujan las zonas oficiales con amarillo, naranja o rojo. El relleno indica un aviso vigente; un borde discontinuo con relleno tenue identifica un aviso próximo, dentro de 72 horas. En una zona con avisos vigentes y futuros se prioriza el nivel vigente. La ficha permite consultar todos los periodos representados.

Al pulsar una zona aparecen el titular, descripción y recomendaciones originales de AEMET, el inicio y fin, la emisión y la última consulta válida. Las horas se presentan en Europe/Madrid. La leyenda separa emisión de AEMET, renovación del canal y consulta del visor; ofrece los enlaces oficiales y el aviso de retrasos de Meteoalarm. Los avisos vencidos se retiran sin esperar otra descarga.

## Fuentes y cobertura

| Fuente | Acceso y comprobación | Integración y límites |
|---|---|---|
| [Meteoalarm · Atom de España](https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-spain) | HTTP 200, sin clave; no admite lectura directa mediante CORS. | El colector selecciona únicamente entradas de Euskadi y descarga sus CAP públicos, con tres solicitudes concurrentes como máximo. |
| CAP de AEMET distribuido por Meteoalarm | Identifica emisor, nivel, zona, idioma, emisión, inicio y fin. | Se conserva el original en español. Se validan emisor, fechas con zona horaria, estado y ámbito públicos. Se deduplican mensajes y se procesan referencias de actualización y cancelación. |
| [AEMET · delimitación oficial](https://www.aemet.es/documentos/es/eltiempo/prediccion/avisos/plan_meteoalerta/AEMET-meteoalerta-delimitacion-zonas.zip) | ZIP público; capas terrestres y costeras EPSG:32630. | Nueve zonas de Euskadi convertidas a GeoJSON WGS84, sin simplificación, con seis decimales. El archivo conserva procedencia, huella del ZIP, conversión y atribución. |
| [Euskalmet](https://www.euskalmet.euskadi.eus/vamet/meteoadversa/es/webmet00-latest.html) | Mantiene su consulta y tarjeta propias. | Los niveles y zonas pueden diferir de AEMET. No se combinan ambos boletines. |

Las zonas terrestres son Cuenca del Nervión, Llanada alavesa, Rioja alavesa, Gipuzkoa litoral, Gipuzkoa interior, Bizkaia litoral y Bizkaia interior. Las costeras son Costa - Gipuzkoa litoral y Costa - Bizkaia litoral. La correspondencia se realiza con el nombre oficial exacto normalizado. Una zona no reconocida se informa como dato parcial y no se aproxima coloreando toda la provincia. Las pruebas verifican también Bilbao, Donostia, Vitoria-Gasteiz y Getxo contra esta cartografía.

El mapa de MSN se mantiene fuera de la integración: sus cabeceras impiden insertarlo en estos dominios. No se utilizan sus servicios internos.

## Filtros de fenómeno y periodo

Debajo del interruptor de la capa se presentan dos selectores: «Fenómeno» y «Mostrar avisos». La selección inicial es «Todos los fenómenos» y «Vigentes y próximos (72 h)». Se puede limitar a un fenómeno y a «Solo vigentes».

La clasificación utiliza el parámetro original awareness_type del CAP, con los códigos descritos en el [catálogo oficial de Meteoalarm](https://api.meteoalarm.org/edr/v1/collections?f=html). Se incluyen viento, lluvia, nieve y hielo, tormentas, niebla, temperaturas altas y bajas, fenómenos costeros, aludes, inundaciones, lluvia e inundaciones, incendios forestales, peligros marítimos y sequía. Los códigos ausentes o desconocidos se conservan en «Otros o sin clasificar», sin inferir el fenómeno a partir de la descripción.

Los filtros se aplican antes de agrupar por zona y calcular su nivel. Modifican los polígonos, las fichas y los contadores; no vuelven a descargar la fuente ni alteran sus fechas. Si no hay coincidencias se explica que el resultado corresponde a los filtros seleccionados. Cuando «Solo vigentes» oculta avisos próximos, se indica cuántos.

La leyenda identifica la selección. Los selectores se conservan localmente, se restablecen con el grupo Mapa de RESET y quedan incluidos en «Compartir vista», QR y captura. Los enlaces antiguos siguen funcionando con todos los fenómenos y ambos periodos. Abrir una vista compartida no sobrescribe los filtros guardados del destinatario.

## Actualización y ausencia de datos

El recurso participa en el ciclo manual y automático de cinco minutos. En local lo obtiene el servidor; GitHub Pages leerá el JSON del colector existente al desplegar esta entrega. No requiere claves en el navegador, servicios de terceros añadidos ni cambios en WordPress.

Si falla una descarga, se conserva la fecha de la última consulta correcta. Un fallo de fuente o una consulta con diez minutos de antigüedad retira los colores y muestra «Consulta pendiente o antigua». Una respuesta parcial se distingue de una respuesta completa sin avisos. Las zonas sin color no acreditan ausencia de peligro.

GitHub Actions puede retrasar o no ejecutar una recogida. Esta integración es informativa; no se ofrece como servicio operativo de alertas ni garantiza vigilancia continua. El límite de diez minutos se aplica con un temporizador de caducidad y al regresar a la pestaña.

## Reutilización

La [documentación de AEMET](https://www.aemet.es/es/eltiempo/prediccion/avisos/ayuda/) autoriza el uso con atribución. La cartografía se obtiene de AEMET, no de los archivos cartográficos de Meteoalarm.

Las [condiciones de Meteoalarm](https://meteoalarm.org/en/live/page/terms-and-conditions), apartado 5, permiten reutilizar los avisos bajo condiciones equivalentes a CC BY 4.0 con requisitos adicionales: conservar el original cuando se transforme su presentación, citar el servicio nacional emisor, mostrar la emisión, enlazar Meteoalarm y publicar su aviso de posibles retrasos. Para redistribución operativa exigen un retraso medio inferior a cinco minutos y máximo de diez; GitHub Actions no garantiza esos tiempos.

La capa identifica a AEMET, mantiene el texto original y sus periodos, enlaza el CAP y Meteoalarm y muestra el aviso de retrasos íntegro. Las capturas incorporan niveles, periodos, emisión y textos originales junto con el enlace y el aviso de retrasos. Los derechos de estos datos no se sustituyen por la licencia del código del visor.

## Verificación y mantenimiento

La consulta real de comprobación, a las **19:54:51 UTC del 1/1/2027**, recibió nueve registros de aviso para cinco zonas, sin errores de correspondencia. Renovación del canal: 19:38 UTC; última emisión de los mensajes recibidos: 17:30:10 UTC. Es una muestra local fechada, que no se presenta como actual cuando caduca.

La suite completa contiene **392 pruebas aprobadas**, incluidos ocho casos nuevos sobre filtros, clasificación, niveles por zona, RESET, enlaces y conservación de preferencias. La comprobación del visor completo en Chrome verifica recogida en el primer ciclo, capa desactivada inicialmente, ambos filtros y su inclusión en «Compartir vista», sin errores de ejecución. Las pruebas visuales comprueban tres niveles, avisos próximos, filtros combinados, resultados vacíos, fichas dentro del mapa y errores en escritorio y 390 px. Captura y QR admiten las 19 capas seleccionables y los filtros de avisos.

Archivos principales: official-warnings.cjs, public/official-warnings-data.js, public/official-warnings-map.js, public/official-warnings.css y public/data/aemet-warning-zones.geojson. El registro en server.cjs basta para que scripts/collect.cjs incluya el recurso en próximas recogidas.

Para regenerar la cartografía se utiliza scripts/prepare-warning-zones.cjs con la ruta del ZIP y, opcionalmente, un directorio de herramientas con proj4 2.23.1 y shapefile 0.6.6. Ni el visor estático ni su colector necesitan estas dependencias para funcionar.
