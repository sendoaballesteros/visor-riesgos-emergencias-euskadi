**Comprobaciones · Visor Interactivo de Riesgos y Emergencias de Euskadi 0.3.0 · 26/12/2026**

28 pruebas automáticas aprobadas con Node.js 24: parsers y geografía CAV con Treviño, coordenadas ausentes, puertos separados, conversión de unidades, cero/nulos/centinelas marinos, caché persistente y límite horario de HamQSL, radar con rutas firmadas, controles de bomberos bloqueados, mareas antiguas/QC/UTC, aire futuro/ICA, avisos desconocidos, ventana sísmica y entorno, NOAA antiguo/no local, UVI, horarios DEA conservadores, DST y deduplicación/lectura/indisponibilidad de alertas. Las pruebas sobre adaptadores retirados se conservan como regresión del código histórico y no indican que estén activos.

Comando: `node --test validacion.test.cjs ampliacion.test.cjs`.

135 peticiones HTTP de ampliación documentadas en VALIDACION_HTTP.csv. Un 200 de una página no acredita un feed de datos, actualidad o permiso de redistribución. Las observaciones de Zorrotza, Santa Clara y Gasteiz responden con medidas. El archivo estático contiene un manifiesto con fecha por fuente.

Revisión en navegador real: navegación de los 17 módulos antes de trasladar Acerca de al pie; comprobación posterior de ese acceso, afiliación EHU completa y ausencia del selector solar. Propagación HF visible en Comunicaciones / Radio, cambio día/noche comprobado y ausencia del panel sobre el mapa. Buscadores de los tres colegios farmacéuticos accesibles desde Recursos y emergencias. No se solicitó la localización del usuario ni permiso de notificaciones.

Modo estático bajo `http://127.0.0.1:8766/proyecto/`: carga de mapas y JSON desde el prefijo, lectura directa de Zorrotza con CORS, navegación y mosaico bajo demanda. La consulta devolvió temperatura, humedad, viento, racha y precipitación reales; no se utilizó un proxy público.

Gráficas de mareas: selección de siete días, deslizador por teclado con fecha/altura y punto actual interpolado visible. Cartografía: teselas IGN MTN y RainViewer cargadas, inundabilidad URA activada con escenario T100. Móvil: revisión a 390×844, sin desbordamiento horizontal del documento; reloj y bloques adaptados. La cabecera y el pie mantienen su lugar y los temas son seleccionables.

Límites: comprobación funcional local, no certificación de accesibilidad ni prueba de carga pública. No se ha ejecutado el workflow en GitHub ni un depósito en Zenodo. Los cambios de disponibilidad de cada proveedor siguen siendo posibles. Las notificaciones y el sonido son optativos y no se probaron mediante un aviso real artificial. No se simularon incidentes para presentarlos al usuario.

Última revisión de interfaz: mini curva de Bilbao visible sobre la fase lunar, identificada como previsión MSL cuando no hay lectura reciente. Radar arrastrado mediante puntero hasta quedar completamente fuera del área del mapa; opción «Al lateral» comprobada, con posición estática dentro del panel de capas. Sin errores de consola en esa revisión.

Tarjetas superiores revisadas después del cambio visual: tres iconos meteorológicos SVG, temperatura destacada, mínimas/máximas/UVI y seis bloques solares (amanecer/ocaso). Revisión a 390×844: sin desbordamiento horizontal, tres tarjetas visibles y mini curva sobre la fase lunar. El título oficial se muestra en cabecera, navegador y citación.

Revisión ampliada del 26/12/2026, 19:05 UTC: 37 pruebas automáticas aprobadas con `node --test *.test.cjs`. Incluyen formatos de los tres operadores, fallos parciales, fechas abreviadas, rangos con cambio de año, eventos finalizados, exclusión de promociones y saneamiento de la historia Kp. Se comprueba sintaxis de 19 archivos JavaScript/CJS y presencia de recursos locales.

