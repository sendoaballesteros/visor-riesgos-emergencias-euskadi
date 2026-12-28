# Tormentas y ajustes del visor · 27/12/2026

## Cambios de uso

- El menú incorpora flechas a ambos lados de los apartados desplazables. Se desactivan al llegar al límite. «Mapa» y «Mi cuadro de mando» permanecen fijos y en negrita. En pantallas de hasta 360 px se separan en dos filas para conservar espacio de lectura.
- El selector de localidad del cuadro de mando permanece arriba, dentro del contenido. Ya no utiliza posición flotante o adherida al desplazamiento.
- «Configurar panel» permite marcar indicadores con una estrella, mostrar solo favoritos y añadirlos al panel. Los favoritos se guardan en este navegador y se incluyen en la exportación JSON; importar combina los identificadores válidos con los existentes.
- Cada tarjeta de indicador de «Mi cuadro de mando» incluye una estrella junto al título. Permite marcar o quitar el favorito sin abrir «Configurar panel». La estrella dorada indica favorito; la vacía, sin marcar. Ambos accesos se sincronizan y utilizan la misma lista guardada, incluida en el filtro de favoritos y la opción de Reset.
- RESET abre una selección de grupos: mapa, preferencias, cuadro de mando, cámaras, historial de avisos, favoritos y perfiles. Favoritos y perfiles quedan sin marcar inicialmente. No se eliminan fuentes o cachés.
- RESET permite usar favoritos como selección predeterminada del cuadro de mando y de cámaras. Respeta veinte indicadores y ocho cámaras, conserva las referencias particulares de las tarjetas favoritas y las localidades añadidas que utilizan. Desmarcar un grupo conserva su configuración. La vista del mapa puede recuperarse una sola vez tras esta recarga si no se ha seleccionado su restablecimiento; una apertura ordinaria sigue comenzando con las capas apagadas.
- La opción se llama «Después del Reset, cargar mis favoritos» y explica su efecto. Si no existen favoritos, indica cómo marcarlos con la estrella. También muestra por qué se desactiva al seleccionar su borrado o cuando no se restablece el grupo que contiene los favoritos. Se distinguen explícitamente «Borrar favoritos» y «Borrar perfiles» de la selección de tarjetas o cámaras. La lista de acciones conserva únicamente «Cancelar» y «Confirmar Reset».
- Cámaras admite hasta ocho seleccionadas, mantiene la selección al filtrar y bloquea una novena. La carga de cada imagen puede fallar de forma independiente. La fecha de consulta no se presenta como fecha de captura. Las dos webcams adicionales del cuadro de mando mantienen su límite propio de dos.
- En Sismología, «Terremotos confirmados y estaciones próximas» aparece debajo de los registros. Se verificó esta disposición con dos estaciones de comparación.

## Apartado Tormentas

Se sitúa junto a Meteorología. Integra un mapa con actividad eléctrica de EUMETSAT LI, un control de evolución de la última hora del producto, reproducción y acceso a la última imagen. El radar de lluvia RainViewer existente puede superponerse como una capa distinta, con su propia fecha. El catálogo del cuadro de mando añade «Rayos y tormentas»; contiene ahora 105 indicadores.

La segunda tarjeta presenta imágenes oficiales de rayos CG e IC de Euskalmet, seleccionables por hora nominal. CG identifica descargas nube-tierra e IC, descargas dentro de las nubes. Las imágenes representan ventanas de 90 minutos de la red LINET. El día y el intervalo exactos se leen en la leyenda impresa del propio mapa; el nombre del archivo solo indica una hora nominal UTC y no demuestra el día.

Las fuentes se revisan cada cinco minutos y se publican también en la copia estática. Se separan fecha disponible del producto, hora solicitada al mapa y consulta del visor. Puede haber retrasos, huecos, interrupciones o ausencia de cobertura. Ninguna imagen o área transparente se interpreta automáticamente como cero rayos.

