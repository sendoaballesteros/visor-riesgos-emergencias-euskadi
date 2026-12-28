# Inventario previo a la ampliación

Estado observado el 26 de diciembre de 2026, antes de aplicar la especificación extensa del usuario. Se conserva una copia del código previo en el espacio de trabajo: `work/prototipo-antes-especificacion.zip`.

## Arquitectura

- Aplicación local en Node.js 24, sin dependencias de servidor. Escucha en `127.0.0.1:8765`.
- Interfaz HTML, CSS y JavaScript con Leaflet 1.9.4 y SunCalc 1.9.0 incluidos con sus licencias.
- Adaptadores de datos en `server.cjs`, transformaciones en `core.cjs` y `providers.cjs`.
- Caché persistente, intervalos por proveedor, control de errores y conservación identificada de respuestas anteriores.
- Pruebas automatizadas de 18 casos; revisión de escritorio en curso. Aún no compatible con GitHub Pages por depender de rutas `/api/` del servidor local.

## Funciones que deben conservarse

| Área | Función y situación observada |
|---|---|
| Cartografía | Callejero, ortofoto e híbrido de geoEuskadi. Límite de Euskadi, controles de zoom y escala, selección de las capitales y búsqueda en las fuentes cargadas. |
| Tráfico | Incidencias actuales, estados de puertos y vialidad invernal opcionales; lista de registros sin coordenadas. Se conserva el dato sin inventar su ubicación. No hay cobertura continua validada de congestión por segmentos. |
| Cámaras | Catálogos de Gobierno Vasco, Bizkaia y Vitoria; imagen comprobada al abrir. Bilbao y catálogo municipal de Donostia pendientes por fallos de las fuentes. |
| Meteorología | Ubicaciones meteorológicas de Euskalmet, lecturas al abrir y horas de fuente separadas de consulta. |
| Ríos | Aforos, niveles y caudales, histórico de lecturas como gráfico. Sin umbrales de inundación inferidos. |
| Radar | RainViewer: 13 mosaicos pasados, aproximadamente dos horas, reproducción, deslizador, máscara de cobertura, fecha del mosaico y del catálogo. Zoom nativo máximo 7. |
| Mar | Ocho plataformas catalogadas. Bilbao y Pasaia responden; seis ficheros diarios ausentes. Se detectó el centinela inválido `-7999` de Pasaia: la corrección ya existe en código, pendiente de renovar caché y revisión. |
| Mareas | Nivel observado en Bilbao (Puertos del Estado) y Pasaia (EUSKOOS); gráfico, tendencia si reciente, referencia temporal y aviso de medición antigua. Las últimas medidas válidas son antiguas; no hay predicción ni coeficiente validado. |
| Inundabilidad | URA/geoEuskadi: selector T10, T100, T500, atributos validados y muestra de imagen recibida. Pendiente completar comprobación visual. |
| Aire | Red oficial de calidad del aire: 62 ubicaciones en Euskadi; consulta horaria por estación, contaminantes, unidades e ICA si está publicado. |
| Euskalmet | Consulta del boletín público de avisos; estado sin meteoalertas verificado. Ventana flotante preparada para un boletín no vacío, con vigencia y acceso oficial. |
| Bomberos | Pestaña de salidas del servicio foral. El portal funciona en navegador, pero exige comprobación en la petición automática; panel sin datos y enlace público. No se muestra un cero. |
| LoRa/TTN | Pasarelas Packet Broker de TTN recortadas por Euskadi; en línea, fuera de línea y estado desconocido. No se inventa cobertura. |
| Radio | HamQSL: viento solar, SFI, índices, bandas HF día/noche, fecha de publicación; máximo una petición compartida por hora. |
| SDR | Dos enlaces publicados por Radio Club Foronda; Kiwi responde; OpenWebRX sin respuesta. Guía de escucha, sin reproducción automática. |
| Meteorología espacial | Kp NOAA y OVATION local; umbrales informativos documentados G3 e índice local 10/100. Datos viejos no activan avisos. No confirma afectación local ni visibilidad auroral. |
| Sismos | Catálogo IGN distribuido por SismoLive, últimas 24 horas dentro de Euskadi, magnitud, profundidad y fichas; ventana flotante si hay registros. |
| Cabecera | Fecha, hora local y UTC, amanecer/ocaso por capital, fase lunar calculada. Los relojes aún se renuevan cada 30 segundos. |
| Actualización | Ciclo automático de cinco minutos independiente del botón manual. Cada adaptador respeta su caché. Reactivación al volver a una pestaña suspendida. |
| Transparencia | Estado de fuentes, fecha de consulta, error, copias antiguas y atribuciones; diseño adaptable y navegación por teclado. |

## Solicitudes recibidas que aún están en integración

Focos térmicos (inicio actual desactivado; la petición inicial los activaba); cortes explícitos de carretera; balizas V16; acceso APRS; capa Meshtastic; ampliación de comunicaciones y las nuevas funciones de la especificación extensa. No se consideran operativas por aparecer en este inventario.

## Conservación

La ampliación mantendrá la ejecución local y añadirá una distribución estática, conectores reutilizables y recogida programada. Las funciones sin integración automática viable tendrán acceso a la fuente autorizada y una limitación explícita. No se retirarán capas por falta temporal de datos.
