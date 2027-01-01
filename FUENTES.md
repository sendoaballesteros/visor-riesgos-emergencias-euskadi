**Fuentes activas · Visor Interactivo de Riesgos y Emergencias de Euskadi 0.3.0**

Revisión técnica de 26/12/2026. La aplicación conserva 27 adaptadores activos, incluidos movilidad, radiación diaria, aforos y mediciones ambientales. Los intervalos son mínimos del visor y no compromisos de publicación del proveedor. Consulta y observación son fechas distintas. Una indisponibilidad puntual se muestra con su antigüedad; las integraciones no utilizables se han retirado por indicación del autor.

**Tráfico · Gobierno Vasco (`traffic`)**

- Acceso: [Tráfico · Gobierno Vasco](https://apps.trafikoa.euskadi.eus/servicios/IncidenciasTDT/IncidenciasTrafikoTDTGeo).
- Cobertura: Carreteras incluidas en Trafikoa; cobertura no exhaustiva.
- Naturaleza y unidades: incidencias viarias publicadas. Ubicación, carretera, estado y fechas originales.
- Consulta mínima: 1 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.848Z.
- Condiciones: Gobierno Vasco · condiciones de reutilización y atribución de Open Data Euskadi.
- Integración y límites: No ofrece nivel de congestión por carretera. Los registros sin coordenadas permanecen en una lista.

**Estaciones · Euskalmet (`stations`)**

- Acceso: [Estaciones · Euskalmet](https://www.euskalmet.euskadi.eus/vamet/stations/stationList/webmet00-stationList.json).
- Cobertura: Euskadi, recorte por el límite oficial con sus huecos.
- Naturaleza y unidades: inventario de estaciones meteorológicas y aforos. Lecturas al abrir: °C, %, km/h, mm, m, m³/s según sensor.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T08:50:33.7979468Z.
- Condiciones: Euskalmet / Gobierno Vasco · datos provisionales; consultar ficha y aviso legal.
- Integración y límites: Lecturas bajo demanda. Se retiran tres identificadores que devolvían 404 y disponen de referencias sustitutas.

**Pasarelas · Packet Broker / TTN (`gateways`)**

- Acceso: [Pasarelas · Packet Broker / TTN](https://mapper.packetbroker.net/api/v2/gateways?distanceWithin%5Blatitude%5D=42.95&distanceWithin%5Blongitude%5D=-2.55&distanceWithin%5Bdistance%5D=100000&limit=1000&offset=0).
- Cobertura: Consulta regional Packet Broker y filtro CAV; no mapa de cobertura radioeléctrica.
- Naturaleza y unidades: ubicaciones y estado declarados por pasarelas TTN. Estado publicado y fecha del registro; no última recepción.
- Consulta mínima: 10 minutos. En la copia de validación: available, consulta 2026-12-26T14:38:43.276Z.
- Condiciones: The Things Network / Packet Broker · atribución; revisar condiciones para redistribución.
- Integración y límites: Ubicaciones y estado publicado; no cobertura de señal. Se retira el acceso de teselas TTN Mapper bloqueado.

**Cámaras · fuentes públicas (`cameras`)**

- Acceso: [Cámaras · fuentes públicas](https://opendata.euskadi.eus/catalogo/-/camaras-de-trafico-de-las-administraciones-publicas-de-euskadi/).
- Cobertura: Trafikoa, Bizkaia y Vitoria; no todas las administraciones.
- Naturaleza y unidades: inventario; imágenes públicas bajo demanda. Hora de consulta; captura no confirmada si no la publica la fuente.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T09:21:48.778Z.
- Condiciones: Cada administración conserva los derechos y condiciones de sus imágenes; no se archivan.
- Integración y límites: Se eliminan entradas sin URL de imagen. Las restantes se comprueban al abrir; la hora de consulta no acredita captura ni ausencia de imagen congelada.

**Radio · HamQSL / N0NBH (`radio`)**

- Acceso: [Radio · HamQSL / N0NBH](https://www.hamqsl.com/solarxml.php).
- Cobertura: Planetario; sin predicción de un enlace concreto.
- Naturaleza y unidades: indicadores solares y orientación HF general. SFI, K original, km/s y demás índices publicados.
- Consulta mínima: 60 minutos. En la copia de validación: available, consulta 2026-12-26T14:06:33.668Z.
- Condiciones: HamQSL / N0NBH · crédito obligatorio; máximo una consulta compartida por hora.
- Integración y límites: Solo orientación HF general, presentada dentro de Comunicaciones / Radio; nunca como panel flotante. K no se renombra Kp.

**Radar · RainViewer (`radar`)**

- Acceso: [Radar · RainViewer](https://api.rainviewer.com/public/weather-maps.json).
- Cobertura: Disponibilidad del mosaico RainViewer; no cobertura uniforme garantizada.
- Naturaleza y unidades: mosaicos de radar pasados. Ecos de radar; hora de generación del mosaico, no lluvia acumulada.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.770Z.
- Condiciones: RainViewer · atribución y condiciones de su API gratuita; sin SLA.
- Integración y límites: Secuencia pasada de unas dos horas, sin nowcast; rutas firmadas del catálogo y zoom nativo máximo 7. Atribución RainViewer.

**Estado de la mar · Euskalmet (`sea`)**

- Acceso: [Estado de la mar · Euskalmet](https://www.euskalmet.euskadi.eus/la-mar/informacion-oceano-meteorologica/).
- Cobertura: Plataformas de Bilbao y Pasaia con ficheros de lecturas utilizables; disponibilidad por parámetro.
- Naturaleza y unidades: lecturas de plataformas oceano-meteorológicas. Oleaje en m; periodos en s; agua en °C; viento en km/h.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.853Z.
- Condiciones: Euskalmet / Gobierno Vasco · observaciones provisionales.
- Integración y límites: Se conservan Bilbao B090 y Pasaia B096; se retiran seis plataformas sin fichero utilizable. Un parámetro ausente no se rellena.

**Mareas · Puertos del Estado / EUSKOOS (`tides`)**

- Acceso: [Mareas · Puertos del Estado / EUSKOOS](https://portus.puertos.es/).
- Cobertura: Bilbao REDMAR 3114 y Pasaia DAEM–AZTI, referencia próxima a Donostia.
- Naturaleza y unidades: niveles observados por mareógrafos. Metros sobre el cero de cada instrumento; no comparables entre estaciones.
- Consulta mínima: 5 minutos. En la copia de validación: partial, consulta 2026-12-26T14:40:45.822Z.
- Condiciones: Puertos del Estado y DAEM–AZTI / EUSKOOS; respetar referencias y atribuciones.
- Integración y límites: Alturas referidas a ceros diferentes. Bilbao puede llevar retraso; no se extrapola una medida antigua al momento actual.

**Receptores SDR · Radio Club Foronda (`sdr`)**

- Acceso: [Receptores SDR · Radio Club Foronda](https://www.ea2rcf.org/RXonline/receptores.html).
- Cobertura: Receptor KiwiSDR de Radio Club Foronda que respondió en la validación.
- Naturaleza y unidades: directorio de receptores y comprobación de acceso web. Disponibilidad web; no certifica plazas ni funcionamiento del audio.
- Consulta mínima: 30 minutos. En la copia de validación: available, consulta 2026-12-26T14:38:43.245Z.
- Condiciones: Cada receptor y operador aplica sus condiciones; audio en su propia web.
- Integración y límites: Solo receptor Foronda que respondió; retirado EA2CIA sin respuesta. El audio se inicia voluntariamente en su web.

**Avisos meteorológicos · Euskalmet (`alerts`)**

- Acceso: [Avisos meteorológicos · Euskalmet](https://www.euskalmet.euskadi.eus/vamet/meteoadversa/es/webmet00-latest.html).
- Cobertura: Euskadi, hoy y dos días siguientes según el boletín; comprobar zonas y franjas.
- Naturaleza y unidades: boletín meteorológico oficial. Niveles oficiales; no polígonos ES-Alert ni detección por umbral propio.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.675Z.
- Condiciones: Euskalmet / Gobierno Vasco; preservar texto, fechas y niveles oficiales.
- Integración y límites: Texto de Euskalmet para hoy y dos días siguientes. No supone que todas sus franjas o zonas estén activas ahora.

**Zonas inundables · URA / geoEuskadi (`flood`)**

- Acceso: [Zonas inundables · URA / geoEuskadi](https://www.geo.euskadi.eus/geoeuskadi/rest/services/V06GIS/URA_CAS_EUS/MapServer/190?f=pjson).
- Cobertura: Zonas estudiadas por URA; no todas las posibles inundaciones.
- Naturaleza y unidades: cartografía de peligrosidad potencial. Periodos T10, T100, T500; no estado de inundación actual.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T10:31:49.078Z.
- Condiciones: URA / geoEuskadi · consultar ficha de cartografía de inundabilidad y atribuir.
- Integración y límites: Solo zonas estudiadas. Peligrosidad potencial, sin información de una inundación en curso.

**Calidad del aire · Gobierno Vasco (`air`)**

- Acceso: [Calidad del aire · Gobierno Vasco](https://api.euskadi.eus/air-quality/stations).
- Cobertura: 62 ubicaciones en Euskadi en la consulta de validación.
- Naturaleza y unidades: red oficial de calidad del aire. Unidad original por contaminante; ICA solo si el proveedor lo facilita.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T10:31:49.121Z.
- Condiciones: Gobierno Vasco · API Open Data; mediciones horarias provisionales.
- Integración y límites: Consulta por estación, ICA si se publica. No se convierte la falta de concentración o ICA en calidad buena.

**Sismos · SismoLive / IGN (`quakes`)**

- Acceso: [Sismos · SismoLive / IGN](https://sismolive-api.saulcastillo.es/api/areas).
- Cobertura: Euskadi y hasta 300 km; filtro elegido en la interfaz; últimas 24 h.
- Naturaleza y unidades: catálogo sísmico IGN distribuido por SismoLive. Magnitud y tipo, profundidad km, origen UTC.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.811Z.
- Condiciones: IGN como origen, SismoLive como distribuidor; datos sujetos a revisión.
- Integración y límites: Ventana 24 horas y filtro por ámbito; datos IGN sujetos a revisión. Sin predicción de terremotos.

**Actividad geomagnética y auroras · NOAA SWPC (`space`)**

- Acceso: [Actividad geomagnética y auroras · NOAA SWPC](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast).
- Cobertura: Planetario; muestreo de OVATION en una ventana alrededor de Euskadi.
- Naturaleza y unidades: índice Kp planetario y predicción auroral OVATION. Kp de tres horas; puntuación del modelo auroral, no probabilidad local calibrada.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.779Z.
- Condiciones: NOAA SWPC; atribución y ausencia de respaldo institucional.
- Integración y límites: Kp global de tres horas y muestreo local de OVATION; no es una probabilidad calibrada de ver auroras.

**Predicción meteorológica · Open-Meteo (`forecast`)**

- Acceso: [Predicción meteorológica · Open-Meteo](https://open-meteo.com/en/docs).
- Cobertura: Tres ubicaciones de capitales; predicción horaria de siete días.
- Naturaleza y unidades: predicción por modelos; no observación de estación. °C, %, km/h, mm, m de visibilidad, hPa e índice UV; día agregado UTC.
- Consulta mínima: 15 minutos. En la copia de validación: available, consulta 2026-12-26T14:38:43.421Z.
- Condiciones: Datos CC BY 4.0; API gratuita para uso no comercial.
- Integración y límites: API multicoordenada para las tres capitales. GMT explícito; los valores actuales de la API proceden de modelos.

**Predicción de nivel y oleaje · Open-Meteo / Copernicus (`marine`)**

- Acceso: [Predicción de nivel y oleaje · Open-Meteo / Copernicus](https://open-meteo.com/en/docs/marine-weather-api).
- Cobertura: Dos celdas frente a Bilbao y Pasaia, aproximadamente 8 km; siete días.
- Naturaleza y unidades: predicción numérica costera; cero MSL. Nivel en m MSL con mareas y otros procesos, oleaje m; no almanaque náutico.
- Consulta mínima: 60 minutos. En la copia de validación: available, consulta 2026-12-26T14:06:33.871Z.
- Condiciones: CC BY 4.0; precisión limitada junto a la costa.
- Integración y límites: Dos celdas frente a Bilbao/Pasaia. Nivel MSL con mareas y otros procesos, resolución costera limitada; no navegación.

**Meshtastic · MeshMap (`mesh`)**

- Acceso: [Meshtastic · MeshMap](https://meshmap.net/nodes.json).
- Cobertura: Nodos publicados en MQTT de MeshMap hasta 300 km del límite; filtro elegido.
- Naturaleza y unidades: ubicaciones públicas declaradas por nodos MQTT. Ubicación y precisión declaradas; última publicación conocida.
- Consulta mínima: 10 minutos. En la copia de validación: available, consulta 2026-12-26T14:38:43.711Z.
- Condiciones: Servicio público; condiciones de redistribución a confirmar antes de una publicación amplia.
- Integración y límites: Solo nodos publicados por MQTT, con precisión declarada; no garantiza conectividad ni cobertura.

**Focos térmicos · NASA FIRMS MODIS (`heat`)**

- Acceso: [Focos térmicos · NASA FIRMS MODIS](https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Europe_24h.csv).
- Cobertura: MODIS Europa 24 h, recortado a Euskadi y entorno hasta 300 km.
- Naturaleza y unidades: detección satelital; no incendio confirmado. Detección UTC, potencia radiativa FRP en MW cuando exista; no incendio confirmado.
- Consulta mínima: 15 minutos. En la copia de validación: available, consulta 2026-12-26T14:38:43.791Z.
- Condiciones: NASA FIRMS; atribución NASA LANCE / FIRMS, MODIS.
- Integración y límites: MODIS Europa 24 h. Anomalías térmicas, sin confirmar incendios. VIIRS consultado estaba antiguo y se descartó.

**V16 · DGT NAP DATEX II 3.7 (`v16`)**

- Acceso: [V16 · DGT NAP DATEX II 3.7](https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml).
- Cobertura: Solo referencias V16 activas del NAP DGT, hasta 300 km; cobertura CAV incompleta.
- Naturaleza y unidades: avisos viarios publicados con referencia explícita V16. Ubicación y tiempos DATEX con zona explícita; descarta fechas futuras.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.765Z.
- Condiciones: DGT NAP · consulta pública validada; revisar condiciones de reutilización antes de difusión amplia.
- Integración y límites: Solo referencia V16 explícita, activa y temporalmente coherente. Cobertura no exhaustiva en Euskadi.

**Registro de DEA · Gobierno Vasco / geoEuskadi (`dea`)**

- Acceso: [Registro de DEA · Gobierno Vasco / geoEuskadi](https://www.geo.euskadi.eus/geoeuskadi/rest/services/U11/SALUD_CAS/MapServer/122).
- Cobertura: Registro de DEA de Euskadi; no certifica mantenimiento ni acceso en tiempo real.
- Naturaleza y unidades: registro de instalaciones; disponibilidad técnica no verificada. Horario textual, ubicación e instalación; distancia en línea recta si se solicita.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T14:06:49.843Z.
- Condiciones: Gobierno Vasco / geoEuskadi · registro público; se omiten números de serie.
- Integración y límites: Registro público sin números de serie. Solo se interpreta automáticamente un horario inequívoco de 24 horas; acceso y funcionamiento no certificados.

**Escalas y avisos · NOAA SWPC (`spaceScales`)**

- Acceso: [Escalas y avisos · NOAA SWPC](https://services.swpc.noaa.gov/products/noaa-scales.json).
- Cobertura: Escalas planetarias NOAA G/S/R y previsión publicada; sin incidencia local inferida.
- Naturaleza y unidades: indicadores globales y avisos oficiales. Escalas 0–5, probabilidades publicadas %, fecha UTC de cada producto.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.682Z.
- Condiciones: NOAA SWPC · datos oficiales, atribución sin aval institucional.
- Integración y límites: G/S/R y probabilidades oficiales globales. Cada producto mantiene su fecha; boletines antiguos no disparan avisos.

**Asteroides próximos · NASA JPL CNEOS (`approaches`)**

- Acceso: [Asteroides próximos · NASA JPL CNEOS](https://ssd-api.jpl.nasa.gov/cad.api).
- Cobertura: Aproximaciones NASA JPL en siete días y distancia menor de 0,05 UA.
- Naturaleza y unidades: predicción orbital científica; no alerta automática de impacto. Distancia UA convertida a km, velocidad km/s, fecha publicada TDB; sin probabilidad de impacto.
- Consulta mínima: 1440 minutos. En la copia de validación: available, consulta 2026-12-26T14:06:34.681Z.
- Condiciones: NASA JPL CNEOS · atribución; consultar condiciones y precisión científica.
- Integración y límites: Fecha TDB publicada y distancias convertidas de UA. Cercanía no implica impacto; sin alerta automática de riesgo.

**Observaciones de las capitales · Euskalmet (`capitalObservations`)**

- Acceso: [Observaciones de las capitales · Euskalmet](https://www.euskalmet.euskadi.eus/observacion/datos-de-estaciones/).
- Cobertura: Zorrotza, Santa Clara y Gasteiz; referencias puntuales próximas a las capitales.
- Naturaleza y unidades: medición de estaciones de referencia. °C, %, km/h, mm según sensor; hora original sin zona explícita.
- Consulta mínima: 5 minutos. En la copia de validación: available, consulta 2026-12-26T14:40:45.768Z.
- Condiciones: Euskalmet / Gobierno Vasco · lecturas públicas provisionales.
- Integración y límites: Zorrotza C03A, Santa Clara C007 y Gasteiz C040, comprobadas con lecturas. Horas originales sin zona explícita.

**Fondos cartográficos**

| Fondo | Servicio y acceso | Condiciones y límites |
|---|---|---|
| Ortofoto e híbrido | [WMTS PNOA](https://www.ign.es/wmts/pnoa-ma?SERVICE=WMTS&REQUEST=GetCapabilities) y [IGNBaseOrto](https://www.ign.es/wmts/ign-base?SERVICE=WMTS&REQUEST=GetCapabilities) | Ortoimagen PNOA + etiquetas transparentes IGNBaseOrto. CC BY 4.0, atribución IGN/CNIG; EPSG:3857. Zoom hasta 18. No son imágenes en directo. |
| Topográfico MTN | [WMTS IGN](https://www.ign.es/wmts/mapa-raster?SERVICE=WMTS&REQUEST=GetCapabilities) | Capa MTN, GoogleMapsCompatible, KVP GetTile; tesela 9/252/188 HTTP 200 comprobada. Atribución IGN, CC BY 4.0. |
| Relieve sombreado | [IGN TMS](https://tms-relieve.idee.es/) | Eje Y invertido mediante `{−y}`. Atribución IGN; tesela comprobada. |
| Callejero OpenStreetMap | [Condiciones de teselas](https://operations.osmfoundation.org/policies/tiles/) | Atribuir contribuidores; sin descarga masiva, precarga regional o disponibilidad garantizada. |

No se almacenan ortofotos o mapas completos ni se ofrece 3D. Cambiar de fondo mantiene posición y capas. Se informa de teselas ausentes.

**Farmacias de guardia · acceso a los colegios oficiales**

Se sustituye el enlace general de farmacia por estos buscadores públicos. Se accede a su servicio con municipio, fecha y turno; no se copia un turno antiguo ni se deduce una guardia de un horario comercial. La apertura se consulta en el colegio, sin afirmar que exista una capa de farmacias de guardia automatizada en este prototipo.

- [Álava · Colegio Oficial de Farmacéuticos](https://cofalava.org/farmacias-de-guardia/). Página pública comprobada, HTTP 200.
- [Bizkaia · Colegio Oficial de Farmacéuticos](https://www.cofbizkaia.eus/farmacias_de_guardia/). Buscador de municipio, zona, horario y fecha comprobado en su web.
- [Gipuzkoa · Colegio Oficial de Farmacéuticos](https://www.cofgipuzkoa.eus/ciudadano/farmacias-gipuzkoa/farmacias-de-guardia-2/). Turnos de día, noche y refuerzo; HTTP 200.

Los datos y las condiciones pertenecen a cada colegio; no se han utilizado accesos colegiales privados.

**Otros accesos y comprobaciones**

Movilidad integra los avisos publicados de Metro Bilbao (API Open Data), Dbus y Alavabus (listados públicos), consultados cada cinco minutos. Presenta hasta doce publicaciones por operador, fechas, líneas y vigencia explícita cuando consta. Los demás accesos quedan agrupados como consulta externa. No se calcula puntualidad ni tiempos de espera. ADIF se retira al devolver 403 en el acceso validado. APRS se abre en su visor: su [API](https://aprs.fi/page/api) exige clave y sus [condiciones](https://aprs.fi/page/tos) restringen la extracción de su visor. Cámaras adicionales de [EITB](https://www.eitb.eus/es/eltiempo/camaras/) y [Gorliz](https://www.visitgorliz.eus/playa-de-gorliz/) se consultan en sus webs públicas, sin retransmitir vídeo o suponer permiso de redistribución.

La escala y prevención UV se basan en la [OMS](https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index). Las [condiciones de Open-Meteo](https://open-meteo.com/en/terms) permiten API gratuita no comercial con límites de llamadas; se mantiene la atribución de datos. Para radar, véanse [API RainViewer](https://www.rainviewer.com/api/weather-maps-api.html) y [cambios del servicio](https://www.rainviewer.com/api/transition-faq.html).

Las pruebas HTTP de ampliación están en [VALIDACION_HTTP.csv](VALIDACION_HTTP.csv). Las fuentes descartadas se documentan en [FUENTES_RETIRADAS.md](FUENTES_RETIRADAS.md). Los métodos están en [METODOS.md](METODOS.md). Los datos públicos y bibliotecas de terceros conservan sus propios derechos.

Las fichas ampliadas de movilidad, farmacias, radiación, geomagnetismo y revisión de cartografía están en [INTEGRACIONES_NUEVAS.md](INTEGRACIONES_NUEVAS.md). Se retiran los WMTS U11 de geoEuskadi que devuelven 500 y los fondos CARTO que devuelven una imagen de clave requerida. El servicio URA V06GIS sigue operativo.

Revisión posterior: radiación se integra con la red diaria del Gobierno Vasco (8 estaciones, fechas de medida y modificación), sin restaurar el catálogo CSN sin hora. Hidrología añade lecturas en tabla. Ambiente añade el agregado de estaciones y tarjetas de capitales/municipio. Las predicciones individuales permiten ampliar localidades bajo demanda. Fichas y métodos en [AMPLIACION_DATOS.md](AMPLIACION_DATOS.md).

**Costa por zonas e historia radiológica**

`coastal` integra las API [marina](https://open-meteo.com/en/docs/marine-weather-api) y [atmosférica](https://open-meteo.com/en/docs) de Open-Meteo para once sectores con sus celdas, unidades y horas de validez. Actualización consultada cada hora; predicción, no observación. Datos CC BY 4.0; servicio gratuito de uso no comercial. Las plataformas Euskalmet se consultan por separado y conservan la hora original.

`radiationHistory`: [serie de evolución del Gobierno Vasco](https://www.euskadi.eus/ad31aVigilanciaWar/evolucion), ocho estaciones, medias diarias y fecha de modificación. Caché de una hora. En la comprobación: 31 días, 25/11–25/12/2026. [Información legal general del Gobierno Vasco](https://www.euskadi.eus/informacion/-/informacion-legal/); no se presupone licencia específica de redistribución del conjunto.

El manifiesto de esta entrega contiene 33 fuentes activas. Métodos y presentación en [FUNCIONES_RECIENTES.md](FUNCIONES_RECIENTES.md).

**Polen previsto.** Nueva fuente `pollen`, [CAMS/Open-Meteo](https://open-meteo.com/en/docs/air-quality-api), caché de una hora y municipios del catálogo ambiental. Valores de modelo con validez y consulta, sin completar huecos ni derivar un ICA. Se incluye el acceso a los [informes de polen de Euskadi](https://www.euskadi.eus/informacion/exposicion-al-polen/web01-a2ingsan/es/). Detalles y condiciones en [POLEN_METEO_ASTRO.md](POLEN_METEO_ASTRO.md). El manifiesto actual contiene 33 fuentes.


**Ampliación: Sentry, montaña y cámaras.** El manifiesto actual tiene 33 fuentes: se incorporan `sentry`, `mountainWeather` y `landscapeCameras` a la versión que ya incluía polen. Las fichas de cobertura, frecuencia, condiciones y límites, y la distinción entre imagen integrada y directorio externo, están en [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md). Camaramar, SkylineWebcams y Outdooractive se añaden como accesos externos buscables, sin copiar sus señales.


Revisión del 27/12/2026: Sismología con registros miniSEED reales, helicorder y comparación; última pestaña Mi cuadro de mando con 104 indicadores, 21 escenarios, hasta veinte tarjetas y dos webcams, perfiles locales y exportación JSON. RAR se incorpora al mapa radiológico conservando la fecha original y sin asignar una agregación no publicada. Hidrología permite cuatro selectores y curvas de caudal. Las ayudas de observación y mareas, tamaños de gráficos y disposición de tarjetas se han revisado. Véase [AMPLIACION_SISMICA_CUADRO.md](AMPLIACION_SISMICA_CUADRO.md) para fuentes, arquitectura, verificaciones y límites. Suite actual: 122 pruebas aprobadas.


Revisión posterior del 27/12/2026: flechas en el menú, favoritos y filtro del cuadro de mando, RESET selectivo con favoritos predeterminados, ocho cámaras y eventos sísmicos debajo de los registros. Se añade Tormentas con imágenes oficiales de Euskalmet, actividad eléctrica EUMETSAT LI y radar de precipitación separado. Catálogo: 105 indicadores. Suite: 141 pruebas aprobadas. Fuentes, comprobaciones y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

SITUACIÓN incorpora la capa seleccionable «Rayos y tormentas»: superposición LI de satélite, consulta separada del mapa oficial LINET, fechas y leyenda diferenciadas. Meteorología incluye explicación de UVI con ayuda al pasar el cursor, pulsar o usar el teclado. Detalles y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

El mapa principal incluye reproducción y selección horaria de la última hora del satélite en «Rayos y tormentas». Meteorología presenta tarjetas independientes de Temperatura, Precipitación, Visibilidad y Nubosidad. Verificación: 138 pruebas aprobadas y revisión en navegador a tamaño normal y 390 px. Detalles en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).

Mi cuadro de mando incluye «Solo favoritos» para filtrar las tarjetas sin eliminarlas. Sismología incorpora nombres oficiales de localidades o emplazamientos FDSN junto a los códigos y separa Estación principal y Comparar con en dos filas. Suite de esta revisión: 141 pruebas aprobadas. Fuentes, límites y comprobaciones en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).


Revisión del 28/12/2026: localidad preferida compartida por cabecera, cuadro de mando, Meteorología, Ambiente y Astronomía; proximidad en cámaras y tráfico; Dirección en DEA; alertas leídas atenuadas e iconos; Bizkaibus y Cercanías de Bilbao y Donostia integrados; próximos perigeo y apogeo. Fichas, métodos y límites en [PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md](PREFERENCIAS_PROXIMIDAD_MOVILIDAD.md).


Revisión posterior del 28/12/2026: vuelos de Bilbao/Loiu integrados con el módulo gratuito de Flightera y fecha de actualización del panel diferenciada de la consulta; línea Ahora en el gráfico del día civil; cabecera Reducir/Ampliar; X para quitar cámaras previsualizadas. Fuentes, condiciones y comprobaciones en [VUELOS_CABECERA_CAMARAS.md](VUELOS_CABECERA_CAMARAS.md).

Avisos meteorológicos por zonas: AEMET, distribuidos por el canal Atom y CAP público de Meteoalarm; cartografía de nueve zonas obtenida directamente de AEMET. Fuente seleccionable y desactivada por defecto. Conserva emisión, vigencia, consulta y textos originales; las consultas fallidas o de diez minutos o más se indican y no colorean el mapa. Revisión automática cada cinco minutos, sujeta a la disponibilidad del colector. Condiciones equivalentes a CC BY 4.0 con requisitos adicionales de Meteoalarm. Cobertura, atribución, limitaciones y validación en [Avisos por zonas](VALORACION_MAPA_AVISOS_METEOROLOGICOS.md).
