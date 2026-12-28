# Revisión del 27 de diciembre de 2026

El visor conserva sus módulos y añade Sismología y Mi cuadro de mando, situado junto a Mapa. La comprobación de esta entrega comprende 122 pruebas automáticas, peticiones HTTP con cuerpos reales y revisión en navegador del servidor local y de una distribución estática bajo `/proyecto/`.

## Cambios de presentación

- La ayuda de «Calidad de observación estimada» se abre con cursor, pulsación o foco de teclado. Explica la escala 0–100, las variables usadas, sus límites y la barra para explorar horas. Escape cierra la ayuda.
- «Fecha de Observación» sustituye la etiqueta anterior. Las ventanas nocturnas separan inicio, final, fechas y duración. El cronograma incorpora icono, fase lunar y porcentaje iluminado para la fecha elegida.
- «Terremotos confirmados y estaciones próximas» se sitúa debajo de los registros, también cuando se comparan dos estaciones. La comparación con una segunda estación permanece disponible.
- El aviso de fuentes del mapa pasa a la zona inferior central y mantiene su cierre X.
- Gráficos generales limitados a 620 px; Montaña usa columnas compactas y Mareas agrupa las curvas. Radiación tiene controles a la izquierda, gráfico a la derecha, metadatos compactos y cuatro estaciones por fila en escritorio.
- Hidrología ofrece cuatro selectores de estación, tarjetas de valores y curva de caudal. Permite tarjetas vacías y distingue sensores. La hora se conserva tal como la publica la fuente; no se atribuye una zona horaria no declarada. Las 36 muestras publicadas del día no constituyen un histórico multisemanal.
- Montaña selecciona automáticamente webcams asociadas a la zona o próximas. Si faltan imágenes, lo indica. Las referencias de ubicación son refugios o estaciones, no coordenadas exactas del dispositivo.
- Mareas añade la carrera entre pleamar y bajamar consecutivas. La orientación vivas/muertas se deriva de la fase lunar y se identifica como estimación propia; no se inventa un coeficiente oficial del puerto.

## Fuentes sísmicas

