# Preferencias, cabecera, meteorología y cámaras

Revisión del 28/12/2026. Estos cambios funcionan en `public/` servido bajo una ruta de repositorio, sin un servidor de API. No se ha publicado ni ejecutado el workflow en GitHub.

## Preferencias

«Localidad de referencia» sustituye a «Localidad de preferencia». Los controles editan un borrador. El botón **Actualizar** se activa únicamente cuando hay diferencias con lo aplicado; volver al valor original lo desactiva. Al pulsarlo se guardan y aplican localidad, tema, territorio, proveedores, categorías y umbral de avisos, sonido, presentación de capas y formato de coordenadas. La autorización de notificaciones sigue siendo una acción explícita del navegador.

Las renovaciones de datos conservan los cambios pendientes. La selección de proveedores muestra también lo que está aplicado al visor. Se comprobaron los modos de observaciones de Euskalmet y mareógrafos, y el retorno a predicción Open-Meteo y comparación de mareas. Los avisos oficiales permanecen disponibles.

La minimarea elige entre Bilbao y Pasaia según la distancia a la localidad de referencia. Se calcula al abrir el visor y al aplicar una nueva localidad; sin referencia válida utiliza Bilbao. El selector permite cambiar de puerto durante la consulta. La hora y naturaleza de los datos conservan las reglas anteriores.

## Reloj y ubicación

La hora local es amarilla y sus segundos tienen un tamaño menor. Se ha eliminado el recuadro. La cabecera ampliada ofrece un texto en cursiva bajo el reloj que abre una ventana con X y botón Cerrar. La versión reducida oculta ese texto.

La ubicación se solicita únicamente al pulsar **Activar ubicación del navegador** dentro de la ventana. Requiere permiso y un contexto seguro, como HTTPS de GitHub Pages; véase [documentación de geolocalización del navegador](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition). Si falta, se indica sin sustituirla por la localidad de referencia ni por una geolocalización de IP. Se muestran fecha de la posición, precisión declarada y altitud cuando el dispositivo la proporciona.

El municipio se estima por proximidad al catálogo local de Euskadi, con la distancia indicada. No certifica un término municipal. La posición permanece en memoria de la página: no se añade a preferencias, exportaciones ni peticiones meteorológicas, y no se envía a un servicio de geocodificación. El proveedor de localización del navegador puede utilizar sus propios servicios.

