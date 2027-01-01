**Visor Interactivo de Riesgos y Emergencias de Euskadi · versión 1.8.0**

[Acceder al visor](https://sendoaballesteros.github.io/visor-riesgos-emergencias-euskadi/) · [Repositorio](https://github.com/sendoaballesteros/visor-riesgos-emergencias-euskadi).

Publicación de releases en Zenodo conservando el DOI general: [configuración de la automatización](ZENODO_AUTOMATICO.md).

**Cita del proyecto** — Ballesteros Peña, S. (2026). *Euskadi Observa: Visor interactivo de riesgos y emergencias de Euskadi* (versión 1.7.2) [Software]. Zenodo. [10.5281/zenodo.25657970](https://doi.org/10.5281/zenodo.25657970). Este DOI representa todas las versiones. La primera entrega conserva su DOI específico [10.5281/zenodo.25657971](https://doi.org/10.5281/zenodo.25657971).

Cambios de esta entrega: [VERSION_1.8.0.md](VERSION_1.8.0.md). Compartir vistas y capturas con QR, avisos por zonas AEMET/Meteoalarm con filtros y correcciones de Euskalmet, sismología y dirección del viento. Revisión anterior: [VERSION_1.7.2.md](VERSION_1.7.2.md). Sincronización de zonas de Costa activada por defecto, con desactivación voluntaria guardada. Revisión anterior: [VERSION_1.7.1.md](VERSION_1.7.1.md). Sincronización opcional y bidireccional de las zonas de los dos bloques de Costa, con selección independiente al desactivarla. Revisión anterior: [VERSION_1.7.0.md](VERSION_1.7.0.md). Botones para volver a la localidad de referencia, antigüedad visible, aviso de nueva versión y selección por proximidad en los dos bloques de Costa. Revisión anterior: [VERSION_1.6.7.md](VERSION_1.6.7.md). Selección inicial de la zona o estación de Portus más próxima a la localidad de referencia de Preferencias. Revisión anterior: [VERSION_1.6.6.md](VERSION_1.6.6.md). Gráficas oficiales de Portus en Costa, con selección de ubicaciones, mediciones y predicciones y fechas diferenciadas. Ficha: [PORTUS_COSTA.md](PORTUS_COSTA.md). Revisión anterior: [VERSION_1.6.5.md](VERSION_1.6.5.md). Fecha del archivo y avisos de antigüedad o actualización sin verificar en las webcams de refugios y esquí. Revisión anterior: [VERSION_1.6.4.md](VERSION_1.6.4.md). Recuperación de la imagen del Refugio de Gorbea en GitHub Pages, Montaña, Cámaras y Mi cuadro de mando. Revisión anterior: [VERSION_1.6.3.md](VERSION_1.6.3.md). Recuperación de catálogos de cámaras y selector ampliado en Mi cuadro de mando. Revisión anterior: [VERSION_1.6.2.md](VERSION_1.6.2.md). Publicación automática de releases estables en la familia DOI existente de Zenodo. Revisión anterior: [VERSION_1.6.1.md](VERSION_1.6.1.md). La tabla respeta «Solo avisos activos» y destaca los estados recientes. Estados de puertos de montaña con respaldo de Bizkaimove y GeoAraba: [VERSION_1.6.0.md](VERSION_1.6.0.md). Revisión previa: [VERSION_1.5.1.md](VERSION_1.5.1.md). Funcionamiento y cobertura del filtro: [VERSION_1.5.0.md](VERSION_1.5.0.md). Filtro de municipio vinculado al territorio y sincronizado entre tablas y mapa. Se conservan las revisiones anteriores en [VERSION_1.4.0.md](VERSION_1.4.0.md), [VERSION_1.3.0.md](VERSION_1.3.0.md), [VERSION_1.2.0.md](VERSION_1.2.0.md) y [VERSION_1.1.0.md](VERSION_1.1.0.md). El historial de la primera entrega se conserva en [VERSION_1.0.0.md](VERSION_1.0.0.md).

Visor público informativo, académico y divulgativo de Euskadi y su entorno. Autor: Sendoa Ballesteros Peña, Euskal Herriko Unibertsitatea / Universidad del País Vasco (EHU). Contacto: sendoa.ballesteros@ehu.eus. La afiliación no supone respaldo institucional. No sustituye a ES-Alert, SOS Deiak, Protección Civil ni al 112.

Ejecuta `Iniciar-mapa.cmd` o `Iniciar-mapa.ps1`. Se abre en [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Requiere Node.js 24 o posterior y conexión para renovar fuentes y cartografía. Las bibliotecas están incluidas; no requiere npm. `Detener-mapa.ps1` detiene únicamente el proceso registrado de este prototipo.

El servidor escucha en 127.0.0.1. La caché y los registros quedan por defecto en `../../work/mapa-cache` respecto de esta carpeta; puede cambiarse con `EUSKADI_CACHE_DIR`. Conserva la caché entre reinicios para respetar el límite de HamQSL. Abrir el HTML como archivo local no equivale a servir una aplicación web.

La interfaz conserva las capas utilizables del prototipo y retira las fuentes bloqueadas o sin datos verificables y añade cuadros de mando para meteorología/UV, hidrología, mareas, costa, montaña, incendios, ambiente, tráfico, movilidad, emergencias, comunicaciones, cámaras, astronomía y alertas; los recursos/DEA se agrupan en Emergencias y salud. La propagación HF está dentro de Comunicaciones / Radio. Las capitales muestran amanecer y ocaso y la cabecera incluye una mini curva de Bilbao; diferencia medida reciente de previsión MSL. «Acerca de» se abre desde el pie. Incluye callejero OpenStreetMap, ortofoto PNOA, híbrido con etiquetas IGN, topográfico y relieve IGN, temas visuales y preferencias locales. La presencia de un módulo no implica que todos sus proveedores estén automatizados: las referencias externas y las fuentes bloqueadas están identificadas.

Se consulta el conjunto cada cinco minutos y se mantiene el botón manual. Cada fuente respeta su propio intervalo mínimo: no se fuerza a un inventario a cambiar cada cinco minutos ni se consulta HamQSL más de una vez por hora. La consulta se diferencia de la observación o emisión. Un fallo conserva la última respuesta como copia antigua o muestra datos no disponibles. Con la página cerrada no hay monitorización garantizada.

La ampliación actual incluye Astronomía por fecha, noche sin Luna, planetario, 87 objetos de Sentry, lluvia y presión a tres horas, polen con colores, agrupación municipal y Montaña. Gorbea aparece inicialmente en cada apertura y permanecen las otras catorce opciones. Las 16 webcams de montaña y los 58 accesos de Camaramar, SkylineWebcams y Outdooractive tienen disponibilidad y forma de acceso diferenciadas. Detalles y fichas: [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md).

**Distribución estática**

`public/` funciona sin servidor de API si contiene JSON en `public/data/live/`. El paquete incluye una copia fechada de la validación. Caduca y se identifica como antigua si no se renueva. Para generar datos nuevos desde esta carpeta:

```powershell
node --use-system-ca scripts/collect.cjs
```

El recolector utiliza `.runtime-cache/`, cuatro consultas concurrentes y caché por proveedor. La interfaz sirve los JSON desde rutas relativas, incluidas rutas de repositorio como `/proyecto/`. Las lecturas de estaciones y aire usan las API públicas con CORS, con copias de algunas estaciones de referencia como alternativa. Las cámaras usan su URL pública bajo demanda; el proveedor puede bloquear la carga o mantener una imagen sin señal. No se utiliza un proxy público para evitar restricciones.

El workflow [.github/workflows/pages.yml](.github/workflows/pages.yml) está preparado para recoger datos y desplegar `public/` cada cinco minutos. La publicación utiliza el repositorio enlazado arriba. Véase [PUBLICACION.md](PUBLICACION.md). El botón Actualizar en estático vuelve a descargar lo publicado; no inicia una ejecución de Actions.

**Fuentes retiradas**

Las integraciones no utilizables se han retirado de la interfaz y del recolector. Se conserva el registro técnico en [FUENTES_RETIRADAS.md](FUENTES_RETIRADAS.md).

**Documentación y comprobaciones**

- [FUENTES.md](FUENTES.md): fichas, frecuencias, coberturas, condiciones y límites.
- [INFORME_IMPLEMENTACION.md](INFORME_IMPLEMENTACION.md): matriz de lo implementado y lo pendiente.
- [METODOS.md](METODOS.md): unidades, umbrales, mareas, gráficos, astronomía y alertas.
- [COMPROBACIONES.md](COMPROBACIONES.md): pruebas y límites de la verificación.
- [LICENSE.md](LICENSE.md), [CITATION.cff](CITATION.cff), [.zenodo.json](.zenodo.json) y [PUBLICACION.md](PUBLICACION.md): autoría y citación.

DOI del proyecto: [10.5281/zenodo.25657970](https://doi.org/10.5281/zenodo.25657970).

Pruebas:

```powershell
node --test *.test.cjs
```

No se han contratado servicios ni incorporado analítica. Los materiales de terceros conservan sus licencias. El código original de Euskadi Observa se distribuye bajo la [licencia MIT](LICENSE). La documentación y los contenidos divulgativos originales se distribuyen bajo CC BY 4.0.

Revisión del 26/12/2026: avisos Euskalmet en la cabecera; datos de Metro Bilbao, Dbus y Alavabus dentro del panel; actividad geomagnética y auroras con indicadores y evolución Kp. Se retiran los fondos que devolvían errores o exigían clave. Véase [INTEGRACIONES_NUEVAS.md](INTEGRACIONES_NUEVAS.md) para fuentes, límites y viabilidad de farmacias y radiación.

Nuevos datos: [AMPLIACION_DATOS.md](AMPLIACION_DATOS.md) describe la radiación diaria del Gobierno Vasco, la cuarta tarjeta meteorológica y la búsqueda de localidades, los valores de aforo en tabla y las cuatro tarjetas de calidad ambiental. La entrega contiene 27 agregados de fuentes y consultas meteorológicas individuales bajo demanda. Las tarjetas mantienen tamaños y distribución comunes.

**Últimos cambios**

Mareas y Costa separados, once sectores costeros con datos y brújulas de procedencia; minigráfico de Bilbao o Donostia/Pasaia, inicialmente Bilbao. Comunicaciones incluye ayudas y colores según escalas publicadas. Ambiente añade ayuda y categoría de cada contaminante. Radiación permite ver medias de 7, 14 o 30 días. El mapa abre sin capas temáticas, RESET devuelve el visor al inicio y el aviso de fuentes tiene cierre X. Detalles, límites y comprobaciones en [FUNCIONES_RECIENTES.md](FUNCIONES_RECIENTES.md).

Polen en Ambiente, punto de rocío, tarjeta de viento con Beaufort y dirección, y Sol/Luna separados con comparación de distancia: [POLEN_METEO_ASTRO.md](POLEN_METEO_ASTRO.md).


Revisión del 27/12/2026: Sismología con registros miniSEED reales, helicorder y comparación; pestaña Mi cuadro de mando junto a Mapa con 104 indicadores, 21 escenarios, hasta veinte tarjetas y dos webcams, perfiles locales y exportación JSON. RAR se incorpora al mapa radiológico conservando la fecha original y sin asignar una agregación no publicada. Hidrología permite cuatro selectores y curvas de caudal. Las ayudas de observación y mareas, tamaños de gráficos y disposición de tarjetas se han revisado. Véase [AMPLIACION_SISMICA_CUADRO.md](AMPLIACION_SISMICA_CUADRO.md) para fuentes, arquitectura, verificaciones y límites. Suite actual: 122 pruebas aprobadas.


Revisión posterior del 27/12/2026: flechas en el menú, favoritos y filtro del cuadro de mando, RESET selectivo con favoritos predeterminados, ocho cámaras y eventos sísmicos debajo de los registros. Se añade Tormentas con imágenes oficiales de Euskalmet, actividad eléctrica EUMETSAT LI y radar de precipitación separado. Catálogo: 105 indicadores. Suite: 141 pruebas aprobadas. Fuentes, comprobaciones y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

SITUACIÓN incorpora la capa seleccionable «Rayos y tormentas»: superposición LI de satélite, consulta separada del mapa oficial LINET, fechas y leyenda diferenciadas. Meteorología incluye explicación de UVI con ayuda al pasar el cursor, pulsar o usar el teclado. Detalles y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

El mapa principal incluye reproducción y selección horaria de la última hora del satélite en «Rayos y tormentas». Meteorología presenta tarjetas independientes de Temperatura, Precipitación, Visibilidad y Nubosidad. Verificación: 138 pruebas aprobadas y revisión en navegador a tamaño normal y 390 px. Detalles en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

Mi cuadro de mando incluye «Solo favoritos» para filtrar las tarjetas sin eliminarlas. Sismología incorpora nombres oficiales de localidades o emplazamientos FDSN junto a los códigos y separa Estación principal y Comparar con en dos filas. Suite de esta revisión: 141 pruebas aprobadas. Fuentes, límites y comprobaciones en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

«Solo favoritos» de Mi cuadro de mando conserva su estado al cerrar y volver a abrir el visor en el mismo navegador. RESET de Preferencias devuelve el filtro a su estado inicial. Verificación: 143 pruebas aprobadas y comprobación en navegador.

Cabecera lunar con porcentaje y acceso directo a la tarjeta de la Luna; avisos de Euskalmet con fondo según su nivel oficial; marca de hora actual en el cronograma nocturno y eje vertical en km en la evolución de distancia lunar. Suite actual: 147 pruebas aprobadas. Detalles en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).


Revisión del 28/12/2026: localidad preferida compartida por cabecera, cuadro de mando, Meteorología, Ambiente y Astronomía; proximidad en cámaras y tráfico; Dirección en DEA; alertas leídas atenuadas e iconos; Bizkaibus y Cercanías de Bilbao y Donostia integrados; próximos perigeo y apogeo. Fichas, métodos y límites en [PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md](PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md).

Revisión posterior del 28/12/2026: vuelos de Bilbao/Loiu integrados con el módulo gratuito de Flightera y fecha de actualización del panel diferenciada de la consulta; línea Ahora en el gráfico del día civil; cabecera Reducir/Ampliar; X para quitar cámaras previsualizadas. Fuentes, condiciones y comprobaciones en [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md).


Revisión del 28/12/2026: filtro de vuelos Todos / Solo retrasados o cancelados; preferencias con borrador y botón Actualizar; localidad de referencia y puerto cercano; situación meteorológica y UVI compacto con colores; reloj amarillo sin recuadro y segundos menores; ubicación opcional bajo el reloj con formatos de coordenadas; hasta doce cámaras. Adaptación estática bajo ruta de repositorio comprobada. Detalles y límites en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md) y [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md). Suite actual: 174 pruebas aprobadas.


La ventana de localización permite centrar el mapa y mostrar la posición del navegador con su precisión. Los marcadores se retiran al olvidar la ubicación y no se guardan. Comprobado en local y modo estático; suite actual: 180 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


La ficha Mi ubicación incorpora Actualizar y renovación automática cada cinco minutos mientras esté activada y la página permanezca abierta. Tema y territorio permite proponer la localidad del catálogo más cercana a la ubicación del navegador y guardarla con Actualizar. Se conservan las fechas y se identifican fallos y permisos denegados. Suite actual: 191 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


La opción de localidad más cercana se guarda como modo automático y actualiza la referencia con cada posición válida de la renovación de cinco minutos. Elegir un municipio concreto guarda el modo fijo. El modo automático persiste al reabrir y requiere permiso de ubicación; los fallos conservan la última referencia. Suite actual: 198 pruebas aprobadas. Detalles en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).


Revisión: Mi cuadro de mando con cinco escenarios, sin etiquetas de recomendado y tarjetas de 122 px de alto con detalles al pasar el cursor o pulsar ⓘ. Mi ubicación incorpora Seguir mi posición y Olvidar ubicación; Dejar de seguir en la barra del mapa detiene el centrado sin detener la renovación del marcador. Detalles, conservación de perfiles y comprobaciones en [CUADRO_COMPACTO.md](CUADRO_COMPACTO.md). Suite actual: 203 pruebas aprobadas.


Mi cuadro de mando carga automáticamente los indicadores al cambiar de escenario; Configuración libre conserva la selección. Se retira Incendios del selector y quedan cuatro opciones. Webcams de proximidad permite cuatro cámaras manuales, sin sugerencias. Se elimina Otras localidades y ubicación actual. Los perfiles y favoritos se conservan. Suite actual: 205 pruebas aprobadas. Detalles en [CUADRO_COMPACTO.md](CUADRO_COMPACTO.md).
