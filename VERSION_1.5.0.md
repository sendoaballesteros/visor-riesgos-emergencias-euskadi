# Versión 1.5.0 · 30/12/2026

Se incorpora un filtro de **municipio** junto al de territorio, tanto en Tráfico como en el mapa. Los dos pares de selectores están sincronizados. Las opciones proceden del catálogo municipal que ya utiliza el visor, se limitan al territorio elegido y se ordenan alfabéticamente. Con Todos los territorios se agrupan por Bizkaia, Gipuzkoa y Álava.

El filtro se aplica a las tablas de incidencias, obras y cortes programados y balizas V16; a sus contadores; y a los puntos de tráfico, cortes explícitos y V16 del mapa. La selección se guarda con las preferencias y se conserva al actualizar los datos. Al cambiar de territorio, un municipio compatible se mantiene; si pertenece a otro territorio, se restablece Todos los municipios.

La identificación utiliza el municipio publicado y sus variantes de nombre, incluidos nombres bilingües, mayúsculas y tildes. Los calendarios municipales de Donostia y Vitoria-Gasteiz mantienen el municipio de su publicador. Los registros sin municipio identificable solo se muestran con Todos los municipios. No se asigna un municipio al punto más cercano de un catálogo de coordenadas.

GeoAraba publica estados de vialidad invernal por tramo, sin campo municipal. Ese listado se consulta con Todos los municipios; una selección municipal muestra su limitación. El panel de Bidegi tampoco permite desglosar sus avisos por municipio y se indica al seleccionar uno. Las fuentes conservan sus coberturas y fechas.

El selector para ordenar por proximidad sigue siendo una referencia de distancia independiente del nuevo filtro municipal. No se modifican los datos originales de las fuentes.

Se mantienen las licencias y el DOI general 10.5281/zenodo.25657970.
