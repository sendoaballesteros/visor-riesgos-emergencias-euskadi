**Visor Interactivo de Riesgos y Emergencias de Euskadi 0.3.0 · ampliación del prototipo · 26/12/2026**

Se conserva la base utilizable del prototipo anterior, inventariado en [INVENTARIO_INICIAL.md](INVENTARIO_INICIAL.md), y se amplía con adaptadores, paneles y distribución estática. Las últimas indicaciones del autor prevalecen: se retiran las fuentes no utilizables, se trasladan radio y Acerca de, se actualiza la afiliación y se emplean los colegios de farmacéuticos. Se mantuvo una copia previa de trabajo. No se ha realizado una publicación externa.

| Área | Resultado de esta entrega | Límite que permanece |
|---|---|---|
| Funciones previas | Se mantienen las integraciones utilizables y se retiran las bloqueadas o sin dato verificable | Registro técnico de retiradas disponible |
| Interfaz global | Hora local/UTC, fecha, tarjetas con iconos meteo, temperaturas y amanecer/ocaso por capital, fase lunar y mini marea Bilbao; Acerca de en el pie; afiliación completa EHU | Mini curva medida reciente o previsión MSL claramente etiquetada |
| Fondos y temas | Callejero OpenStreetMap, ortofoto PNOA, híbrido con etiquetas IGN, topográfico MTN y relieve IGN; temas claro, oscuro, noche y automático | Retirados geoEuskadi U11 por HTTP 500 y CARTO por imagen de clave requerida; teselas sujetas a disponibilidad |
| Meteorología y UV | Predicción horaria/siete días, UV y cielo despejado, visibilidad, lluvia, viento y otras variables; observaciones Zorrotza/Santa Clara/Gasteiz; selector de proveedor | Sin segunda predicción AEMET autenticada, rayos en directo o alertas por umbrales propios |
| Hidrología | Aforos con lecturas/evolución, URA T10/T100/T500 | Sin predicción local automática o umbrales fluviales no publicados |
| Costa | Mareógrafos Bilbao/Pasaia y modelo MSL, curvas con ejes, cursor/teclado, ahora y 24/48/72 h/siete días; extremos horarios del modelo | Ceros distintos; sin residuo meteorológico, coeficiente local validado o almanaque náutico; medidas antiguas etiquetadas |
| Incendios | NASA FIRMS MODIS 24 h, desactivado al abrir como las demás capas | Anomalía no equivale a incendio confirmado; sin VIIRS vigente, perímetros activos o FWI local automatizado |
| Ambiente | Aire oficial con concentraciones e ICA cuando existe; UV separado | Catálogo CSN sin fecha retirado; nueva media diaria del Gobierno Vasco con fechas |
| Sismos | Últimas 24 h IGN/SismoLive, Euskadi + entorno, mapa/ficha/aviso informativo | Revisiones y retrasos; sin predicción o declaración de emergencia |
| Espacio | HamQSL, Kp/OVATION NOAA, G/S/R oficiales, probabilidades y boletines; avisos recientes | No garantiza aurora visible, interrupción local o riesgo directo para la población |
| Tráfico | Incidencias, cortes explícitos, cámaras y V16 NAP | Retirada la capa de congestión sin proveedor utilizable |
| Movilidad | Avisos integrados de Metro Bilbao, Dbus y Alavabus; tarjetas, líneas, fechas y filtros | Otros operadores como consulta externa; sin tiempos de espera ni seguimiento exhaustivo de retrasos/cancelaciones |
| ES-Alert | Retirados los controles y el adaptador no utilizable | No se ofrece monitorización ES-Alert |
| Bomberos | Retirado el adaptador/pestaña bloqueados | Se documenta el motivo técnico |
| Servicios y salud | Accesos de emergencias, Salud, AESAN, AEMPS y los tres colegios oficiales de farmacéuticos | Consulta en sus buscadores, sin guardias inventadas o datos privados |
| Comunicaciones | TTN/LoRa y Meshtastic, APRS externo, KiwiSDR Foronda y propagación HF integrada en el módulo | Retirados TTN Mapper, receptor sin respuesta y tarjetas de integración no disponible |
| Cámaras | Inventario previo, filtros, favoritas, mosaico bajo demanda de cuatro, renovación optativa, ampliación/proximidad; accesos públicos EITB/Gorliz | Captura no inventada; nuevas emisiones o coordenadas exactas sin derechos contrastados no integradas. Sin archivo de vídeo |
| Astronomía | Sol/Luna/planetas, fases/eventos, eclipse local, cielo esquemático, condiciones previstas e índice propio, CNEOS | Sin seeing o brillo medidos; meteoros y pasos ópticos ISS externos. TLE no equivale a paso visible |
| DEA | 3.435 registros, 639 con horario 24 h en la validación; mapa, búsqueda/ficha, localización voluntaria y ruta externa | Solo 24 h inequívoco interpretado; otros horarios/festivos desconocidos. No certifica acceso físico o mantenimiento ni calcula ruta propia |
| Otros recursos | Referencias Osakidetza, farmacias y 112 | Sin inventario operativo integrado de hospitales, guardias, refugios, puntos de agua o recursos desplegados |
| Alertas | Centro transversal, deduplicación, historial local, lectura/caducidad, categorías/umbral, sonido optativo y notificaciones con permiso | Sin push o garantía con web cerrada. Cortes y anomalías térmicas se clasifican como información |
| Actualización | Ciclo cinco minutos, botón independiente, caché y estados de antigüedad/error | No es una suscripción instantánea a bases de datos; datos nuevos aparecen en la consulta posterior |
| GitHub Pages | Rutas relativas, JSON, recolector Node y workflow; prueba con prefijo de repositorio | Preparado/probado localmente; sin repositorio remoto o despliegue ejecutado |
| Autoría/DOI/legal | Autor, afiliación sin aval, correo, CC BY de contenidos, privacidad/terceros, citación y DOI del proyecto | DOI 10.5281/zenodo.25657971. Código sin licencia adicional autorizada |

