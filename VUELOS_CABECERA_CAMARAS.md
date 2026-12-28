Revisión del 28 de diciembre de 2026

## Vuelos de Bilbao / Loiu dentro de Movilidad

Se sustituye la tarjeta de consulta externa por un panel integrado de Flightera, con selector de Salidas y Llegadas, horarios, estados y retrasos publicados. Se presentan ocho vuelos de la selección del proveedor. El enlace permite consultar el listado completo.

El selector **Mostrar** permite elegir Todos los vuelos (inicial) o Solo retrasados o cancelados. Reconoce estados explícitos de cancelación o retraso y minutos positivos de retraso publicados, también cuando el estado principal es En vuelo. No los deduce del color, del horario ni de un estado ausente. El filtro afecta solo a los ocho vuelos recibidos en cada dirección. Si no encuentra incidencias, lo indica dentro de esa muestra; no afirma que todo el aeropuerto opere sin incidencias.

La selección se mantiene al cambiar entre Salidas y Llegadas y al actualizar durante la sesión. Cambiar el filtro no hace una nueva consulta ni modifica las fechas. Se ocultan mediante CSS solo las filas descartadas; el HTML original completo, publicidad, créditos y hora del proveedor se conservan. Un formato no reconocido muestra la tabla completa con aviso. El marco aislado se recrea al cambiar tabla, dirección o filtro para evitar que quede en blanco al volver a Todos. Comprobado en local y en la distribución estática.

| Fuente | Acceso y cobertura | Actualización | Condiciones y límites |
|---|---|---|---|
| [Flightera · módulos de vuelos](https://www.flightera.net/en/widgets/create) | Fragmento público documentado en español, limitado al aeropuerto BIO y a llegadas o salidas | Consulta al abrir Movilidad, cada cinco minutos mientras permanece abierta y mediante Actualizar vuelos. Caché mínima de dos minutos | Gratuito y sin cuenta. Conserva íntegros HTML, enlaces, atribución y anuncio del proveedor. El servicio JSON comercial es un producto distinto y no se utiliza. |

Se muestran dos fechas separadas: la actualización del panel declarada por Flightera en su elemento `time`, y la última consulta correcta del visor. La primera no acredita cuándo se modificó cada estado individual. Ambas se convierten a la hora local de Euskadi; el pie original conserva UTC. No se convierte una respuesta reciente en una fecha nueva de actualización.

Comprobación real: los dos fragmentos devolvieron HTTP 200 y CORS `*`. La consulta local de las 08:16:49 UTC recibió una actualización del panel de las 08:16:48 UTC. Se visualizaron retrasos publicados, entre ellos VY6022 y VY3956. La prueba estática posterior también mostró horarios, retrasos y la fecha del proveedor. Son ejemplos fechados, no valores fijos. No se observó una cancelación real en la muestra revisada; el visor conserva las etiquetas de estado recibidas sin sustituirlas por una interpretación propia ni por contadores de cero cancelaciones.

Un fallo conserva la última tabla como copia antigua, con su fecha original y advertencia. Un cambio de formato, fecha futura o contenido activo inesperado impide tratar una respuesta como válida. La tabla se muestra en un marco aislado sin ejecución de scripts. Las banderas del proveedor están permitidas de forma explícita por la política del servidor local.

Los datos se solicitan durante la consulta del visitante. No se añade el panel de vuelos al recolector programado ni al archivo público de instantáneas. En local se utiliza `/api/airport-board?direction=dep|arr`; en la distribución estática, el acceso CORS documentado. Se conserva el acceso a Aena. La tabla es parcial y no sustituye la confirmación de la aerolínea.

Se comprobaron otras opciones: map.flights permite insertar un panel gratuito no comercial, pero el panel revisado no mostraba una hora de actualización; Airportia también ofrece inserción gratuita, con condiciones de conservación del código; AboutAirports respondió que su panel en directo no estaba disponible para BIO. No se conectaron sus API ni se crearon cuentas.

## Línea de hora actual en Astronomía

El gráfico Día, noche y presencia de la Luna representa ahora el día civil seleccionado, de medianoche a medianoche. Así la línea «Ahora» también puede aparecer durante la mañana del día actual. Se actualiza cada treinta segundos y al recuperar la visibilidad de la página. Para otra fecha se indica que la hora actual queda fuera del periodo, sin dibujar una posición falsa.

Se mantiene el cálculo completo de la noche astronómica y de las ventanas sin Luna de las tarjetas superiores. El nuevo gráfico recorta y une los intervalos reales de las dos noches adyacentes. Respeta los días de 23 o 25 horas por cambio horario.

## Cabecera compacta

El botón Reducir / Ampliar, en la esquina superior derecha, conserva el reloj, fecha y UTC, las cuatro tarjetas con municipio, icono y temperatura, y los avisos de Euskalmet con sus colores. La vista compacta oculta los detalles secundarios de las tarjetas y la mini marea/fase lunar; se recuperan al ampliar. No modifica sus datos ni los paneles temáticos.

La elección se guarda en este navegador. RESET de mapa la conserva; RESET de Preferencias recupera la cabecera ampliada. El área disponible para el mapa y los bloques se recalcula al cambiar el tamaño. En la comprobación a 390×844, la altura de cabecera pasó de 886 a 397 píxeles, sin desbordamiento horizontal.

## X para quitar cámaras

Cada previsualización del mosaico tiene una X en la esquina superior derecha. Quita esa cámara, desmarca su casilla, actualiza el contador y guarda la selección. Las favoritas se conservan. Las respuestas de imágenes que llegan después de cerrar una tarjeta no la vuelven a añadir. Las webcams del cuadro de mando también tienen la X y utilizan su acción de eliminación existente.

Se comprobó la secuencia de ocho a siete cámaras, desaparición inmediata, casilla desmarcada y persistencia al recargar. Después se restauraron las ocho cámaras originales. La localidad de preferencia del usuario se conservó.

## Validación

174 pruebas automáticas aprobadas con `node --test *.test.cjs`. Incluyen fechas y formato del panel de vuelos, rechazo de contenido activo, parámetros limitados, conservación del HTML, filtrado de retrasos y cancelaciones sin ocultar publicidad ni fechas, caché mínima, persistencia de cabecera y cronograma civil con cambios horarios. Navegador local y estático bajo `/proyecto/`, llegada/salida, filtro y recuperación de Todos, línea Ahora por la mañana, tamaños normal y móvil y cierre de cámaras comprobados. La ampliación posterior a doce cámaras y las nuevas preferencias se describen en [PREFERENCIAS_CABECERA_METEO.md](PREFERENCIAS_CABECERA_METEO.md).