| Fuente | Acceso validado | Cobertura y actualización | Condiciones y límites |
| --- | --- | --- | --- |
| [Euskalmet · rayos](https://www.euskalmet.euskadi.eus/vamet/radar_ray/es/webmet00-latest.html) | Página, índice público utilizado por su propio visor, JavaScript de referencia e imágenes PNG: HTTP 200 | Euskadi y entorno visible en la imagen. Horas nominales separadas diez minutos; ventana gráfica de noventa minutos | Atribución Euskalmet / Gobierno Vasco / LINET. Se muestran imágenes oficiales, sin extraer coordenadas o recuentos locales no publicados como datos estructurados. La fecha de modificación del índice no sustituye al intervalo impreso. |
| [EUMETView](https://view.eumetsat.int/) | WMS GetCapabilities, GetMap LI AFA y leyenda: HTTP 200. Teselas recibidas en navegador local y estático | Meteosat, incluido Euskadi. Catálogo con instantes de cinco minutos. Última hora presentada bajo demanda | El servicio declara acceso sin restricciones ni tarifas; se atribuye EUMETSAT. Se conserva la fecha disponible del catálogo. La hora del mapa es la solicitada al servicio, que puede admitir selección temporal próxima. |
| RainViewer | Se reutiliza el conector existente | Mosaico de precipitación y fechas independientes | La precipitación no confirma actividad eléctrica. Los fotogramas de ambas fuentes pueden tener horas distintas. |
| [AEMET · rayos](https://www.aemet.es/es/eltiempo/observacion/rayos.html?w=0) | La petición ensayada devolvió HTTP 200 con una página de rechazo, sin mapa utilizable | Sin integración validada en esta comprobación | No se incorpora como proveedor operativo ni se evita su restricción. |
| [Blitzortung](https://www.blitzortung.org/en/contact.php) | Sus páginas documentan mapas incrustables y condiciones de uso | Red colaborativa | No se integra: sus condiciones limitan el uso en sistemas de aviso de tormentas y reservan el acceso a datos brutos. No se emplean intermediarios para eludir estas condiciones. |

LI AFA registra emisión óptica relacionada con destellos en la parte superior de las nubes. **No es un inventario de impactos individuales en el suelo**, no proporciona una distancia de seguridad y no debe leerse como un recuento municipal de rayos. No se crean alarmas nuevas, pronósticos de llegada de rayos ni trayectorias a partir de sus píxeles. Los avisos meteorológicos oficiales continúan en el centro de alertas.

Los mapas y las imágenes se solicitan a sus proveedores bajo demanda. No se archivan fotografías o series de impactos en el ZIP. La distribución estática incluye metadatos fechados y las direcciones públicas de visualización. Es necesario renovar esos archivos para mantener la actualidad; GitHub Actions puede retrasarse.

## Verificación

Suite: **147 pruebas aprobadas**. Los casos verifican conservación de grupos de RESET, favoritos como predeterminados, límites de selección, referencias geográficas particulares, fechas del producto eléctrico y exclusión de imágenes ajenas al índice oficial. Se comprueba también que una consulta reciente no rejuvenezca un producto antiguo y que la hora nominal LINET no se convierta en fecha de observación. Los casos de evolución validan la ventana de una hora, el orden y la exclusión de duplicados, fechas inválidas y futuras, la conservación de una selección al renovarse el catálogo y la ausencia de imágenes interpoladas. Las pruebas de nombres FDSN verifican épocas activas, coincidencia de red y estación, coordenadas compatibles y ausencias explícitas.

En navegador se comprobó el filtro de favoritos, su persistencia después de RESET, dos tarjetas favoritas restauradas como predeterminadas, ocho cámaras simultáneas y rechazo de una novena. También se verificaron los eventos debajo de dos registros sísmicos, las imágenes de Euskalmet y EUMETSAT recibidas, el desplazamiento del tiempo del mapa y el radar con su fecha independiente. El selector superior del panel tiene posición relativa, sin fijación durante el desplazamiento. Las flechas del menú y los accesos fijos se probaron en móvil y se mantuvo el ajuste especial para 320 px.

La explicación de favoritos del Reset se comprobó sin favoritos y con un indicador favorito temporal. Se verificaron la activación de la casilla, el mensaje al desmarcarla, su desactivación al marcar el borrado y su recuperación al desmarcarlo. También se comprobaron los mensajes cuando no se selecciona el grupo correspondiente. El favorito temporal se retiró al terminar y no se ejecutó el Reset de la configuración del usuario. Las seis pruebas de restablecimiento y fuentes de tormentas continuaron aprobadas.

Las estrellas de las tarjetas se comprobaron antes de abrir el catálogo de configuración, con persistencia tras recargar, sincronización entre tarjeta y catálogo y activación mediante Enter. A 390 px, la estrella mide 32 px y la cabecera permanece dentro de la tarjeta, sin desbordamiento horizontal. La tarjeta y el favorito añadidos para la comprobación se retiraron al terminar. No se observaron errores de consola.

La recogida de esta revisión contiene 36 fuentes: 33 disponibles y tres parciales. La parcialidad de una red no se convierte en disponibilidad completa ni en un recuento cero. Las fechas y el estado pueden cambiar después de esta comprobación.

## Capa del mapa principal y ayuda de UVI

SITUACIÓN incorpora «Rayos y tormentas», inicialmente desactivada. Al activarla, la actividad óptica de EUMETSAT LI AFA se superpone al mapa mediante su WMS público. Un control permite apagar esta superposición y conservar el acceso a las detecciones LINET. El indicador del cuadro de mando también puede abrir esta capa.

La leyenda diferencia las descargas CG/IC detectadas por LINET de la actividad eléctrica óptica de satélite. La imagen oficial LINET se abre en una ventana de consulta: no se dispone de coordenadas individuales públicas validadas para dibujar impactos sobre el mapa principal. Se conservan el intervalo y la fecha impresos en la imagen. Se distinguen fecha del producto LI, consulta del visor y hora nominal del archivo LINET; ninguna fecha de consulta acredita por sí sola la actualidad de la imagen.

La capa se renueva con la revisión automática de cinco minutos. Los datos antiguos y los errores de teselas se indican expresamente. La leyenda se puede plegar; en móvil aparece plegada y su X desactiva la capa. RESET del mapa restaura la subcapa de satélite, pero el mapa sigue iniciándose con las capas temáticas apagadas.

Meteorología añade una explicación visible de UVI y ayuda mediante cursor, pulsación o teclado en «Índice ultravioleta (UVI)». Incluye su significado, ausencia de unidad, categorías y procedencia por modelos, con referencia a la [escala internacional de la OMS](https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index).

En navegador se recibieron teselas LI de 256 × 256 px e imagen LINET de 800 px. Se verificaron la apertura y el cierre de la capa, sus fechas, la consulta de detecciones y el inicio con la capa apagada. A 390 px, la leyenda mide 260 px, permanece dentro del mapa y no produce desbordamiento horizontal. La ayuda UVI se comprobó con cursor, pulsación, Enter y Escape. No se observaron errores de consola durante esta revisión.

## Evolución en el mapa principal y tarjetas meteorológicas

Al activar «Rayos y tormentas», el panel lateral muestra un control temporal para la última hora del producto LI, con barra de selección, imagen anterior y siguiente, reproducción/pausa y «Última». La reproducción parte de la primera imagen cuando se inicia desde la más reciente. Avanza tras terminar la carga, con una pausa de 1,5 segundos; si no se confirma la carga en ocho segundos, indica el problema y continúa. No hay reproducción automática al abrir el visor.

El control y la leyenda muestran la fecha y hora seleccionadas en Europe/Madrid. La última fecha disponible del producto y la consulta del visor permanecen separadas. La hora se solicita al WMS, que puede devolver el instante disponible más próximo. Los datos se limitan a la hora anterior al último producto disponible, que puede retrasarse respecto al reloj actual. No se crean imágenes para completar huecos; con una sola imagen se indica que no hay secuencia.

«Última» sigue la imagen más reciente cuando se renueva el catálogo. Una selección histórica se conserva mientras permanezca en la ventana; si queda fuera, se ajusta al primer instante disponible. La reproducción se detiene al cambiar de apartado, ocultar la página, abrir el mapa LINET o desactivar la capa o el satélite. La evolución temporal del mapa principal corresponde a LI; la consulta LINET mantiene su imagen e intervalo oficiales.

En Meteorología se separan «Temperatura y precipitación» y «Visibilidad y nubosidad» en cuatro tarjetas: «Temperatura», «Precipitación», «Visibilidad» y «Nubosidad». Cada tarjeta conserva su gráfica, unidades, fechas y consulta de valores mediante teclado.

La evolución del UVI también se presenta en dos tarjetas independientes: «Evolución del UVI previsto» y «Evolución del UVI con cielo despejado». Cada una conserva su serie, color, intervalo y control de consulta de valores.

Se comprobó en navegador el avance de las 20:15 a las 20:20 locales con cambio de la hora WMS, pausa, selección con Inicio y Fin, regreso a la última imagen, pausa al salir y controles desactivados al apagar el satélite. Las teselas de la imagen histórica recibidas miden 256 × 256 px. A 390 px no se observó desbordamiento: el control temporal ocupa 327 px y las cuatro tarjetas, 347 px de ancho, con una gráfica por tarjeta. No se observaron errores de consola en esta comprobación.

## Filtro del panel y localidades de las estaciones sísmicas

La parte superior de «Mi cuadro de mando» incluye «Solo favoritos», con el número de tarjetas favoritas presentes en el panel y un contador de tarjetas visibles respecto al total. Oculta las demás tarjetas sin eliminarlas, cambiar su orden, tamaño o referencias. Reacciona inmediatamente al marcar o quitar estrellas, incluido el caso de retirar el último favorito. Si no queda ninguna tarjeta visible, explica cómo volver a verlas. El estado del filtro se guarda en las preferencias de este navegador: se conserva tanto activado como desactivado al recargar, cerrar y volver a abrir el visor. En una instalación sin preferencia guardada comienza desactivado. RESET del grupo «Preferencias y selectores» lo devuelve a desactivado; restablecer otros grupos conserva su estado. El filtro del catálogo «Configurar panel» conserva su funcionamiento independiente.

Se verificaron dos tarjetas temporales: una favorita y otra sin marcar. El filtro mostró una de dos; al retirar su estrella, mostró cero de dos y el mensaje correspondiente. Al desactivarlo reaparecieron ambas en el mismo orden y tamaño. También se comprobó su conservación al pasar a Mapa y volver. Las tarjetas y estrellas temporales se retiraron al terminar, conservando el panel inicial del usuario. No se observaron errores de consola.

El inventario sísmico incorpora `SiteName` de las consultas públicas FDSN `level=station` de [EPOS-France / RESIF](https://ws.resif.fr/fdsnws/station/1/) e [IGN](https://fdsnws.sismologia.ign.es/fdsnws/station/1/). Ambos servicios respondieron HTTP 200 en la comprobación del 27/12/2026 a las 21:02 UTC. Se renuevan con la caché del inventario de seis horas; la disponibilidad de registros sigue revisándose cada cinco minutos.

Se conservan nombre publicado, URL y fecha de consulta en `siteName`, `siteSource` y `siteCheckedAt`. La unión exige misma red, código y coordenadas compatibles (diferencia máxima de 0,001° en cada eje). Se excluyen épocas terminadas o futuras. Si hay nombres contradictorios o faltan metadatos, la localidad se deja sin publicar; un fallo de nombres no elimina los canales disponibles. El nombre puede identificar un emplazamiento y no un municipio administrativo: no se realiza una geocodificación aproximada para asignar municipios.

La selección principal, la comparación, la cabecera del registro, el inventario y los puntos del mapa muestran la localidad o emplazamiento. Ejemplos recibidos: FR.PYHE, Hendaye; FR.OSSF, Ossès; FR.IRAF, les chalets d’Iraty. La copia de esta revisión incluye nombres en los 69 sensores del inventario y conserva 36 fuentes. Se mantienen atribución, acceso y condiciones de los proveedores originales; se añaden los nombres publicados, sin redistribuir un catálogo de señales nuevo.

«Estación principal» y «Comparar con» ocupan dos filas separadas de ancho completo. En navegador se verificaron selectores de 1.385 px en escritorio y 347 px a 390 px de pantalla; en ambos casos están separados verticalmente y no hay desbordamiento horizontal.

Persistencia del filtro: comprobada la restauración del estado activado después de recargar y abrir otra pestaña del visor, y del estado desactivado después de recargar. Se añadieron dos pruebas de restauración y RESET selectivo; suite completa de 143 pruebas aprobadas. La selección temporal utilizada en la comprobación se devolvió a su estado original.

## Cabecera lunar, avisos y marcas de los gráficos

La fase lunar de la cabecera muestra entre paréntesis el porcentaje de superficie iluminada, redondeado al entero con SunCalc. Se actualiza con el reloj astronómico. Al pulsarla o utilizar Enter, abre Astronomía, desplaza la vista hasta la tarjeta de la Luna y le da foco. El desplazamiento respeta la preferencia del navegador de reducir movimiento.

La tarjeta superior de Euskalmet aplica fondo amarillo, naranja o rojo al mayor nivel oficial disponible e identifica el nivel también mediante texto. Una copia antigua, una consulta fallida, una fecha no válida o un nivel desconocido se muestran con aspecto neutro. «Sin avisos publicados» requiere la confirmación de la fuente. La revisión de la presentación sigue realizándose cada minuto, con la revisión de fuentes cada cinco minutos.

«Día, noche y presencia de la Luna» incorpora una flecha y una línea vertical para la hora actual de Euskadi, con una etiqueta y fecha visibles. La posición se renueva cada treinta segundos y al volver a la página. Solo se dibuja si el instante actual pertenece al periodo representado, cuyo límite final es exclusivo; en otras noches se indica que queda fuera. La posición utiliza la duración real del intervalo, incluidos los cambios de hora.

El gráfico «Distancia geocéntrica · 30 días anteriores y 30 siguientes» añade «km» sobre las graduaciones del eje vertical y en la descripción accesible del gráfico. Conserva la unidad del encabezado y la consulta de cada punto.

Verificación: 147 pruebas aprobadas. Los casos nuevos cubren prioridad de los niveles oficiales, datos antiguos o fallidos y posición temporal, incluidos cambios horarios. En navegador se comprobaron el porcentaje lunar, el acceso a la tarjeta con ratón y Enter, la flecha en la noche actual, su ausencia para una fecha futura y la etiqueta «km» en el eje. En la consulta real de Euskalmet no había avisos publicados y la tarjeta mantuvo el aspecto neutro.