Las consultas reales y sus estados HTTP se conservan en el CSV de ampliación. El inventario distingue mediciones, registros, modelos, avisos y simples referencias externas. Un HTTP 200 no demuestra actualidad, ausencia de incidencias o permiso de redistribución.

Se comprobó la navegación completa, el modo estático bajo `/proyecto/`, una lectura directa de Euskalmet con CORS y móvil a 390×844. Véase [COMPROBACIONES.md](COMPROBACIONES.md). No se ha realizado una certificación de accesibilidad, auditoría operativa de emergencias ni prueba de carga pública.

Las prioridades que requieren decisiones adicionales son una fuente autorizada de congestión continua, un flujo oficial utilizable de ES-Alert y permisos específicos para ampliar la integración de imágenes/directorios. No se han contratado o publicado servicios. El DOI del proyecto y la licencia del código se tratan en [PUBLICACION.md](PUBLICACION.md).

El radar dispone de panel arrastrable fuera del mapa, movimiento con teclado y acoplamiento al lateral. El último manifiesto estático contiene 30 fuentes activas, con fechas individuales; las limitaciones de las fuentes retiradas permanecen solo en la documentación técnica.

Se retiran los botones fijos superiores de Radio y SDR. Ambos contenidos siguen disponibles dentro de Comunicaciones, sin duplicar accesos en la cabecera.

Situación y Preferencias se trasladan a la cabecera, junto a Estado de las fuentes. Se retiran sus accesos duplicados del menú de módulos y se conserva la navegación a sus respectivos paneles.

Centro de alertas se traslada también a la cabecera, junto a Estado de las fuentes, Situación y Preferencias. Conserva su contador de avisos sin leer y se retira del menú de pestañas.

Las tarjetas de las capitales incluyen sensación térmica prevista en °C y humedad relativa prevista en %. El indicador UV máximo previsto muestra valor, categoría y color: verde bajo, amarillo moderado, naranja alto, rojo muy alto y violeta extremo. Un valor ausente se identifica como sin dato, en gris.

Orden de los botones de cabecera: Preferencias, Situación, Centro de alertas y Estado de las fuentes.

Recursos y DEA se integran en Emergencias y salud. Se conserva el buscador, horarios, fichas, localización voluntaria y acceso al mapa, y se retira la pestaña separada. Se elimina el bloque genérico Información oficial.

