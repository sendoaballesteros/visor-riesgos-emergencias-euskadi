Revisión del 27 de diciembre de 2026. Estos cambios están incorporados tanto al visor local como a la copia estática.

**Polen en Ambiente**

Se integra la predicción de [CAMS/Open-Meteo](https://open-meteo.com/en/docs/air-quality-api), con selector de municipio y de tipo para la curva. En la comprobación había 38 municipios y seis tipos: aliso, abedul, gramíneas, artemisa, olivo y ambrosía. Se muestran concentración prevista en granos/m³, hora de validez, consulta, celda y horizonte real disponible. Resolución aproximada de 11 km, cobertura estacional; no es un recuento medido. Se conserva el acceso a los [informes oficiales de Euskadi](https://www.euskadi.eus/informacion/exposicion-al-polen/web01-a2ingsan/es/).

La fuente `pollen` utiliza las ubicaciones públicas del catálogo ambiental. Una sola consulta agrupa los municipios y se mantiene una caché de una hora. El visor respeta este intervalo aunque revise las fuentes cada cinco minutos. Cambiar de municipio no genera una petición para cada tipo de polen.

La validación comprueba coordenadas, orden de ubicaciones, unidades y calendario. Conserva los ceros publicados y deja los valores nulos o inválidos sin dato. No aplica el filtro de filas de relleno del servicio de contaminantes a este modelo distinto. No deriva categorías de ICA, alertas alérgicas ni un riesgo personal. Condiciones: datos CC BY 4.0, atribución CAMS/Copernicus y Open-Meteo; servicio gratuito de uso no comercial.

**Punto de rocío y viento**

Se solicita `dew_point_2m` en las condiciones actuales y la serie horaria de las capitales y del resto de localidades seleccionables. El panel muestra su valor en °C y fecha. No se sustituye por una capital ni se calcula un valor a partir de datos de distinta hora. Se actualiza la versión de caché para evitar que una respuesta anterior sin ese campo parezca completa.

Viento y rachas tienen una tarjeta propia con velocidad a 10 m, racha del intervalo, fuerza Beaufort y dirección del viento mediante brújula de procedencia. Aparecen validez y consulta. La dirección específica de la racha queda como no publicada: no se le asigna automáticamente la dirección del viento.

La fuerza se obtiene con los intervalos en km/h de la [tabla AEMET](https://www.aemet.es/documentos/es/conocermas/maritima/escalas_de_viento_y_oleaje.pdf), sin redondear previamente la velocidad. Beaufort describe viento medio; la cifra de una racha se identifica como equivalencia por velocidad. No equivale a una alerta oficial. Las tablas de las referencias observadas también muestran fuerza cuando reciben viento o racha, manteniendo fecha y hora original. La ausencia de punto de rocío o dirección en ese agregado no se rellena con predicción.

**Sol y Luna**

Astronomía separa ambos cuerpos en tarjetas. Sol conserva amanecer, ocaso, duración del día y crepúsculos. Luna añade salida y puesta del día local de la ubicación, próxima luna llena, próxima luna nueva, fase, iluminación y edad aproximada.

Se emplean las bibliotecas ya incluidas, SunCalc y Astronomy Engine. El día lunar se delimita en Europe/Madrid y contempla días de 23 o 25 horas por cambio de horario. Si no hay salida o puesta dentro de ese día se indica expresamente. Los cálculos no incluyen obstáculos del terreno. La siguiente luna llena es una efeméride calculada posterior al momento de consulta.

La distancia lunar se calcula entre centros de la Tierra y la Luna. Un indicador compara la distancia actual con los extremos calculados en los 30 días anteriores y posteriores. La curva presenta muestras diarias y el valor actual; los límites incluyen perigeos y apogeos exactos del intervalo. Las etiquetas indican si está más cerca del extremo próximo, en la zona intermedia o más cerca del extremo lejano. El porcentaje expresa posición entre esos límites; no es un percentil ni una comparación con todos los registros históricos. La curva utiliza escala ajustada y conserva fecha de cálculo.

**Comprobación**

74 pruebas automáticas aprobadas. Incluyen ceros y ausencias de polen, unidades, coordenadas y fechas incompatibles; límites Beaufort y direcciones; petición de punto de rocío; días de 23/25 horas; salida/puesta dentro del día local; distancias y extremos lunares. Sintaxis validada en 47 archivos JS/CJS.

Revisión visual: Vitoria muestra rocío, viento, fuerza y fecha; Durango carga su propio rocío y dirección. El polen permite cambiar entre Bilbao y Getxo y entre gramíneas y aliso. Sol y Luna aparecen separados; el gráfico lunar incluye el indicador actual. En móvil no se observa desbordamiento horizontal en estos paneles y los datos se redistribuyen en columnas. La validación no constituye una certificación para uso operativo de emergencias.

Modo estático bajo /proyecto/: verificados punto de rocío, tarjeta de viento, 38 municipios y seis tipos de polen; Sol y Luna separados y control de la curva lunar con fecha y km. Sin errores de consola observados. Servidor de prueba detenido; visor principal conservado.


La ampliación posterior incorpora los colores y ayudas de polen, la selección provincial, fecha/hora de Astronomía, oscuridad y presencia lunar, planetario, Sentry, lluvia y tendencia de presión. La verificación vigente y sus limitaciones se recogen en [ASTRONOMIA_MONTANA_CAMARAS.md](ASTRONOMIA_MONTANA_CAMARAS.md); sustituye los recuentos de pruebas anteriores de este documento.
