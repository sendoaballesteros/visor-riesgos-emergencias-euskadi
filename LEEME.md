**Documento conservado del primer prototipo. Para la versión 0.3.0, utiliza [README.md](README.md) y [INFORME_IMPLEMENTACION.md](INFORME_IMPLEMENTACION.md). Las limitaciones descritas a continuación corresponden a aquella primera entrega.**

Abre `Iniciar-mapa.cmd` o ejecuta `Iniciar-mapa.ps1` con PowerShell. El mapa se sirve en [http://127.0.0.1:8765](http://127.0.0.1:8765). Requiere Node.js 24 o posterior y conexión a internet para renovar datos y cargar la cartografía. La biblioteca Leaflet está incluida; no necesita npm ni una instalación de paquetes.

El servidor escucha solo en el equipo local. Para detenerlo, ejecuta `Detener-mapa.ps1`. Los registros y la caché se guardan en la carpeta `work/mapa-cache` del espacio de trabajo, fuera de los entregables. Abrir `public/index.html` directamente como archivo no activa las consultas: utiliza el servidor.

Incluye selector de callejero, ortofoto e híbrido; incidencias viarias; estados de puertos y vialidad invernal opcionales; cámaras de Trafikoa, Bizkaia y Vitoria; ubicaciones de estaciones meteorológicas y aforos; consulta de lecturas por estación; panel solar con bandas HF de día y noche; pasarelas TTN recortadas por el límite de Euskadi, con filtro para las que publican estado en línea.

**Cómo se consulta la información**

- Tráfico: caché compartida de 60 segundos. Las incidencias sin coordenadas se conservan en una lista y no se sitúan en un punto inventado. Los puertos abiertos son estados informativos separados.
- Catálogos de estaciones y cámaras: caché de 24 horas. La presencia en un catálogo no significa que el dispositivo esté activo. Las imágenes se comprueban al abrir la cámara y se conservan tres minutos. Las muestras que redirigen a «sin señal» se identifican como no disponibles.
- Lecturas de estaciones: se solicitan al abrir cada estación y se conservan cinco minutos. El viento se convierte de m/s a km/h, siguiendo el visor público de Euskalmet. Los niveles se muestran en metros y los caudales en m³/s. Se muestran las horas originales y se señala que su zona horaria no está confirmada. La fecha de renovación del fichero se presenta aparte.
- LoRaWAN: consulta regional cada diez minutos, filtro de red TTN y recorte mediante el polígono publicado por geoEuskadi, incluidos sus huecos. La pasarela no representa un área de cobertura. `updatedAt` es la actualización del registro, no una última recepción de paquetes.
- Radio: como máximo una petición al XML de HamQSL por hora, incluso si varias personas pulsan actualizar o se reinicia el servidor. La fecha de consulta y la de publicación son diferentes. Los datos no proporcionan una predicción local ni describen cobertura LoRaWAN.

Si una fuente falla, se conserva su última respuesta con el rótulo «Copia guardada · fallo de consulta». Sin una respuesta previa aparece «Sin datos». Los avisos meteorológicos autenticados, el radar y la cobertura medida de TTN Mapper siguen pendientes. Las muestras de radar dieron «Sin datos» y las teselas de cobertura, HTTP 403. Los enlaces a sus visores oficiales están disponibles.

El prototipo utiliza los ficheros públicos de Euskalmet; no requiere ni almacena claves privadas. No se han integrado las imágenes de Bilbao que fallaron en la validación ni un inventario municipal completo de Donostia. No calcula rutas de evacuación ni interpreta umbrales de alerta fluvial.

**Archivos**

`server.cjs` sirve la aplicación y consulta las fuentes. `core.cjs` contiene las transformaciones y el filtro geográfico. `public/` contiene la interfaz, el límite de Euskadi y Leaflet 1.9.4. `validacion.test.cjs` comprueba las transformaciones y los casos de datos ausentes.

Para lanzar directamente: `node --use-system-ca server.cjs`. Para comprobar las transformaciones: `node --test validacion.test.cjs`.

**Fuentes y atribución**

[geoEuskadi](https://www.geo.euskadi.eus/servicios-estandar/webgeo00-content/es/): fondos y límite; Eusko Jaurlaritza / Gobierno Vasco. geoEuskadi. El límite se usa para visualización y filtrado; su ficha no le atribuye la consideración de cartografía oficial.

[Trafikoa](https://www.trafikoa.euskadi.eus/), [Open Data Euskadi](https://opendata.euskadi.eus/), [Open Data Bizkaia](https://www.opendatabizkaia.eus/es/catalogo/trafico), [Ayuntamiento de Vitoria-Gasteiz](https://www.vitoria-gasteiz.org/), [Euskalmet](https://www.euskalmet.euskadi.eus/servicios/open-data/), [HamQSL / N0NBH](https://www.hamqsl.com/solar.html) y sus proveedores, [The Things Network / Packet Broker](https://www.thethingsindustries.com/docs/concepts/packet-broker/api/). Leaflet se distribuye con su licencia incluida en `public/vendor/LEAFLET-LICENSE.txt`.

Antes de publicar en internet hay que comprobar las condiciones particulares de redistribución, la estabilidad de los ficheros web, las convenciones temporales y una prueba continuada de disponibilidad. Este prototipo no contiene un servicio de alojamiento público ni garantías de disponibilidad.
