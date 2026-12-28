# Versión 1.0.0 · 28/12/2026

Visor Interactivo de Riesgos y Emergencias de Euskadi. Autor: Sendoa Ballesteros Peña. Afiliación: Euskal Herriko Unibertsitatea / Universidad del País Vasco (EHU).

DOI: [10.5281/zenodo.25657971](https://doi.org/10.5281/zenodo.25657971).

## Cambios finales

En Meteorología, Temperatura sustituye al título Temperatura modelada. Bajo el valor actual aparecen Máx. y Mín. en un tamaño menor. Se mantiene la identificación general del panel como predicción por modelos y la fecha del dato.

Mi cuadro de mando permite añadir Temperatura máxima y mínima en una sola tarjeta o elegir cada extremo por separado. La flecha de Dirección del viento señala su procedencia, con norte como referencia y ayuda al pasar el cursor. Se conservan el valor en grados, la fecha, los favoritos y los perfiles anteriores. El catálogo incluye 106 indicadores.

El cuadro de mando queda con cuatro escenarios y carga automática de indicadores al elegirlos. Configuración libre conserva la selección. Las tarjetas compactas miden 122 px de alto; los detalles se abren al pasar el cursor o pulsar ⓘ. Webcams de proximidad admite cuatro cámaras manuales, sin sugerencias. El apartado Cámaras conserva su límite independiente de doce previsualizaciones.

La referencia bibliográfica, Acerca de, CITATION.cff y .zenodo.json utilizan la versión 1.0.0 y el DOI del proyecto.

## Fechas y datos ausentes

Las temperaturas máxima y mínima son extremos diarios previstos para el día UTC publicado por Open-Meteo. No son mediciones de estación. El indicador combinado y la tarjeta de Meteorología buscan la fecha vigente; si no está disponible muestran datos ausentes, sin tomar otro día ni convertir ausencias en cero. Los valores cero y negativos se conservan. Una dirección desconocida tampoco genera una flecha.

El paquete incluye la copia estática generada el 28/12/2026 a las 15:01:15 UTC. Esa fecha se conserva y no se cambia al empaquetar. Cada fuente mantiene su fecha propia y sus avisos de antigüedad. La copia contiene 36 fuentes: 32 disponibles y 4 parciales en el momento de la recogida; su disponibilidad posterior puede variar.

## Comprobaciones

209 pruebas automatizadas aprobadas, incluidas las temperaturas diarias con cero, valores negativos, fecha ausente o un extremo incompleto y las direcciones cardinales. Comprobada la sintaxis de 119 archivos JavaScript, las referencias a recursos locales y los metadatos de citación.

Revisado en navegador el servidor local y el modo estático bajo /proyecto/: Temperatura con extremos de 10 px frente al valor principal de 24 px; nuevo indicador combinado de 122 px de alto sin desbordamiento; flecha desde NO para 316°; referencia bibliográfica y DOI. Sin errores de JavaScript en la comprobación estática. Se retiraron los indicadores de prueba y se conservaron los indicadores y favoritos originales.

## Distribución

El ZIP contiene el visor, sus bibliotecas locales, datos fechados, pruebas, documentación y workflow para publicar public/ en GitHub Pages. Las rutas relativas están preparadas para un repositorio. La configuración de publicación se explica en [PUBLICACION.md](PUBLICACION.md); la comprobación local no equivale a haber desplegado en GitHub.

Se mantienen las condiciones de [LICENSE.md](LICENSE.md) y las atribuciones de cada proveedor. El visor conserva sus avisos sobre disponibilidad y carácter informativo.
