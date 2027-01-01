# Euskadi Observa · 1.8.0 · 01/01/2027

Entrega conjunta de las mejoras acumuladas desde 1.7.2.

## Compartir vistas y capturas

- Enlace con apartado, municipio, capas, fondo, ámbito, filtros de tráfico, centro y zoom del mapa.
- QR generado en el navegador, descargable como PNG, y opciones para compartir enlace o imagen mediante el menú del dispositivo y WhatsApp.
- Captura del mapa con capas visibles, leyenda, atribución, fecha y hora y QR para abrir la misma vista interactiva.
- Las vistas recibidas son temporales y conservan las preferencias del destinatario. Los filtros de los avisos meteorológicos también viajan en el enlace y el QR.

## Avisos meteorológicos

- Capa AEMET / Meteoalarm seleccionable y desactivada por defecto, con nueve zonas oficiales de Euskadi, colores amarillo, naranja y rojo y distinción entre avisos vigentes y próximos.
- Filtros por fenómeno y periodo: Solo vigentes o Vigentes y próximos (72 h). Se aplican a polígonos, colores, fichas, contadores y capturas.
- Texto original, emisión, vigencia y consulta diferenciadas. Los datos no confirmados durante diez minutos retiran los colores y se indican.
- La tarjeta Euskalmet conserva el color mientras el aviso siga vigente; la modificación del archivo no se utiliza como fecha de caducidad.

## Otras correcciones

- Sismología recupera archivos miniSEED ya publicados cuando el proveedor no entrega señal reciente. Se conserva la fecha real y se identifica el registro antiguo, sin presentarlo como observación actual.
- Dirección del viento en las fichas del mapa de calidad del aire: grados, flecha y procedencia accesible.

Validación: 392 pruebas aprobadas, comprobación del visor completo, escritorio y móvil de 390 px, captura PNG real y decodificación independiente del QR. Fuentes y bibliotecas de terceros conservan sus condiciones. Los proveedores pueden publicar información parcial o retrasada; consulte Estado de las fuentes.

No es un sistema oficial ni un recurso de alertas certificado. La disponibilidad del menú de compartir depende del navegador, del dispositivo y de los permisos del contenedor. No se envían mensajes durante las pruebas.

[Abrir visor](https://sendoaballesteros.github.io/visor-riesgos-emergencias-euskadi/?v=1.8.0) · [DOI general del proyecto](https://doi.org/10.5281/zenodo.25657970)
