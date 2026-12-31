# Euskadi Observa · 1.6.5 · 31/12/2026

Las webcams de refugios y estaciones de esquí muestran la fecha y hora del archivo cuando su proveedor las publica. La captura, la modificación y la comprobación aparecen diferenciadas y en hora local. No se sustituye una fecha ausente por la hora de consulta.

Un aviso visible destaca los archivos con más de una hora de antigüedad como **Imagen antigua · puede estar congelada**. Es un umbral orientativo, no confirma una avería. Cuando falta la fecha o no puede renovarse su comprobación, aparece un aviso de actualización sin verificar. Una fecha reciente no certifica que la imagen esté en directo ni que su contenido se renueve.

Se aplica en **Cámaras → Webcams de refugios y estaciones de esquí**, en las webcams de **Montaña** y en las de **Mi cuadro de mando**. Se mantiene la imagen y el acceso al proveedor aunque el archivo sea antiguo.

La recogida de metadatos utiliza peticiones HEAD cada cinco minutos, con concurrencia limitada. Solo se usa GET si el servidor rechaza HEAD con 405 o 501; la imagen se valida y se descarta después, sin archivo histórico. Un fallo conserva la última fecha válida de esa URL y señala la comprobación fallida. Una nueva consulta del catálogo no rejuvenece la imagen. Se rechazan fechas inválidas o futuras. En GitHub Pages las recogidas pueden retrasarse.

Validación: cabeceras de las 16 imágenes, fechas independientes, conservación ante fallos, ausencia de datos, umbrales de antigüedad, selección de Gorbea, pruebas del proyecto y revisión visual en Pages. Las tres imágenes de Alto Campoo activaban el aviso de antigüedad en la comprobación.

Se mantienen autoría, afiliación y licencias, así como el DOI general **10.5281/zenodo.25657970**.
