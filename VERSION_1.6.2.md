# Euskadi Observa · 1.6.2 · 30/12/2026

Esta entrega incorpora la publicación automática de releases estables de GitHub en Zenodo, conservando el DOI general **10.5281/zenodo.25657970**.

El workflow comprueba el tag, la versión y el commit, ejecuta las pruebas y genera un ZIP de los archivos versionados. Crea una nueva versión del último registro de la familia, verifica el archivo depositado y publica. No se archivan las consultas periódicas de datos, los pushes, las prereleases ni los borradores de releases.

El modo de comprobación prueba la lectura autenticada desde GitHub sin crear registros ni modificar Zenodo. La ejecución inicial verificada corresponde a [GitHub Actions](https://github.com/sendoaballesteros/visor-riesgos-emergencias-euskadi/actions/runs/52774489860).

La automatización evita duplicar una versión ya publicada y se detiene ante un borrador manual, una familia DOI distinta o un archivo que no coincide en nombre, tamaño o checksum. Se conserva un comprobante con el DOI específico y el DOI general. Configuración y límites: [ZENODO_AUTOMATICO.md](ZENODO_AUTOMATICO.md).

Se sincronizan la versión visible, la citación y los metadatos. El texto de «Acerca de» se ajusta a las licencias ya presentes: código original MIT, documentación y divulgación originales CC BY 4.0, y condiciones propias para los materiales de terceros. No se cambian esas licencias.

Se mantienen las mejoras de tráfico, filtros territoriales y municipales, puertos y ventanas del mapa de las entregas anteriores. Las copias de datos incluidas conservan su fecha original y no representan un archivo en tiempo real.

Validación previa: 280 pruebas aprobadas; comprobación de sintaxis y archivos de la distribución. El archivo automático se verifica durante la publicación de esta release.
