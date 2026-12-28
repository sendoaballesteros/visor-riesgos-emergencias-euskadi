Revisión de datos y tarjetas · 26/12/2026

**Radiación ambiental**

Se integra la [Red de Vigilancia Radiológica Ambiental del Gobierno Vasco](https://www.euskadi.eus/web01-a2indust/es/ad31aVigilanciaWar?locale=es), alternativa a la consulta REA del CSN que no proporcionaba series fechadas utilizables.

La aplicación pública contiene un bloque JSON de datos con coordenadas, tasa, fecha de medición y fecha de modificación. Se extrae como JSON, sin ejecutar el código de la web. Las unidades se contrastaron con el recurso público de su visor: nSv/h. Se eliminan identificadores de usuarios de edición y otros campos ajenos a la medición.

| Estación | Media del 25/12/2026 | Modificación publicada |
|---|---:|---|
| Bilbao-EIB | 64 nSv/h | 26/12/2026 |
| Vitoria-Lakua | 70 nSv/h | 26/12/2026 |
| Sanse-Igeldo | 66 nSv/h | 26/12/2026 |
| Euskalmet-Arrasate | 97 nSv/h | 26/12/2026 |
| Euskalmet-Cerroja | 74 nSv/h | 26/12/2026 |
| Euskalmet-Iturrieta | 94 nSv/h | 26/12/2026 |
| Euskalmet-Ordizia | 82 nSv/h | 26/12/2026 |
| Euskalmet-Paganos | 76 nSv/h | 26/12/2026 |

Son medias diarias de tasa de dosis equivalente ambiental H*(10). La publicación corresponde al día anterior; no se presenta como lectura instantánea. La fuente facilita fechas con precisión de día, sin hora. El panel distingue fecha de medición, modificación del dato en origen y consulta del visor con hora local. No se utiliza la fecha de modificación de la ficha de la estación como fecha de la lectura.

La consulta se almacena una hora. El ciclo general del visor sigue siendo de cinco minutos. Las fechas imposibles, futuras o incoherentes se rechazan. Una media de más de dos días queda identificada como antigua. No se calcula un umbral de emergencia ni una dosis personal. El panel y la capa cartográfica muestran los ocho puntos y enlazan con su evolución pública.

Condiciones: atribución al Gobierno Vasco y enlace a la fuente. La aplicación no declara una licencia específica para su conjunto; se mantienen sus derechos y [aviso legal](https://www.euskadi.eus/informacion/-/informacion-legal/). No se redistribuyen su código, fotografías ni otros elementos del visor. La integración recoge datos numéricos y fechas de consulta pública. Los datos no se confunden con UVI ni con exposición a radiofrecuencias.

**Municipios meteorológicos y cuarta tarjeta**

El selector de Meteorología y UV dispone de 71 localidades predefinidas con coordenadas, a partir de [Pueblos de Euskadi, Open Data Euskadi](https://opendata.euskadi.eus/catalogo/-/pueblos-de-euskadi/) y las tres referencias de capitales conservadas. Es una selección de localidades, sin afirmar que sea un registro completo de municipios actuales.

Un buscador permite añadir más localidades de Euskadi mediante Open-Meteo Geocoding / GeoNames. Se filtran homónimos de otros países y comunidades; el backend comprueba además el punto contra el límite de Euskadi. Se validó la búsqueda y carga de Getxo. Los nombres, coordenadas y selecciones añadidas se guardan en este navegador; no se solicita ubicación personal.

Al seleccionar una localidad se consulta su propia celda en Open-Meteo con las mismas variables del panel: temperatura, sensación, humedad, viento, precipitación, visibilidad y UV. La caché por coordenadas dura quince minutos. No se hacen peticiones de predicción para todas las localidades al abrir la página. Si falta respuesta se muestra ausencia o una copia antigua de esa misma localidad; nunca se sustituye por una capital.

La cuarta tarjeta de cabecera conserva Bilbao, Donostia y Vitoria fijas y permite escoger otra localidad. Incluye icono, temperatura, sensación, humedad, mínimas/máximas, UVI con categoría y color, amanecer y ocaso calculados. La selección de la tarjeta es independiente de la selección de consulta del panel. Se identifica como previsión por modelos, no como observación de una estación.

En la distribución estática, las consultas individuales y búsquedas usan las API públicas con CORS. Se comprobó la carga de Durango desde `/proyecto/`. [Open-Meteo](https://open-meteo.com/en/docs): datos CC BY 4.0, servicio gratuito para uso no comercial sujeto a sus condiciones. Los tres valores fijos y las otras capas siguen usando sus JSON programados.

**Tabla de hidrología**

El nuevo agregado `hydrology` conserva las 56 estaciones de aforo del catálogo y consulta sus lecturas con cuatro solicitudes concurrentes y caché individual. La tabla añade niveles en metros, caudales en m³/s, identificación del parámetro y hora original, fecha del archivo diario y consulta del visor. Los caudales calculados conservan esa denominación.

Cada estación mantiene sus valores disponibles; si falta el nivel o caudal, aparece «Sin dato disponible». Una estación sin respuesta no desaparece de la tabla. El cero es una medida válida y se descartan centinelas inválidos. Las horas originales de Euskalmet no declaran zona. Los ceros verticales pueden diferir entre estaciones: no se interpretan los valores como profundidad comparable ni se calcula riesgo de inundación con un umbral propio. El enlace a las lecturas y evolución permanece.

**Cuatro tarjetas de calidad del aire**

Ambiente conserva el acceso a estaciones y contaminantes. Añade tarjetas de Bilbao, Donostia y Vitoria-Gasteiz y una cuarta con selector entre municipios con mediciones recibidas. La comprobación aportó 35 municipios. Cada tarjeta permite escoger estación cuando hay varias y muestra su nombre; no se mezclan estaciones para inventar un promedio municipal.

Las referencias iniciales son Mª Díaz Haro (Bilbao), Avda. Tolosa (Donostia) y 3 de Marzo (Vitoria-Gasteiz). Se presentan PM2,5, PM10, NO₂, O₃, SO₂ y CO cuando constan, con las unidades originales, ICA oficial publicado, fecha de observación y consulta. Una variable ausente queda sin dato. No se deriva un ICA propio.

El cuadro del ICA muestra su significado, «Índice de Calidad del Aire», y un color según la categoría publicada: verde para Muy buena, verde claro para Buena, amarillo para Mejorable, naranja para Mala y rojo para Muy mala. Una leyenda mantiene las categorías visibles. Los datos ausentes o categorías no reconocidas quedan en gris. La paleta es de presentación del visor; no recalcula el índice ni sus umbrales. Las cinco categorías se contrastaron con las [definiciones del Gobierno Vasco](https://www.euskadi.eus/contenidos/estadistica/amb_ica_2024/es_def/090203_ICA_Definiciones_ca.pdf).

La API devuelve filas de horas posteriores completadas con ceros y sin ICA. Se comprobó que la última lectura con mediciones e ICA de Llodio era de las 17:00 UTC, mientras las filas posteriores y futuras contenían únicamente ceros. El parser compartido entre servidor y modo estático no confirma como medición una fila con dos o más valores, todos cero y sin ICA. Busca la última fila contrastable anterior y conserva su fecha. Esto no declara falsos todos los ceros: un cero individual dentro de una lectura se conserva, y una fila con ICA oficial se admite. Si solo hay filas sin confirmación, se informa de ausencia de medición verificable.

El agregado consulta la red con cuatro peticiones concurrentes y respeta las cachés. Las lecturas de más de cuatro horas o copias tras fallo se identifican como antiguas. Los datos son provisionales y pueden tener retraso. [Red oficial del Gobierno Vasco](https://www.euskadi.eus/informacion-sobre-la-calidad-del-aire/web01-a2ingair/es/).

**Distribución de las tarjetas y comprobaciones**

Las tarjetas meteorológicas comparten altura y posiciones de icono, temperatura, sensación, humedad, UV y horas solares. La cuarta utiliza el espacio del encabezado para su selector. Las cuatro tarjetas ambientales comparten encabezado, estación, ICA, rejilla de contaminantes y fechas. Se verificaron alturas iguales en cada conjunto y adaptación a 390×844 sin desbordamiento horizontal.

En la revisión inicial de esta ampliación se aprobaron 50 pruebas automáticas, incluidos datos ausentes, ceros, horas futuras, fechas radiológicas, homónimos fuera de Euskadi y estaciones sin respuesta. La validación incluye navegación y datos del modo estático. No es una certificación de uso operativo de emergencias.

La revisión posterior amplía las medias diarias radiológicas con gráfico, añade explicaciones y categorías por contaminante, y define el inicio sin capas y RESET. Véase [FUNCIONES_RECIENTES.md](FUNCIONES_RECIENTES.md), que incluye también las nuevas funciones costeras y de comunicaciones.