Se revisan imágenes reales de los fondos. GeoEuskadi U11 devuelve 500 en teselas de Bilbao y Donostia. CARTO devuelve imágenes de clave requerida, aunque el HTTP sea 200; se retiran esos fondos. Navegador: callejero OSM, ortofoto PNOA, híbrido con dos capas IGN, topográfico MTN y relieve cargados. Inundabilidad T100 y radar RainViewer muestran teselas cargadas sobre el híbrido, sin imágenes fallidas en las capas base observadas.

Tarjeta Euskalmet visible bajo Luna/marea; abre el boletín y muestra consulta y ausencia de avisos solo con respuesta reconocida. Transporte muestra los tres operadores dentro del visor; buscar línea 26 y filtrar Dbus devuelve el aviso de las líneas 26/41/B4. Se comprueba también a 390×844, sin desbordamiento horizontal. Emergencias y salud contiene una sola tarjeta de farmacias y un solo buscador DEA; buscar Elciego devuelve la instalación correspondiente. No quedan la pestaña Recursos ni el bloque genérico Información oficial.

Comunicaciones abre con los indicadores Kp/OVATION y tres tarjetas G/S/R. La curva Kp contiene segmentos entre muestras reales separadas tres horas y fecha de cada punto. Se conservan propagación, SDR y boletines. La versión estática bajo `/proyecto/` carga movilidad, cabecera Euskalmet y panel espacial desde los JSON publicados. No se detectan errores de consola en la revisión final. Se cierra el servidor estático temporal y se mantiene el servidor principal local.

Revisión 26/12/2026 19:31 UTC: 50 pruebas aprobadas. Cuarta tarjeta meteorológica y tres fijas con idéntica altura y coordenadas verticales de iconos y horas solares; a 390×844, cuatro tarjetas de 207 px de alto. Ambiente con cuatro tarjetas de igual altura y 35 municipios disponibles en la comprobación; cambio a Getxo y datos/ICA reales con fecha. Se detectaron y separaron filas horarias de relleno con ceros. En estático `/proyecto/`, Durango carga predicción directa con CORS y aparecen las cuatro tarjetas ambientales y niveles de aforo. Tabla: Antoñana muestra 0,36 m y 0,09 m³/s con hora original. Radiación muestra media del 25/12 y modificación del 26/12, consulta con hora separada. No se detectaron errores de consola en la revisión.

Color del ICA: comprobadas las cinco categorías, ausencia y etiqueta desconocida. Navegador en temas claro y nocturno: cuadro de Buena verde claro y Muy buena verde, con el significado visible de ICA. Las cuatro tarjetas mantienen la misma altura. La leyenda muestra también Mejorable, Mala, Muy mala y Sin dato. Se conserva la categoría original de la fuente.

Revisión posterior del 26/12/2026: 66 pruebas aprobadas; sintaxis de 40 archivos JS/CJS validada. Mareas conserva cuatro curvas entre modelos y mareógrafos. Costa carga once sectores modelados y dos plataformas, permite cambiar a Hondarribia y Pasaia, conserva valores ausentes y muestra tres brújulas de procedencia. En móvil, tarjetas de 151,5 px con flechas y sin desbordamiento horizontal. Comunicaciones: ayuda de Kp, LoRa y SFI mediante cursor, pulsación y Escape; segunda pulsación en móvil cierra la ayuda. Colores de los siete estados de leyenda distintos; las referencias actuales G/S/R reciben su clase publicada. Tras compartir el motor de ayudas, NO₂ conserva su explicación. En estático `/proyecto/`, Costa y TTN cargan; RESET devuelve Mapa, cero capas, tema automático y Costa en Bilbao/24 h. No se observaron errores de consola. Véase [FUNCIONES_RECIENTES.md](FUNCIONES_RECIENTES.md).

Minigráfico: selección inicial Bilbao; al escoger Donostia, muestra Pasaia, su medición reciente y proveedor DAEM–AZTI/EUSKOOS. El clic abre Mareas. A 390 px, selector y gráfico miden 160 px y no producen desbordamiento. La ayuda de G se comprobó también dentro del diálogo geomagnético. El servidor estático temporal se detuvo después de la validación.