Formato inicial: **UTM · ETRS89 (aproximado)**, con huso automático y ejes Este/Norte en metros. Se proyecta sobre GRS80 la posición WGS84 del navegador; no se aplica una transformación geodésica con corrección de época. Se identifica esta limitación en pantalla. El [IGN explica las diferencias entre WGS84 y ETRS89](https://www.ign.es/web/en/preguntas-frecuentes). Fuera del ámbito europeo admitido se muestran coordenadas WGS84 sin una etiqueta ETRS89 falsa. También pueden elegirse grados decimales o grados, minutos y segundos. Solo se guarda el formato.

## Meteorología

La primera tarjeta resume la situación modelada mediante icono y texto: despejado, nuboso, lluvia, niebla, nieve o tormenta, según el código meteorológico publicado. Incluye fecha de validez. Se añade una tarjeta compacta del UVI horario, con categoría escrita y color: verde, amarillo, naranja, rojo o morado; sin dato, gris. Su ayuda explica el índice. La ausencia de una hora válida no se convierte en cero. Se conservan las evoluciones y la tarjeta explicativa del UVI.

Punto de rocío conserva el valor y la fecha; se elimina la frase descriptiva larga de esa tarjeta.

## Doce cámaras

El mosaico de Cámaras admite hasta **12** selecciones. Contador, aviso de límite, persistencia y RESET con favoritas utilizan el mismo límite. Las selecciones anteriores se conservan. Cada tarjeta mantiene la X para quitarla sin abrir el directorio. Las dos webcams adicionales de Mi cuadro de mando conservan su propio límite.

## Comprobaciones

174 pruebas automáticas aprobadas. Incluyen independencia del borrador, restauración del valor original, renovación de preferencias no editadas, puerto cercano, proyección UTM, signos y redondeos geográficos, ausencia de datos, persistencia del formato y límite de doce cámaras.

En navegador local: botón inicialmente desactivado; tres cambios pendientes sin modificar el visor; aplicación de Donostia, Euskalmet y mareógrafos; selección automática de Pasaia; retorno a la referencia original y proveedores originales; tarjetas de meteorología; ventana de ubicación y cierre; ocultación al reducir. Se previsualizaron doce cámaras, se rechazó la decimotercera y se quitaron las cuatro de prueba con la X, conservando las ocho originales.

En distribución estática bajo `/proyecto/`: carga en modo estático, aplicación de preferencias y puerto, tarjetas de meteorología y filtro de vuelos con retorno a Todos. Sin errores de consola en esa comprobación. No se solicitó acceso a la ubicación real del usuario: la conversión y los datos ausentes se comprobaron con casos de prueba.


## Centrar el mapa en la ubicación del navegador

La ventana de localización incluye **Centrar mapa en mi ubicación**. Requiere una posición disponible; sin ella permanece desactivado. Al pulsarlo cierra la ventana, abre Mapa y muestra un marcador azul con la fecha de la posición, coordenadas y precisión declarada. Un círculo representa esa precisión, si está disponible. Actualizar ubicación renueva el marcador sin duplicarlo ni volver a centrar la vista. Olvidar ubicación retira el marcador y el círculo; recargar también los elimina. No se guarda la posición en preferencias.

El marcador está separado de las capas temáticas y permanece durante las renovaciones de datos. Para una ubicación fuera del encuadre permitido inicialmente se libera ese límite al centrar, conservando las coordenadas reales; al olvidar la ubicación se restaura. Esto no amplía la cobertura de las fuentes. Las latitudes fuera de Web Mercator se identifican como no representables, sin colocar un marcador falso.

Comprobado el marcador visible y la ficha Mi ubicación en el navegador local, y el botón desactivado sin posición en la distribución estática bajo /proyecto/. No se observaron errores de consola en esas comprobaciones. Seis pruebas nuevas cubren activación explícita, centrado, precisión, renovación, eliminación, límites y coordenadas ausentes. Suite actual: **180 pruebas aprobadas**.


## Renovación de la ubicación y referencia por proximidad

La ficha del marcador **Mi ubicación** incluye un botón **Actualizar**. La localización autorizada se renueva automáticamente cada cinco minutos mientras la página está abierta. Se muestran la fecha original de la posición, la última consulta y la próxima renovación. La petición no reutiliza una posición guardada por el navegador. Actualizar manualmente programa la siguiente renovación a los cinco minutos de terminar la consulta.

Los fallos mantienen la última posición con su fecha y un aviso. Si se deniega el permiso, se detiene el temporizador hasta otra solicitud manual. Olvidar ubicación cancela la renovación y descarta respuestas pendientes. El navegador puede retrasar los temporizadores en segundo plano; al recuperar la visibilidad, el visor solicita una renovación vencida. No se garantiza seguimiento con la página cerrada.

Por defecto, el marcador y su precisión se renuevan sin duplicarse ni recentrar el mapa; Seguir mi posición permite activar el centrado automático. Si la ficha ya estaba abierta, la actualización la conserva sin desplazar la vista. No se guarda la posición en preferencias ni se añade un servicio externo de geocodificación.

En **Tema y territorio**, el selector **Localidad de referencia** incluye **Elegir la localidad más cercana a mí**. Activa o reutiliza la consulta autorizada y propone el municipio más próximo del catálogo de Euskadi, con la distancia al punto municipal de referencia. La selección queda en el borrador y se aplica al pulsar Actualizar. Una denegación conserva el municipio anterior y permite elegirlo manualmente. Con el modo automático guardado, cada renovación válida de la ubicación actualiza la localidad de referencia.

Verificación: botón del marcador y próxima consulta comprobados en navegador local; propuesta de localidad distinta sin modificar la referencia aplicada; cancelación de ese cambio de prueba para conservar la referencia del usuario. En la distribución estática bajo /proyecto/ se comprobaron la nueva opción, el estado inicial sin marcador y la explicación de renovación, sin errores de consola. Temporizador, recuperación de segundo plano, concurrencia, errores, permisos y borrador municipal se probaron con reloj controlado. Suite actual: **191 pruebas aprobadas**.


## Localidad de referencia automática y persistente

La opción **Elegir la localidad más cercana a mí** queda guardada como un modo automático al pulsar Actualizar. El selector mantiene esa opción seleccionada y muestra aparte la localidad resuelta. Cada posición válida recibida, tanto por actualización manual como por la renovación de cinco minutos, recalcula el municipio más próximo del catálogo de Euskadi. Si cambia, se actualizan la cuarta tarjeta meteorológica, Mi cuadro de mando, Meteorología, Ambiente, Astronomía, las referencias de proximidad y el puerto de la minimarea. Si sigue siendo el mismo municipio, no se vuelven a imponer sus selectores ni se duplican consultas por ese cambio de referencia.

Al volver a abrir el visor se conserva el modo y la última localidad resuelta. La localización se reanuda automáticamente si el navegador ya tiene concedido el permiso. Si el permiso está pendiente, denegado o no puede comprobarse, se conserva la referencia y se indica que debe activarse la ubicación. No se guarda una coordenada GPS en preferencias; se guardan el modo y el identificador municipal.

Elegir un municipio concreto y pulsar Actualizar desactiva el seguimiento de la referencia. La posición del marcador puede seguir renovándose por separado. Olvidar ubicación detiene la localización y conserva el último municipio como referencia fija. Los fallos de lectura conservan la última referencia con aviso. Los borradores de Preferencias se protegen frente a una actualización automática mientras se está eligiendo un municipio fijo.

Verificación: **198 pruebas aprobadas**, incluido un recorrido de dos municipios mediante el temporizador controlado de cinco minutos, propagación a paneles y puerto, referencia fija, fallos, permiso al reabrir, persistencia, Reset y edición pendiente. En navegador local se comprobaron selección automática, aplicación, conservación del modo tras recargar y reanudación con permiso concedido. Después se restauró la referencia original del usuario. En la prueba estática bajo /proyecto/, una consulta de ubicación agotó el tiempo de espera: se mostró el aviso y se conservó correctamente la referencia anterior. Sin errores de consola en esas comprobaciones.


Revisión: Mi cuadro de mando con cinco escenarios, sin etiquetas de recomendado y tarjetas de 122 px de alto con detalles al pasar el cursor o pulsar ⓘ. Mi ubicación incorpora Seguir mi posición y Olvidar ubicación; Dejar de seguir en la barra del mapa detiene el centrado sin detener la renovación del marcador. Detalles, conservación de perfiles y comprobaciones en [CUADRO_COMPACTO.md](CUADRO_COMPACTO.md). Suite actual: 203 pruebas aprobadas.
