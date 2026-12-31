# Portus en Costa

Fuente: [Puertos del Estado · Portus](https://portus.puertos.es/). La [documentación oficial de las gráficas](https://portus.puertos.es/Portus/docs/documCharts.pdf) permite insertarlas en otras páginas. Se conservan el contenido y los controles originales. Los datos, las imágenes y las marcas de terceros mantienen sus derechos; la integración no les aplica la licencia del código del visor.

## Cobertura comprobada el 31/12/2026

El catálogo contiene 36 ubicaciones de la costa vasca: dos puertos, 16 localidades y 18 playas. Los puntos se obtienen del catálogo oficial de Portus y se asocian al punto de predicción que devuelve el propio servicio. Se mantienen los nombres originales y los identificadores. Lekeitio corrige únicamente la grafía «Lekeito» del catálogo, conservada en `originalName`. Las 36 ubicaciones usan 18 puntos de modelo distintos.

Se incluyen nueve estaciones próximas con combinaciones de variables verificadas: boyas de Pasaia II, Bilbao II, Abra-Zierbena y Bilbao-Vizcaya; sensores meteorológicos de Pasaia y cuatro estaciones del puerto de Bilbao. Sus incidencias publicadas se muestran como descripciones del catálogo, sin convertirlas en un diagnóstico del visor. La presencia de una estación en el selector no garantiza datos recientes de todos los parámetros ni la precisión de sus coordenadas durante una incidencia.

Las mediciones disponibles según estación son oleaje, viento, presión, temperatura del agua, temperatura del aire, corrientes y salinidad. Las predicciones seleccionadas son oleaje y viento. Se excluyen del bloque los gráficos de nivel del mar, marea y residuo, que permanecen en Mareas. Una boya exterior o un modelo marino no representa el detalle de una playa o una bocana.

## Fechas y funcionamiento

Los servicios públicos del propio visor de Portus proporcionan la última fecha de la variable medida y el periodo temporal de la predicción. Se valida el campo `Datetime` de las previsiones y se publican solo las referencias de fecha; los valores de la serie no se almacenan ni se vuelven a servir. No se calcula una supuesta emisión a partir de la primera hora prevista. La fecha de emisión no está disponible en este servicio.

Las fechas del texto se convierten desde UTC a Europe/Madrid. Las gráficas originales mantienen GMT/UTC. Cada parámetro o esquema conserva su propia fecha de consulta. Si falla una consulta, su fecha anterior no cambia. Si falla toda la recogida, se conserva la copia y el error de fuente. La ausencia de una fecha, un valor o una respuesta válida no equivale a cero.

Una medición con más de tres intervalos o 90 minutos, lo que sea mayor, se destaca como antigua. Una predicción se considera vencida cuando termina el periodo con valores disponibles. Una consulta con más de 15 minutos, o fallida, se identifica como pendiente de verificar. Son criterios orientativos y no sustituyen los controles de calidad que muestra Portus.

El recolector consulta los metadatos cada cinco minutos, con cuatro peticiones concurrentes como máximo. Las referencias de previsión se deduplican por punto de modelo y esquema. Pages puede retrasar o no ejecutar alguna recogida. Al abrir Costa se carga una sola gráfica, la seleccionada. Cambiar la selección, la renovación general de cinco minutos o el botón Actualizar Portus vuelve a consultar lo publicado y recarga el gráfico; no inicia por sí mismo un workflow de GitHub.

La interfaz no lee el contenido de un iframe de otro origen. El evento de carga confirma solo la página, no la existencia o actualidad de las series. Se mantiene el enlace directo a cada gráfica y se explica la ausencia de datos. El tamaño máximo previsto del gráfico es 487 píxeles de ancho y 280 de alto en escritorio, con adaptación a móvil.

## Validación

Se comprobaron los catálogos de ubicaciones y estaciones, los enlaces de cada combinación de parámetros y 63 referencias temporales: 27 de mediciones y 36 de previsiones. Las pruebas cubren formatos, valores nulos y cero, fechas futuras, periodos sin datos o desordenados, copias tras fallos, caducidad, orden territorial y rechazo de gráficos ajenos o de nivel del mar. La publicación se comprueba visualmente antes de crear el tag estable.

La documentación general también describe otros productos de Portus. No se ofrecen como datos locales confirmados si no se ha validado una estación o un punto concreto para ellos.

## Selección por localidad de referencia

Al abrir el visor, Costa propone la zona de predicción o estación de medición más próxima a la localidad de referencia de Preferencias. Se calcula la distancia en línea recta entre esa localidad y las coordenadas del catálogo de Portus, sin confundirlas con las del punto de modelo. Si no hay coordenadas utilizables, se conserva la referencia de respaldo de Bilbao. El desplegable mantiene todas las opciones y su orden territorial y alfabético.

La elección manual se conserva durante la sesión, también al cambiar de panel o actualizar datos. Se vuelve a proponer la ubicación más próxima al abrir de nuevo el visor o cambiar la localidad de referencia, incluida su actualización mediante «La localidad más cercana a mí». Las incidencias, fechas y límites de cobertura siguen mostrándose; proximidad no acredita una medición actual ni representatividad de toda la costa.