| Fuente | Comprobación y cobertura | Actualización y condiciones | Límite |
| --- | --- | --- | --- |
| IGN FDSN Station | Inventario público de canales, coordenadas, elevación, sensores y muestreo; Euskadi y entorno hasta 300 km | Inventario en caché 6 h; atribución IGN | Aparecer en el inventario no demuestra señal reciente. DataSelect devolvió 204 en los intervalos recientes ensayados de EALK, EARA y EARI. Availability sí respondió y mostraba un final anterior al momento de consulta. |
| EPOS-France / RESIF, red FR | Station y DataSelect respondieron con registros miniSEED reales. Red científica del sur de Francia, visible según el ámbito elegido | Comprobación del agregado cada 5 min; caché de formas de onda 60 s. Atribución de red y DOI [10.15778/RESIF.FR](https://doi.org/10.15778/RESIF.FR) | Se comprueban prioritariamente cuatro canales LHZ y un acelerómetro. Otros sensores del inventario permanecen sin señal comprobada. Una componente concreta puede no tener muestras. |
| EUSKALSIS EK | Registro [FDSN](https://www.fdsn.org/networks/detail/EK/) y portal EVE accesibles; DOI 10.7914/SN/EK | El registro describe una red de 15 o 16 estaciones gestionada por EVE | Sin inventario de coordenadas y servicio público de señal validados en esta revisión. No se colocan puntos municipales como si fueran instrumentos ni se accede a canales restringidos. |
| Raspberry Shake AM | StationView responde; el servicio Station ensayado agotó el tiempo de consulta | Acceso externo a su visor público | No se publica un inventario AM o señal disponible sin comprobación. |
| ORFEUS / EIDA y RRSM | Las páginas públicas respondieron HTTP 200 | Referencias para acceso y consulta especializada | No se integran mapas de sacudida, PGA o PGV locales sin productos contrastados. |
| Visores IGN | Estaciones sísmicas HTTP 200; la URL propuesta de acelerógrafos devolvió 404 | Se conserva el inventario FDSN utilizable | La URL fallida no se incorpora como control activo. |

El inventario recogido contiene 69 grupos de sensor. En la comprobación había cinco con registros recibidos: FR.IRAF LH, FR.OSSF LH, FR.PYHE LH, FR.PYHE HN y FR.TERF LH. El mapa muestra únicamente los comprobados y dentro del ámbito, bajo «Sismos · últimas 24 horas». Los tipos profesional y acelerómetro utilizan símbolos distintos; queda definido el símbolo de red ciudadana para futuros registros AM verificables.

La ficha presenta código, red, organismo, coordenadas del inventario, elevación, sensor, canales, muestreo y última muestra recibida. No se deduce un municipio que no publique el servicio. La antigüedad de la muestra se diferencia de una garantía de funcionamiento continuo. Las consultas recientes incluyen un margen de dos minutos.

El visor decodifica miniSEED con **seisplotjs 3.3.1**, incluido localmente con licencia MIT y sus avisos. Se carga solo al abrir el registro, dentro de un iframe para aislar sus bibliotecas. Las trazas conservan cuentas digitales originales; los huecos no se rellenan. Se reducen muestras para dibujar preservando extremos, sin alterar los valores consultados ni el archivo descargado.

Se verificaron registros reales de 5, 10, 30 y 60 min, y de 24, 48 y 72 h. Los intervalos largos requieren canales de hasta 5 Hz. Se comprobaron componentes vertical, norte-sur y este-oeste de IRAF, comparación IRAF/OSSF, zoom por arrastre, consulta temporal y helicorder. La ausencia de una componente se informa; por ejemplo, PYHE LHN no estaba disponible en una recogida. No se sustituye por otra señal.

Los eventos confirmados permiten ordenar estaciones por distancia al epicentro y centrar el registro en su hora de origen. Sus marcas no son tiempos de llegada P/S. No se convierten cuentas en PGA/PGV sin respuesta instrumental ni se generan alarmas por ruido o amplitud.

## Radiación RAR

El mapa inferior de Radiación reúne, sin promediar, la red vasca y los puntos públicos de la [RAR de Protección Civil](https://www.proteccioncivil.es/coordinacion/redes/rar). Los colores identifican redes, no niveles de peligro. Se revisa RAR una vez por hora, atribuyendo su origen y conservando fechas conforme al aviso legal del proveedor.

El recurso público RAR devuelve valor gamma en µSv/h, fecha y hora originales. Se muestra también su equivalencia en nSv/h, multiplicando por 1000. No se conoce la zona horaria ni la agregación temporal: **no se presenta como lectura instantánea confirmada o media diaria**. La consulta del visor se diferencia de la fecha de medición publicada. Las centrales del mapa original que no contienen una medición fechada no se incorporan como estaciones de lectura.

Las medias diarias y el histórico del Gobierno Vasco siguen separados. El histórico de esa red no se asigna a estaciones RAR que carezcan de una serie validada. Un valor aislado no genera una alerta radiológica.

## Mi cuadro de mando

El catálogo central `public/personal-data.js` contiene 104 indicadores y 21 escenarios, incluida configuración libre. Cada descriptor conserva identificador, nombre, categoría, fuente, dependencias, intervalo de revisión, tipo visual, ámbito, referencia, tamaño inicial, relación con alertas y pesos por escenario. Los adaptadores de `personal-resolver.js` reutilizan las fuentes del visor y sus cachés. No se crean conectores paralelos para las capitales o los aforos.

La recomendación suma 100 para la etiqueta principal del escenario y 50 para las complementarias. Excluye indicadores sin datos o referencia territorial disponible, salvo accesos identificados a herramientas temáticas. Ordena por peso y limita a doce. Situación general limita inicialmente dos por categoría para diversificar y completa con otros pertinentes. Meteorología espacial incluye indicadores espaciales y accesos de radio, sin completar con meteorología terrestre ajena. Se ofrecen menos de diez si no hay diez parámetros pertinentes disponibles; la configuración permite añadir manualmente una referencia que falte.

Cambiar de escenario muestra nuevas sugerencias y conserva las tarjetas actuales. «Sustituir por recomendados» y «Añadir recomendados» aplican la decisión explícita. El máximo es veinte indicadores únicos y dos webcams adicionales. La configuración admite búsqueda, categorías, eliminación, tres tamaños, arrastre y flechas accesibles para el orden.

El selector agrupa Bizkaia, Gipuzkoa y Araba/Álava por orden alfabético. Parte de 257 referencias publicadas por geoEuskadi, incluidos municipios y entidades territoriales. Para municipios sin punto previo se calcula una referencia interior del polígono, identificada como aproximada. No equivale a una estación. El buscador GeoNames/Open-Meteo permite añadir localidades españolas y francesas dentro del ámbito admitido. Su disponibilidad y límites de API pueden impedir una consulta; el catálogo incluido sigue disponible.

La predicción corresponde a las coordenadas de la localidad. Aire, radiación y aforos usan una referencia municipal identificada o una selección manual; no se elige una cuenca exclusivamente por cercanía. Para mareas y costa se necesita una zona costera identificada o puerto elegido. La tarjeta conserva ubicación, distancia y naturaleza del dato. Cada tarjeta puede fijar una localidad propia o estación, puerto u operador cuando proceda.

Las webcams proceden del catálogo público ya integrado. La sugerencia considera distancia y tipo de escenario; favorece montaña o refugios en actividades al aire libre, frío o incendios. Para astronomía no se recomienda una cámara vial como AllSky. No hay un catálogo AllSky local validado. La orientación y calidad no están disponibles en todo el inventario; se declaran desconocidas. La imagen se comprueba al abrirla y conserva origen, distancia, fecha de consulta y captura no confirmada. La selección manual queda fijada al cambiar de localidad. No se archivan fotografías.

Los perfiles se guardan en `euskadi-observa.profiles.v1`; el borrador utiliza las preferencias existentes. Pueden crearse, cargarse, duplicarse, renombrarse, eliminarse y exportarse/importarse en JSON. Guardar cambios sobre un perfil pide confirmación dentro del visor. RESET restablece el borrador y conserva los perfiles guardados, que pueden eliminarse individualmente. Los perfiles incluyen orden, tamaños, referencias, webcams y preferencias de proveedor y tema. Se aplica un límite local de treinta perfiles.

El GPS se solicita solo mediante el botón y autorización. Si se usa para la predicción, se envían las coordenadas al proveedor meteorológico y pueden conservarse en el borrador y los perfiles locales. La exportación JSON incluye esas ubicaciones. No se publican en los archivos del recolector.

Las tarjetas muestran fuente, ámbito, fecha del dato y consulta por separado. Los indicadores desconocidos no se convierten en cero. Los colores ICA y UV usan las clasificaciones existentes; un dato antiguo mantiene su advertencia. Las alertas agregadas continúan funcionando sin depender de las tarjetas. Los avisos moderados o superiores ya admitidos por el Centro de alertas resaltan las categorías correspondientes; no se crean umbrales nuevos de emergencia para cuentas sísmicas, polen o radiación.

## Distribución estática y límites

El recolector publica agregados, detalles de los 56 aforos y registros de cinco minutos de las componentes disponibles de las cinco estaciones comprobadas. La entrega conserva fecha y antigüedad de cada registro. Para otros intervalos, el navegador consulta FDSN con CORS; si falla, informa y mantiene el enlace original. Se verificó CORS en la respuesta francesa. La renovación depende de GitHub Actions y puede retrasarse.

La meteorología de una localidad añadida usa Open-Meteo bajo demanda, con caché de quince minutos; un error o límite del proveedor afecta solo a esas tarjetas. La API gratuita mantiene sus condiciones de uso no comercial. No se han contratado servicios ni publicado la aplicación.

La imagen dinámica de Gorbea se resuelve en el servidor local. En estático, si no puede obtenerse una URL actual verificable, se ofrece la web del refugio y se indica la ausencia; no se presenta una foto antigua como actual. El resto de imágenes públicas puede fallar por restricciones del proveedor.

Para añadir un indicador: registrar su descriptor en `personal-data.js`, implementar o reutilizar su familia en `personal-resolver.js`, identificar fuente, unidad, reloj, cobertura y ausencia, y comprobar sus reglas con `node --test *.test.cjs`. Para añadir escenarios, editar sus etiquetas y revisar la pertinencia y disponibilidad real de la recomendación. No se completa el catálogo con cifras simuladas.

No se han implementado detección sísmica propia, llegada modelada de ondas, espectrogramas, PGA/PGV calibrados, avisos ES-Alert automáticos, estado eléctrico, incendios confirmados ni inventarios MeshCore o AllSky sin fuente válida. Se mantienen los módulos y accesos existentes con sus limitaciones. La validación no certifica disponibilidad permanente ni uso operativo en emergencias.

Nombres abreviados del menú y de sus títulos: Meteorología, Radiación y Salud. Comprobados en el navegador después de la modificación.


Mapa y Mi cuadro de mando permanecen fijos a la izquierda del menú. Solo los apartados temáticos se desplazan horizontalmente. Comprobado en móvil: tras desplazar 867 px, ambos accesos conservan su posición, la negrita y el funcionamiento. No aparece desbordamiento horizontal de la página.



Revisión posterior del 27/12/2026: flechas en el menú, favoritos y filtro del cuadro de mando, RESET selectivo con favoritos predeterminados, ocho cámaras y eventos sísmicos debajo de los registros. Se añade Tormentas con imágenes oficiales de Euskalmet, actividad eléctrica EUMETSAT LI y radar de precipitación separado. Catálogo: 105 indicadores. Suite: 128 pruebas aprobadas. Fuentes, comprobaciones y límites en [TORMENTAS_Y_AJUSTES.md](TORMENTAS_Y_AJUSTES.md).
