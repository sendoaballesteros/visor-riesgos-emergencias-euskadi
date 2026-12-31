Revisión del 27 de diciembre de 2026. Ampliación del Visor Interactivo de Riesgos y Emergencias de Euskadi, versión 0.3.0 en desarrollo.

**Cambios de consulta y presentación**

Los selectores de municipios se agrupan en este orden: Bizkaia, Gipuzkoa y Araba/Álava. Dentro de cada provincia se ordenan alfabéticamente. Si falta provincia se indica, sin asignarla por proximidad. Los selectores de zonas costeras, plataformas y estaciones mantienen sus categorías propias.

Astronomía tiene su propia ubicación, inicialmente Bilbao, independiente de Meteorología. Montaña comienza en Gorbea en cada apertura, aunque la visita anterior terminara en otra cumbre. Las otras catorce montañas siguen seleccionables durante la sesión. RESET restablece estas preferencias junto con el resto del visor.

La barra bajo los gráficos sirve para explorar los puntos de la serie. Muestra arriba la fecha y el valor; también puede manejarse con las flechas del teclado. El punto y la línea de selección se destacan en el gráfico. El indicador «Ahora» sigue señalando la hora real. La calidad de observación se representa de 0 a 100 y se identifica como estimación propia.

**Polen**

Se añaden explicaciones accesibles por ratón, pulsación y teclado para aliso, abedul, gramíneas, artemisa, olivo y ambrosía. El color representa concentración modelada: reducida, intermedia o elevada. Los valores ausentes o antiguos quedan en gris.

| Tipos | Reducida | Intermedia | Elevada |
|---|---:|---:|---:|
| Gramíneas y ambrosía | < 3 | ≥ 3 y < 50 | ≥ 50 |
| Aliso, abedul, artemisa y olivo | < 10 | ≥ 10 y < 100 | ≥ 100 |

