# Versión 1.4.0 · 30/12/2026

Se incorpora un filtro compartido de territorio con las opciones **Todos**, **Bizkaia**, **Gipuzkoa** y **Álava**. Está disponible al principio de Tráfico y junto a la capa de tráfico del mapa. Los dos selectores se mantienen sincronizados.

La selección filtra las tablas de incidencias, las obras y cortes programados, los contadores y sus puntos en las capas de tráfico y cortes explícitos. También se aplica a la tabla y la capa de balizas V16, respetando el ámbito de proximidad existente. Las fichas de fuentes muestran los proveedores que cubren el territorio elegido; el estado de GeoAraba se muestra con Todos o Álava.

Se utiliza la provincia publicada, admitiendo sus denominaciones en castellano y euskera y los códigos habituales. Cuando falta el campo, una fuente municipal o foral con cobertura explícita identifica el territorio. No se asigna una provincia a partir de una carretera que puede atravesar varios territorios. Los registros sin territorio identificado solo se muestran en Todos.

Todos es el valor inicial. La elección se guarda con las preferencias y se conserva al actualizar los datos. El filtro actúa sobre la vista y mantiene los datos originales de las fuentes.

Se mantienen las licencias y el DOI general 10.5281/zenodo.25657970.
