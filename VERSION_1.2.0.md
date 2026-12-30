# Versión 1.2.0 · 30/12/2026

Se incorpora el listado actual de incidencias de **Bizkaimove, Diputación Foral de Bizkaia**, como alternativa al servicio de Trafikoa.

- Consulta compartida en el recolector y consulta directa JSONP en GitHub Pages mediante el mecanismo que publica el servicio oficial. No necesita una clave ni un servidor en BiONorte. Actualización cada cinco minutos mientras el visor permanece abierto.
- Se utiliza el listado actual, no se presume que un registro histórico siga activo por carecer de fecha de fin. Los identificadores que contienen fechas no se interpretan como fechas de actualización.
- Se distinguen corte de carril, arcén cortado, paso alternativo, cierre de sentido y cierre de calzada. Los dos últimos pueden aparecer en la capa de cortes. Un nivel negro por sí solo no confirma una carretera cerrada.
- «Solo avisos activos» aparece activado por defecto. Los registros recientes sin confirmar y las copias antiguas pueden consultarse al desmarcarlo. No generan alertas de cortes activos.
- Panel de procedencia con cobertura, consulta válida y enlace a cada publicador. La fecha global de generación de Bizkaimove no está publicada; se muestra como tal.
- Ante fallos se conserva la última copia y su fecha. Una consulta nueva de Bizkaimove no renueva artificialmente la copia regional ni mantiene sus cortes como actuales.

## Cobertura y límites

La alternativa activa cubre la red que publica Bizkaimove en **Bizkaia**, no todas las calles ni toda Euskadi. En Araba y Gipuzkoa sigue dependiendo de la disponibilidad de Trafikoa. Su respaldo histórico continúa identificado como actividad no confirmada. La presencia en un listado oficial actual no verifica físicamente el estado de una carretera. Puede haber avisos de un mismo hecho en varios publicadores.

La consulta local del 30/12/2026, 08:08 UTC, obtuvo 13 avisos de Bizkaimove, incluido un cierre de sentido; los restantes cortes publicados afectaban a carriles o arcén o implicaban paso alternativo. No es una cifra fija de funcionamiento.

## Otras fuentes examinadas

- DATEX II DT-GV del NAP: respondía, pero su fecha de publicación seguía siendo 21/12/2026. Se descarta como respaldo actual.
- JSON de administraciones de Open Data Euskadi: es un directorio de fuentes, no un listado de incidencias activas.
- Bilbao: obras con indicador de actividad y actualización catalogada diaria. Es útil para obras municipales; no sustituye al seguimiento en directo de accidentes.
- Vitoria-Gasteiz: calendario de obras con registros vigentes y otros finalizados; exige filtrar fechas y horarios. Donostia: cortes programados con calendario y franjas horarias. Se mantienen como candidatos separados, sin mezclar programación con detecciones en directo.

## Fuentes y atribución

[Bizkaimove · explicación del servicio](https://www.bizkaimove.eus/bm/acerca_de.html), [listado público](https://www.bizkaimove.eus/bm/consulta.json?solicitud=2), [aviso legal de la Diputación](https://web.bizkaia.eus/es/aviso-legal), [directorio oficial de las administraciones](https://opendata.euskadi.eus/catalogo/-/incidencias-de-trafico-de-las-tres-capitales-y-de-la-comunidad-autonoma-de-euskadi/), [obras municipales de Bilbao](https://www.bilbao.eus/opendata/catalogo/dato-obras-trafico).

Se muestran hechos viarios con atribución y enlaces oficiales. No se copian la cartografía de Google ni sus claves, ni se afirma que el feed de Bizkaimove tenga una licencia CC específica. Las licencias del código y de los materiales ajenos se mantienen.