Unidades: granos/m³. Son bandas orientativas del visor, con cortes de referencia de temporada y pico; no constituyen una escala clínica oficial completa ni un pronóstico personal de alergia. La leyenda y el método quedan visibles en Ambiente. Se conserva la fuente CAMS/Open-Meteo y su cobertura estacional. Véanse [el indicador de la AEMA](https://climate-adapt.eea.europa.eu/en/observatory/publications-data/analysis-data/cams-ground-level-pollen-forecast/cams-pollen-viewer) y [los datos del proveedor](https://open-meteo.com/en/docs/air-quality-api).

**Meteorología: lluvia y presión**

La tarjeta Lluvia y precipitación muestra precipitación, lluvia, chubascos y nevada del intervalo actual del modelo; acumulado del día local y de las próximas 24 horas; máximo horario y mayor probabilidad horaria de ese periodo. La nieve permanece en cm y los equivalentes líquidos en mm, sin sumarlos directamente. La probabilidad máxima horaria no se presenta como probabilidad acumulada de las 24 horas.

Se solicita un día pasado de valores modelados para completar el día local y calcular la tendencia de presión a tres horas. El cálculo exige dos valores horarios separados exactamente tres horas; si faltan, se indica. Se muestran ambas horas, el cambio en hPa y la evolución de presión. Los acumulados incompletos no se publican como totales. No son observaciones de una estación.

Punto de rocío, viento, rachas, fuerza Beaufort y dirección siguen disponibles con sus fechas. La dirección específica de la racha no se inventa. Los resúmenes diarios no quedan desplazados a ayer al añadir horas pasadas.

**Astronomía por fecha**

El selector permite representar fechas de 1900 a 2100 y hora local de Europe/Madrid. Al abrir se usa la fecha y hora actuales; «Hoy · ahora» las recupera durante la consulta. Se comprueban las horas inexistentes y repetidas por los cambios horarios.

Sol incluye inicio, fin y duración de la noche astronómica: centro solar a más de 18° bajo el horizonte. Luna muestra salida y puesta del día seleccionado, próxima luna llena, fase y distancia comparada con los extremos calculados en los 30 días anteriores y posteriores. La comparación no es un percentil ni un mínimo o máximo histórico.

El cronograma cubre desde el mediodía local hasta el mediodía siguiente. Distingue día, crepúsculo, oscuridad con Luna y oscuridad sin Luna. Una segunda franja muestra la Luna sobre el horizonte. La ventana sin Luna es la intersección de la noche astronómica y los intervalos con la Luna bajo el horizonte; aparecen sus horas y duración total. No se evalúan relieve, nubes ni luz artificial para ese intervalo geométrico.

«Qué pasa hoy en el cielo» resume la noche, la mejor ventana geométrica sin Luna, fases y extremos lunares de la fecha y posiciones de planetas en horas indicadas. En fechas distintas de hoy cambia su título. La guía no pretende enumerar todos los meteoros, satélites o fenómenos posibles. Se conserva [TheSkyLive](https://theskylive.com/es/guide?geoid=3128026) como consulta externa; su guía no se copia al visor.

El planetario final es una carta cenital interactiva, con Sol, Luna, siete planetas y 241 estrellas de referencia. Se puede cambiar orientación, hora, objeto, etiquetas y figuras orientativas de Orión y el Carro Mayor. Un objeto sobre el horizonte no garantiza visibilidad; de día se dibujan posiciones estelares de referencia con esa advertencia. Las estrellas usan coordenadas J2000 y precesión, sin movimiento propio; no es un catálogo completo del cielo. Atribución: [IAU/WGSN](https://www.iau.org/public/themes/naming_stars/), catálogo de 2022, [copia identificada de IAU-CSN](https://github.com/mirandadam/iau-starnames/blob/master/catalog_data/IAU-CSN.txt). La cabecera indica Creative Commons Attribution, sin versión especificada; se conserva esta referencia sin ampliarla al código original.

Las efemérides se calculan localmente con SunCalc y Astronomy Engine. La meteorología solo se ofrece dentro del horizonte real disponible. Seleccionar una fecha pasada o lejana no crea una previsión meteorológica para esa fecha. Las tablas NASA conservan la fecha de consulta actual del catálogo, sin simular un catálogo histórico.

**Ficha: riesgos de impacto NASA CNEOS / Sentry**

| Aspecto | Integración |
|---|---|
| Fuente y cobertura | [Sentry API](https://ssd-api.jpl.nasa.gov/doc/sentry.html), seguimiento global de posibles impactos; sin delimitación específica de Euskadi |
| Selección | Los 87 objetos con mayor probabilidad acumulada publicada en el resumen completo utilizable; orden numérico descendente |
| Campos | Diámetro estimado en metros, probabilidad acumulada en porcentaje, periodo evaluado, Palermo acumulada y máxima, escenarios y última observación |
| Actualización | Caché de seis horas; se muestra la consulta. Este resumen no incluye la hora de cálculo de cada análisis |
| Condiciones técnicas | Consulta desde servidor, sin llamadas JPL simultáneas; caché y agente identificable conforme al [uso de la API](https://ssd-api.jpl.nasa.gov/doc/) |
| Límites | Posibilidades orbitales que pueden revisarse o retirarse. Probabilidad referida al periodo de cada objeto; no es una alerta local ni un impacto confirmado |

Los encabezados ofrecen explicaciones al pulsar y los valores, al pasar el cursor. Diámetro estimado no significa medida exacta. La [escala de Palermo](https://cneos.jpl.nasa.gov/sentry/palermo_scale.html) es logarítmica y no se presenta como porcentaje. Se conserva aparte la tabla de aproximaciones de siete días, con su referencia temporal TDB; una aproximación y un riesgo de impacto son productos diferentes. No se recalculan órbitas ni probabilidades en este prototipo.

**Ficha: Montaña**

| Aspecto | Integración |
|---|---|
| Fuente | [Open-Meteo](https://open-meteo.com/en/docs), petición conjunta para 15 puntos con altitud solicitada |
| Cobertura | Gorbea, Anboto, Aizkorri, Txindoki, San Lorenzo, Tres Mares, Toneo, Peña Ubiña, Picu Urriellu, Torre Cerredo, Mesa de los Tres Reyes, Aspe, Monte Perdido, Balaitús y Aneto |
| Actualización | Caché de 15 minutos, dentro de la revisión general de cinco minutos. Validez, consulta, celda y altitud de la API separadas; ejecución del modelo no publicada |
| Variables | Temperatura, sensación, humedad, rocío, viento, rachas, Beaufort, dirección, precipitación, nevada, espesor del modelo, cota 0 °C, nubes y visibilidad; curvas de 72 horas y resumen de cinco días |
| Condiciones | Datos CC BY 4.0, Open-Meteo y proveedores; API gratuita no comercial. Coordenadas © OpenStreetMap contributors, ODbL 1.0, con enlace a cada punto |
| Límites | Predicción en celdas, no estación de cumbre. El espesor no es lectura de pista ni el nivel 0 °C equivale a cota de nieve. Sin estimación propia de aludes, estado de rutas o pistas |

**Ficha: webcams y directorios añadidos**

| Proveedor | Cobertura y forma de acceso | Fechas y renovación | Condiciones y límites |
|---|---|---|---|
| [Gorbeiako Aterpea](https://gorbeiakoaterpea.eus/es/aterpea/webcam/) | Una imagen del refugio, resuelta desde la página original | Catálogo cada cinco minutos; imagen bajo demanda. Consulta y modificación del archivo separadas | Derechos del proveedor. Dirección fechada variable; sin hora de captura verificable. Desde 1.6.4 la imagen resuelta también se muestra en Pages, con su fecha de catálogo y captura sin verificar |
| [Valdezcaray](https://www.valdezcaray.es/web-cam/) | Cuatro imágenes públicas: aparcamiento, principal, Colocobia y cota 1.800 | La cámara abierta se renueva cada cinco minutos y manualmente; se muestra modificación si consta | Derechos del proveedor; no se acredita licencia abierta de redistribución |
| [CANTUR / Alto Campoo](https://altocampoo.com/WEBCAMS/) | Calgosa, El Chivo y Tres Mares | Igual criterio de imagen y fecha | Se excluye una imagen antigua de Valle. No se extrae vídeo |
| [Albergues y Refugios / FAM](https://www.alberguesyrefugios.com/webcams) | Belagua, Linza, Lizara, Respomuso, Góriz, Pineta, Estós y La Renclusa | Igual criterio de imagen y fecha | Derechos de sus titulares; consulta bajo demanda, sin archivo histórico de imágenes |
| [Camaramar](https://www.camaramar.com/webcams/euskadi) | 42 accesos a fichas de costa y ríos, con buscador | Directorio comprobado; emisión y captura se consultan en su web | [Aviso legal](https://www.camaramar.com/aviso-legal): contenidos con derechos reservados; algunas funciones requieren cookies, registro o suscripción. Sin copia de señales o miniaturas |
| [SkylineWebcams](https://www.skylinewebcams.com/es/webcam/espana/comunidad-autonoma-vasca.html) | Cuatro accesos: Sestao, Lekeitio, La Concha y Urdaibai | No se atribuye actualidad a las miniaturas del catálogo | Sus [condiciones](https://www.skylinewebcams.com/es/terms-of-use.html) prevén el código oficial Insertar sin modificar y restringen la extracción. En esta versión se enlaza el reproductor original |
| [Outdooractive](https://www.outdooractive.com/es/webcams/pais-vasco/webcams-en-el-pais-vasco/227979585/) | Doce accesos a fichas del directorio público | Disponibilidad de la cámara no certificada por el listado | No se ha validado una señal propia reutilizable; se abre la ficha externa |

Las 16 imágenes de montaña se integran en modo local y en Pages desde 1.6.4. Se comprobaron imágenes JPEG HTTP 200; no implica que no puedan congelarse después. Los cuatro enlaces antiguos ensayados de Astún/Candanchú devolvieron 404 y se excluyen. La hora de consulta no se presenta como captura. Los enlaces a directorios no se contabilizan como cámaras cuya emisión haya sido validada.

**Verificación de esta ampliación**

Se aprobaron 97 pruebas automáticas y la comprobación de sintaxis de 65 archivos JS/CJS. Incluyen ausencia frente a cero, bandas de polen, agrupación municipal, calendarios con cambios horarios, partición nocturna, acumulados incompletos, presión a tres horas, selección de los 87 objetos, exclusión de formatos incompatibles y orden de las celdas de montaña.

En navegador se comprobaron fechas de 2000 y 2030, vuelta a hoy, planetario y selección de Saturno, 87 filas de Sentry y ayuda de probabilidad, barra de calidad, lluvia y presión; webcam de Gorbea y de Valdezcaray, selección de Aneto y búsqueda Getaria en Camaramar. Revisión a 390 px sin desbordamiento horizontal del contenido, con las tablas desplazables dentro de su contenedor. Copia estática bajo `/proyecto/` comprobada para Montaña, webcams, fecha futura, planetario y Sentry. El servidor estático temporal se detuvo tras la prueba.

La copia de datos del 27/12/2026 contiene 33 fuentes: 30 disponibles y tres parciales (mareas observadas, hidrología y agregado de aire). Las faltas de estaciones se conservan explícitas. Esta validación no certifica el visor para uso operativo de emergencias.


Revisión del 27/12/2026: Sismología con registros miniSEED reales, helicorder y comparación; última pestaña Mi cuadro de mando con 104 indicadores, 21 escenarios, hasta veinte tarjetas y dos webcams, perfiles locales y exportación JSON. RAR se incorpora al mapa radiológico conservando la fecha original y sin asignar una agregación no publicada. Hidrología permite cuatro selectores y curvas de caudal. Las ayudas de observación y mareas, tamaños de gráficos y disposición de tarjetas se han revisado. Véase [AMPLIACION_SISMICA_CUADRO.md](AMPLIACION_SISMICA_CUADRO.md) para fuentes, arquitectura, verificaciones y límites. Suite actual: 122 pruebas aprobadas.


**Revisión 31/12/2026 · versión 1.6.5: fechas de las webcams**

El recolector consulta cada cinco minutos las cabeceras de las 16 imágenes mediante HEAD, con hasta cuatro peticiones simultáneas. Si el proveedor rechaza HEAD con 405 o 501, se comprueba la imagen por GET sin guardarla. Se conserva Last-Modified como fecha del archivo, separada de la consulta y de una captura no confirmada. Una comprobación fallida conserva su última fecha válida únicamente si corresponde a la misma URL. No se renueva artificialmente al publicar otro catálogo.

Cámaras, Montaña y las webcams de proximidad muestran las fechas en hora local. Se destaca como antigua una imagen cuya fecha supera una hora; el aviso indica posible congelación sin afirmar una avería. La ausencia de fecha o una comprobación fallida, antigua (más de 15 minutos) o con catálogo pendiente genera un aviso de actualización sin verificar. Una fecha reciente tampoco prueba que los píxeles cambien. No se deduce la captura de un nombre de archivo sin zona horaria, no se emplea OCR y no se mantiene un archivo de fotografías. Las renovaciones en Pages dependen de GitHub Actions y pueden retrasarse.

La validación de las cabeceras obtuvo fechas válidas para las 16 cámaras; las tres imágenes de Alto Campoo seguían fechadas el 30/12/2026 y activaban el aviso. La carga visual de las 16 se comprobó en la revisión previa.