La tarjeta de avisos Euskalmet queda bajo la Luna y la mini marea, con estado de consulta, fecha y apertura del boletín. Transporte integra tres operadores con categorías, líneas, fechas y filtros. Comunicaciones muestra Kp e historia de 24 horas, puntuación OVATION local y escalas oficiales G/S/R, junto a sus boletines. Se mantienen los accesos de farmacia a los colegios; la extracción cartográfica requiere datos con condiciones de reutilización acordadas. La radiación se ha valorado sin añadir valores sin fecha ni un panel vacío. Los fondos que fallan se sustituyen o se retiran. Detalles en [INTEGRACIONES_NUEVAS.md](INTEGRACIONES_NUEVAS.md).

Actualización posterior: radiación diaria del Gobierno Vasco con 8 estaciones y tres fechas diferenciadas; cabecera con cuarta localidad meteorológica seleccionable; panel meteorológico con catálogo y búsqueda de municipios; tabla de hidrología con niveles y caudales; Ambiente con tres tarjetas de capitales y una cuarta de municipio. Tamaños y distribución unificados. El panel radiológico ya tiene contenido fechado utilizable. Véase [AMPLIACION_DATOS.md](AMPLIACION_DATOS.md).

Revisión posterior: separación de Mareas y Costa, selector del minigráfico, ayudas y colores de Comunicaciones, evolución radiológica, contaminantes, RESET y cierre del aviso en [FUNCIONES_RECIENTES.md](FUNCIONES_RECIENTES.md). 66 pruebas aprobadas; las decisiones de inicio actuales sustituyen las iniciales.

Actualización del 27/12/2026: polen, punto de rocío, fuerza/dirección del viento y efemérides separadas de Sol y Luna se describen en [POLEN_METEO_ASTRO.md](POLEN_METEO_ASTRO.md). 74 pruebas aprobadas.


Ampliación posterior del 27/12/2026: fecha y hora astronómicas, noche sin Luna, cronograma, planetario local y guía diaria; 87 objetos de Sentry con métricas y ayudas; lluvia y tendencia barométrica; polen por colores y explicaciones; municipios agrupados; pestaña Montaña y webcams/directorios. Gorbea se restablece al abrir. 97 pruebas aprobadas. Véase [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md).


Revisión del 27/12/2026: Sismología con registros miniSEED reales, helicorder y comparación; última pestaña Mi cuadro de mando con 104 indicadores, 21 escenarios, hasta veinte tarjetas y dos webcams, perfiles locales y exportación JSON. RAR se incorpora al mapa radiológico conservando la fecha original y sin asignar una agregación no publicada. Hidrología permite cuatro selectores y curvas de caudal. Las ayudas de observación y mareas, tamaños de gráficos y disposición de tarjetas se han revisado. Véase [AMPLIACION_SISMICA_CUADRO.md](AMPLIACION_SISMICA_CUADRO.md) para fuentes, arquitectura, verificaciones y límites. Suite actual: 122 pruebas aprobadas.


Revisión posterior del 27/12/2026: flechas en el menú, favoritos y filtro del cuadro de mando, RESET selectivo con favoritos predeterminados, ocho cámaras y eventos sísmicos debajo de los registros. Se añade Tormentas con imágenes oficiales de Euskalmet, actividad eléctrica EUMETSAT LI y radar de precipitación separado. Catálogo: 105 indicadores. Suite: 128 pruebas aprobadas. Fuentes, comprobaciones y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).


Revisión del 28/12/2026: localidad preferida compartida por cabecera, cuadro de mando, Meteorología, Ambiente y Astronomía; proximidad en cámaras y tráfico; Dirección en DEA; alertas leídas atenuadas e iconos; Bizkaibus y Cercanías de Bilbao y Donostia integrados; próximos perigeo y apogeo. Fichas, métodos y límites en [PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md](PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md).


Revisión posterior del 28/12/2026: vuelos de Bilbao/Loiu integrados con el módulo gratuito de Flightera y fecha de actualización del panel diferenciada de la consulta; línea Ahora en el gráfico del día civil; cabecera Reducir/Ampliar; X para quitar cámaras previsualizadas. Fuentes, condiciones y comprobaciones en [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md).


Revisión del 28/12/2026: filtro de vuelos Todos / Solo retrasados o cancelados; preferencias con borrador y botón Actualizar; localidad de referencia y puerto cercano; situación meteorológica y UVI compacto con colores; reloj amarillo sin recuadro y segundos menores; ubicación opcional bajo el reloj con formatos de coordenadas; hasta doce cámaras. Adaptación estática bajo ruta de repositorio comprobada. Detalles y límites en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md) y [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md). Suite actual: 174 pruebas aprobadas.
