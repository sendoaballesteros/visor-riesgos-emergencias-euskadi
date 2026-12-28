**Fuentes retiradas del visor por indicación del autor**

26/12/2026. Se conserva este registro técnico; estas fuentes no se consultan como adaptadores activos ni se ofrecen como capas o botones pendientes.

| Fuente | Motivo y efecto |
|---|---|
| Salidas de Bomberos Bizkaia | El fetch recibe protección TSPD. Retirados adaptador, pestaña, diálogo y datos estáticos; no se elude el control. |
| ES-Alert automático | Sin flujo oficial de activaciones/polígonos validado. Retirados indicador de monitorización, adaptador y panel incompleto. La advertencia legal sobre no sustituir ES-Alert permanece. |
| Tráfico continuo por segmentos | Sin proveedor de velocidades comparables y geometrías autorizado. Retiradas capa, leyenda y tarjetas sin datos. Incidencias, cortes y V16 siguen activas. |
| CSN REA en el mapa | El catálogo validado carece de fecha de observación; se retira de la visualización actual para no presentar tasa gamma sin actualidad comprobable. Aire oficial y UVI permanecen separados. |
| TTN Mapper | Teselas con HTTP 403; retirado el bloque pendiente. TTN/Packet Broker sí funciona y permanece. |
| EA2CIA OpenWebRX | Sin respuesta en las comprobaciones; retirado. Permanece KiwiSDR Foronda. |
| Seis plataformas marinas | Ficheros de lectura 404. Se consultan Bilbao y Pasaia, con parámetros disponibles. |
| C001, C003 y C039 de Euskalmet | Lecturas 404, con identificadores sustitutos utilizables. Retirados del catálogo mostrado. |
| Cámaras sin URL pública | Entradas sin imagen consultable retiradas del inventario mostrado. Una imagen que falla puntualmente mantiene aviso de error. |
| ADIF, URL validada | HTTP 403; retirado del directorio de accesos. |

Los fallos temporales de una fuente que sí ofrece datos utilizables no se confunden con una retirada definitiva: se conserva la fecha o copia anterior sin presentarla como actual.

Revisión cartográfica 26/12/2026: se retiran WMTS_KARTO, WMTS_ORTO y WMTS_HIBRIDO de U11/geoEuskadi por error HTTP 500 del servidor. Se sustituyen por OpenStreetMap y PNOA/IGN. Se retiran CARTO light_nolabels/dark_nolabels: HTTP 200 con imagen «API KEY REQUIRED», sin mapa. La capa URA V06GIS sí devuelve imagen válida. CSN sigue retirado: las series 1h de las tres capitales y 10min/1d de Bilbao devuelven listas vacías; el catálogo no permite fechar la medida.

El adaptador CSN sin hora sigue retirado. Se integra un proveedor diferente bajo la capa de radiación: red diaria del Gobierno Vasco, con fechas verificadas. No se añade RF en tiempo real.
