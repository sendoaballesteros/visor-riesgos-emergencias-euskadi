Cambios comprobados el 26 de diciembre de 2026. Estos ajustes sustituyen las decisiones iniciales sobre capas activadas al abrir el visor.

**Mareas y Costa**

Mareas conserva las curvas, intervalos y opciones de comparación entre mareógrafos y modelo MSL. Costa tiene un selector con once sectores de predicción y las plataformas que aporten mediciones. La comprobación incluyó Bilbao/Getxo, Plentzia/Gorliz, Bakio, Bermeo/Mundaka, Lekeitio, Ondarroa/Mutriku, Deba, Zumaia/Getaria, Zarautz/Orio, Donostia/Pasaia y Hondarribia, además de las plataformas de Bilbao y Pasaia.

Se muestran viento y rachas, temperatura del agua, altura, periodo y dirección del oleaje, mar de fondo, temperatura del aire, presión, visibilidad y precipitación cuando hay datos. Las predicciones incluyen curvas de oleaje y viento de hasta 12, 24 o 48 horas, limitadas por la serie recibida. Las brújulas señalan la **procedencia** del viento, las olas y el mar de fondo, con norte fijo y texto en grados y orientación. Si falta dirección no se dibuja una flecha.

La predicción marina y la atmosférica son productos distintos de [Open-Meteo](https://open-meteo.com/en/docs/marine-weather-api). Cada uno conserva la celda utilizada, unidades y hora de validez. Se valida el orden de las zonas, la secuencia temporal y las unidades. Si falla un producto, los valores del otro permanecen identificados y los ausentes quedan sin dato. No se reutiliza el viento de una capital. La consulta tiene caché de una hora; la revisión del visor cada cinco minutos respeta ese intervalo. La API no indica la hora de ejecución de los modelos; `generationtime_ms` no se interpreta como una fecha. Datos CC BY 4.0, con atribución a Open-Meteo y proveedores; el servicio gratuito está sujeto a uso no comercial.

Las mediciones de Euskalmet conservan fecha y hora original por parámetro, modificación del archivo y consulta. No se rellenan con valores modelados. En la comprobación Pasaia publicaba viento, pero carecía de lecturas válidas de varios parámetros marinos. No se equiparan los ceros verticales de mareógrafos y modelos, ni se presenta una predicción como apta para navegación.

El minigráfico de cabecera permite elegir Bilbao o Donostia, con Pasaia como referencia de esta última. Abre inicialmente en Bilbao y conserva la elección durante la sesión, incluidas las actualizaciones automáticas. Distingue lectura reciente de previsión MSL; si faltan ambas, informa de ausencia. Al pulsar el gráfico se abre Mareas.

**Ayudas y colores en Comunicaciones**

Los nombres con ⓘ abren una explicación al pasar el cursor, pulsar o recibir foco con el teclado. Escape, una segunda pulsación o un clic fuera cierran la ayuda. Se incluyen Kp, OVATION, escalas G/S/R, viento solar, SFI, HF, bandas, K, A, rayos X, MUF, LoRa, TTN, Meshtastic, APRS y SDR. Las ayudas funcionan también en ventanas de detalle y en pantallas pequeñas.

Las referencias G/S/R actuales y la previsión G se distinguen con una paleta del visor para los niveles publicados 0–5, junto con etiqueta textual y leyenda. El gris indica datos ausentes, antiguos o sin confirmar. La equivalencia de Kp conserva su identificación orientativa. Los colores de HF describen calidad de propagación publicada. No se calcula un riesgo propio a partir de la velocidad solar, SFI, OVATION, número de nodos o disponibilidad de una web. Tampoco se transforma un índice planetario en una alerta local.

Referencias: [escalas NOAA](https://www.swpc.noaa.gov/noaa-scales-explanation), [glosario NOAA](https://www.swpc.noaa.gov/content/space-weather-glossary), [OVATION](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast), [flujo solar F10.7](https://www.swpc.noaa.gov/phenomena/f107-cm-radio-emissions), [HamQSL/N0NBH](https://www.hamqsl.com/solar.html), [The Things Network](https://www.thethingsnetwork.org/docs/lorawan/what-is-lorawan/), [Meshtastic](https://meshtastic.org/docs/introduction/), [APRS](https://www.aprs.org/) y [Radioclub Foronda](https://www.ea2rcf.org/RXonline/receptores.html).

**Ambiente**

Los seis contaminantes de las tarjetas incluyen ayuda breve, adaptada del [glosario MITECO](https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/glosario-de-terminos.html). Cada contaminante usa su categoría publicada y la paleta del ICA. Una concentración sin categoría queda gris con «Calidad no publicada», como sucedía con CO en la comprobación. No se copia el ICA general de la estación a todos los contaminantes ni se calculan nuevos umbrales. ICA mantiene su significado visible: Índice de Calidad del Aire.

**Evolución de radiación ambiental**

Se incorpora la [evolución oficial del Gobierno Vasco](https://www.euskadi.eus/ad31aVigilanciaWar/evolucion). El archivo público validado contenía ocho estaciones y 31 medias diarias por estación, del 25/11 al 25/12/2026. La fuente `radiationHistory` tiene caché de una hora y se distribuye también como JSON estático. No se ejecuta código de terceros: se analiza únicamente el bloque de datos JSON y se omiten campos ajenos a la medición.

El panel permite elegir estación y ventana de 7, 14 o 30 días; muestra la última media, diferencia con la anterior, porcentaje cuando la base es distinta de cero, media de los siete días anteriores con su número de lecturas y mayor subida entre días consecutivos. Un hueco interrumpe el gráfico y no genera una comparación entre días contiguos inexistentes. La escala parte de cero por defecto; se puede ajustar con advertencia de su efecto visual. La tabla conserva fecha de medición y modificación en origen. El cursor muestra solo fecha cuando la fuente no aporta hora.

Son medias diarias, que pueden ocultar cambios breves. Las diferencias son descriptivas y no activan una alarma propia ni permiten atribuir el origen de una variación. Las condiciones generales del Gobierno Vasco se enlazan en [FUENTES.md](FUENTES.md); no se atribuye una licencia específica que la página no indique.

**Inicio, RESET y avisos del mapa**

Cada apertura comienza en Mapa con todas las capas temáticas desactivadas, aunque estuvieran activas en la visita anterior. El fondo inicial de fábrica es callejero. Las demás preferencias locales habituales se conservan hasta pulsar RESET.

RESET restablece capas, fondo, vista inicial, filtros, selección de localidades, intervalos, posición del radar, favoritos y alertas locales mediante recarga. Solo elimina las claves locales propias del visor; no borra otros sitios ni las cachés compartidas de fuentes. La cabecera de móvil puede desplazarse con la página para dejar espacio a los paneles.

El aviso de fuentes sobre el mapa tiene una X accesible. Al cerrarlo se oculta ese mismo mensaje durante la sesión, también después de actualizar. Un mensaje diferente puede aparecer. El detalle de las incidencias sigue disponible en Estado de las fuentes.

**Verificación**

66 pruebas automáticas aprobadas. Se comprobaron datos ausentes, unidades, fechas, orden de zonas, fallo parcial de predicción, categorías de NOAA, referencias antiguas, reinicio y series radiológicas con huecos. La comprobación visual incluyó escritorio, móvil, selección de costa y plataformas, tres flechas de procedencia, ayudas por cursor/pulsación/teclado y ayudas ambientales tras compartir su motor de presentación. También se revisó el modo estático bajo `/proyecto/`, sin errores de consola observados. No constituye una certificación de uso operativo de emergencias.


Las novedades posteriores de Astronomía, Meteorología, polen, Montaña y Cámaras se describen en [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md).