27/12/2026: 74 pruebas aprobadas y sintaxis de 47 archivos validada. Polen disponible en 38 municipios, cambio de tipo y localidad comprobado. Vitoria: punto de rocío 6,4 °C; Durango: 8,4 °C en la comprobación, con validez y consulta. Tarjeta de viento con fuerza, brújula y ausencia explícita de dirección específica de la racha. Luna: salida/puesta local, próxima llena y curva con indicador relativo entre los extremos calculados. En móvil, viento en una columna y polen en dos, sin desbordamiento horizontal observado. No se observaron errores de consola en la revisión. Detalles en POLEN_METEO_ASTRO.md.

Modo estático bajo /proyecto/: verificados punto de rocío, tarjeta de viento, 38 municipios y seis tipos de polen; Sol y Luna separados y control de la curva lunar con fecha y km. Sin errores de consola observados. Servidor de prueba detenido; visor principal conservado.


27/12/2026, cierre de esta ampliación: 97 pruebas aprobadas; sintaxis de 65 archivos JS/CJS validada. Copia fechada con 33 fuentes, 30 disponibles y tres parciales. Se comprobaron fechas astronómicas de 2000 y 2030, retorno a hoy, planetario y Saturno, 87 filas Sentry y ayuda de probabilidad; selección por teclado de la curva de calidad; lluvia y tendencia barométrica; Montaña con 15 puntos; imágenes de Gorbea y Valdezcaray; búsqueda de Getaria en Camaramar. Revisión a 390 px sin desbordamiento horizontal del contenido y prueba estática bajo /proyecto/. No se observaron errores de consola en las comprobaciones finales de estos paneles. Gorbea se restablece al abrir y el resto de montañas permanece seleccionable. Detalles y límites en [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md).


Revisión del 27/12/2026: Sismología con registros miniSEED reales, helicorder y comparación; última pestaña Mi cuadro de mando con 104 indicadores, 21 escenarios, hasta veinte tarjetas y dos webcams, perfiles locales y exportación JSON. RAR se incorpora al mapa radiológico conservando la fecha original y sin asignar una agregación no publicada. Hidrología permite cuatro selectores y curvas de caudal. Las ayudas de observación y mareas, tamaños de gráficos y disposición de tarjetas se han revisado. Véase [AMPLIACION_SISMICA_CUADRO.md](AMPLIACION_SISMICA_CUADRO.md) para fuentes, arquitectura, verificaciones y límites. Suite actual: 122 pruebas aprobadas.


Revisión posterior del 27/12/2026: flechas en el menú, favoritos y filtro del cuadro de mando, RESET selectivo con favoritos predeterminados, ocho cámaras y eventos sísmicos debajo de los registros. Se añade Tormentas con imágenes oficiales de Euskalmet, actividad eléctrica EUMETSAT LI y radar de precipitación separado. Catálogo: 105 indicadores. Suite: 141 pruebas aprobadas. Fuentes, comprobaciones y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

SITUACIÓN incorpora la capa seleccionable «Rayos y tormentas»: superposición LI de satélite, consulta separada del mapa oficial LINET, fechas y leyenda diferenciadas. Meteorología incluye explicación de UVI con ayuda al pasar el cursor, pulsar o usar el teclado. Detalles y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

El mapa principal incluye reproducción y selección horaria de la última hora del satélite en «Rayos y tormentas». Meteorología presenta tarjetas independientes de Temperatura, Precipitación, Visibilidad y Nubosidad. Verificación: 138 pruebas aprobadas y revisión en navegador a tamaño normal y 390 px. Detalles en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

Mi cuadro de mando incluye «Solo favoritos» para filtrar las tarjetas sin eliminarlas. Sismología incorpora nombres oficiales de localidades o emplazamientos FDSN junto a los códigos y separa Estación principal y Comparar con en dos filas. Suite de esta revisión: 141 pruebas aprobadas. Fuentes, límites y comprobaciones en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).


