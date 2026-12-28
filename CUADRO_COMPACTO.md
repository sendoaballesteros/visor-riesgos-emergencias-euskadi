# Cuadro de mando compacto y controles de ubicación

Revisión del 28/12/2026. La interfaz continúa funcionando en GitHub Pages bajo una ruta de repositorio.

## Cuatro escenarios

El selector contiene cuatro opciones: Configuración libre, Situación general, Meteorología y costa e Inundaciones y crecidas. Se retira Incendios del selector; sus indicadores siguen disponibles en el catálogo. El catálogo completo de indicadores sigue disponible en Configurar panel.

Los escenarios anteriores de los perfiles se adaptan a esas opciones sin eliminar tarjetas, favoritos, referencias ni tamaños guardados. Astronomía, meteorología espacial, comunicaciones e Incendios pasan a Configuración libre; los escenarios meteorológicos y costeros se agrupan en Meteorología y costa. Los perfiles se adaptan cuando se cargan o importan.

Se retiran las etiquetas de recomendado y las explicaciones que las presentan como tales. El catálogo de configuración se ordena alfabéticamente. Al cambiar de escenario se cargan automáticamente sus indicadores disponibles y se retiran los botones de carga manual. Los indicadores comunes conservan su tamaño y referencias propias. Configuración libre mantiene las tarjetas actuales para editarlas manualmente; cambiar la localidad no sustituye los indicadores elegidos.

## Tarjetas y detalles

Las tarjetas muestran el nombre, favorito, valor o resumen, unidad, localidad y estado/fecha. Su altura es de 122 píxeles. En la comprobación de escritorio midieron 191 × 122 píxeles; en la de 390 píxeles de ancho se dispusieron dos por fila, de 169,5 × 122. La anchura se adapta a la pantalla y al tamaño elegido; las nuevas tarjetas utilizan Compacta.

Las notas, fuente y fecha de consulta, listas completas, gráficos, referencias y controles se muestran al pasar el cursor sobre la tarjeta. El botón ⓘ permite mantener abierta la ficha, también con teclado o en móvil; X o Escape la cierran. La ficha se sitúa dentro del área visible y tiene desplazamiento propio. Se mueve el contenido existente para conservar sus controles, sin duplicar identificadores de gráficos. Los sismogramas de las tarjetas se cargan al abrir el detalle.

Se conservan los favoritos directos, Solo favoritos, tamaños, reordenación mediante flechas, selección de referencias, perfiles y exportación. Los datos ausentes y las copias antiguas siguen indicados en el resumen.

## Seguir y olvidar la ubicación

Mi ubicación incluye Seguir mi posición, Actualizar y Olvidar ubicación. El seguimiento del mapa empieza desactivado. Al activarlo centra la posición conocida y, después, cada nueva posición válida, conservando el zoom. Desactivarlo permite explorar sin que las renovaciones muevan la vista. El marcador y su precisión continúan actualizándose. El botón Dejar de seguir de la barra del mapa permite detener el centrado sin volver a localizar el marcador. La ventana bajo el reloj también muestra el control mientras existe un marcador.

Olvidar ubicación retira el marcador y el círculo, detiene el temporizador y descarta respuestas pendientes. El seguimiento del mapa se desactiva y no se conserva tras recargar. Si estaba activo el modo de localidad más cercana, el último municipio queda como referencia fija, conforme al funcionamiento documentado de Olvidar ubicación.

El seguimiento del mapa y la referencia municipal automática son controles independientes. Un cambio de estado de consulta, sin una posición nueva, no vuelve a centrar un dato antiguo. El marcador y su ficha se actualizan sin destruirlos y recrearlos; la ficha permanece abierta al cambiar el seguimiento. Su altura se adapta al espacio del mapa.

## Verificación

209 pruebas aprobadas. Incluyen seguimiento activado/desactivado, zoom, actualizaciones válidas frente a cambios de estado, eliminación, conservación del marcador y su ficha, cuatro escenarios, carga automática, cuatro webcams, adaptación de perfiles anteriores, temperaturas extremas y orientación del viento.

En navegador local: activación y desactivación de seguimiento desde ficha y barra, renovación con ficha abierta y eliminación desde Olvidar ubicación, sin errores de consola. En Mi cuadro de mando: cuatro opciones, altura de tarjetas, detalle al pasar el cursor, apertura con ⓘ, foco de teclado, cierre y ausencia de etiquetas de recomendado en Configurar panel.

En modo estático bajo /proyecto/: cuatro escenarios, tarjetas conservadas y fichas de detalle. A 390 × 844, el documento tuvo 375 píxeles útiles sin desbordamiento horizontal; el detalle midió 351 píxeles de ancho, situado de x=12 a x=363. Se restauró el tamaño normal. No se modificaron los favoritos ni los perfiles del usuario durante esas comprobaciones.


## Webcams manuales y ubicación

Webcams de proximidad admite hasta cuatro cámaras, seleccionadas desde el catálogo ordenado por distancia. Se eliminan las sugerencias, su botón y la selección automática. Las cámaras elegidas permanecen al cambiar la localidad o el escenario; cada una conserva la X para retirarla. Al alcanzar cuatro, Añadir webcam queda desactivado. En escritorio se disponen hasta cuatro columnas, con dos o una en pantallas más estrechas. Los perfiles anteriores mantienen sus cámaras y se adaptan al modo manual; el formato de importación y exportación conserva las cuatro selecciones.

Se retira del cuadro de mando Otras localidades y ubicación actual y sus acciones de búsqueda y GPS. Los lugares ya guardados en perfiles se conservan. La localidad de referencia y la ubicación del navegador se gestionan mediante los controles comunes de Preferencias y la cabecera.

Comprobación de esta revisión: en modo estático, seleccionar Inundaciones, Meteorología y costa o Situación general cargó automáticamente doce indicadores disponibles; Configuración libre conservó los indicadores presentes. Se añadieron cuatro webcams, se comprobó el bloqueo de la quinta y su conservación al cambiar de escenario. Se retiraron las cuatro cámaras de prueba y se restauraron los dos indicadores originales. En el visor principal se comprobó la lista de cuatro escenarios, la ausencia de los apartados retirados y la conservación de sus dos cámaras existentes. Sin errores de consola en la comprobación estática.

## Temperatura y viento · versión 1.0.0

Configurar panel incluye Temperatura máxima y mínima como un único indicador. También permite elegir Temperatura máxima y Temperatura mínima por separado. Los extremos son predicciones diarias del modelo, con fecha del día UTC; no son máximas o mínimas observadas en una estación. El indicador combinado identifica el día vigente y muestra Sin dato si falta un extremo o no existe ese día en la respuesta.

Dirección del viento incorpora una flecha orientada con el valor en grados, una referencia N y ayuda que indica de dónde viene el viento. Se conserva el número. No se dibuja una flecha si falta la dirección o su valor no es válido. Aparece en la tarjeta compacta y en sus detalles.