Revisión del 28/12/2026: 157 pruebas automáticas aprobadas. Preferencias compartidas, proximidad, direcciones DEA, lectura de alertas, incidencias SIRI/GTFS-RT y extremos lunares comprobados. Detalles, fuentes y límites: [PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md](PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md). Manifiesto de 36 fuentes: 32 disponibles y 4 parciales; en Bizkaibus falta la hora de generación aunque se dispone de consulta, vigencia y modificación HTTP del fichero.

Revisión final en navegador a 390 px: Preferencias, directorios de cámaras, movilidad y extremos lunares sin desbordamiento horizontal del documento (375 px útiles). Los filtros de búsqueda y proveedor de cámaras se mantienen al activar proximidad. Movilidad despliega el resto de avisos y encuentra la línea 3538 fuera de los primeros doce. Fechas de generación y modificación HTTP diferenciadas. La tarjeta de Loiu indica consulta externa; no presenta contadores ficticios. Se restauró el tamaño normal del navegador y se dejó Movilidad visible. Sin errores de consola en esa comprobación.


Revisión posterior del 28/12/2026: vuelos de Bilbao/Loiu integrados con el módulo gratuito de Flightera y fecha de actualización del panel diferenciada de la consulta; línea Ahora en el gráfico del día civil; cabecera Reducir/Ampliar; X para quitar cámaras previsualizadas. Fuentes, condiciones y comprobaciones en [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md).

Suite final: 163 pruebas aprobadas. El manifiesto mantiene 36 fuentes de recogida programada. Los vuelos se consultan bajo demanda y no se guardan en la distribución pública de datos. Se mantuvieron DOI del proyecto, autoría y condiciones de terceros.


Revisión del 28/12/2026: filtro de vuelos Todos / Solo retrasados o cancelados; preferencias con borrador y botón Actualizar; localidad de referencia y puerto cercano; situación meteorológica y UVI compacto con colores; reloj amarillo sin recuadro y segundos menores; ubicación opcional bajo el reloj con formatos de coordenadas; hasta doce cámaras. Adaptación estática bajo ruta de repositorio comprobada. Detalles y límites en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md) y [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md). Suite actual: 174 pruebas aprobadas.


La ventana de localización permite centrar el mapa y mostrar la posición del navegador con su precisión. Los marcadores se retiran al olvidar la ubicación y no se guardan. Comprobado en local y modo estático; suite actual: 180 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


La ficha Mi ubicación incorpora Actualizar y renovación automática cada cinco minutos mientras esté activada y la página permanezca abierta. Tema y territorio permite proponer la localidad del catálogo más cercana a la ubicación del navegador y guardarla con Actualizar. Se conservan las fechas y se identifican fallos y permisos denegados. Suite actual: 191 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


La opción de localidad más cercana se guarda como modo automático y actualiza la referencia con cada posición válida de la renovación de cinco minutos. Elegir un municipio concreto guarda el modo fijo. El modo automático persiste al reabrir y requiere permiso de ubicación; los fallos conservan la última referencia. Suite actual: 198 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


Revisión: Mi cuadro de mando con cinco escenarios, sin etiquetas de recomendado y tarjetas de 122 px de alto con detalles al pasar el cursor o pulsar ⓘ. Mi ubicación incorpora Seguir mi posición y Olvidar ubicación; Dejar de seguir en la barra del mapa detiene el centrado sin detener la renovación del marcador. Detalles, conservación de perfiles y comprobaciones en [CUADRO_COMPACTO.md](CUADRO_COMPACTO.md). Suite actual: 203 pruebas aprobadas.


Mi cuadro de mando carga automáticamente los indicadores al cambiar de escenario; Configuración libre conserva la selección. Se retira Incendios del selector y quedan cuatro opciones. Webcams de proximidad permite cuatro cámaras manuales, sin sugerencias. Se elimina Otras localidades y ubicación actual. Los perfiles y favoritos se conservan. Suite actual: 205 pruebas aprobadas. Detalles en [CUADRO_COMPACTO.md](CUADRO_COMPACTO.md).
