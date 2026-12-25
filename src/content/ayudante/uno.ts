import type { Propia } from './tipos';
const P: Record<string, Propia[]> = {
  'masa-balanzas': [
    ['¿Qué balanza conviene usar?', 'elegir mejor cual sirve precisa', 'Fijate en dos cosas: cuánto aguanta cada balanza y cuál es el cambio más chico que muestra.', 'La que aguante el objeto y tenga la resolución más fina que necesites. Para algo liviano, como una hoja, la de cocina casi no lo detecta. Para algo pesado, la analítica puede pasarse de su alcance.'],
    ['¿Qué significa tarar?', 'tara recipiente cero descontar vaso', '', 'Tarar es poner la balanza en cero con el recipiente vacío encima. Así marca solo la masa del objeto. Si no tarás, tenés que restar la masa del recipiente: acá son 12 g.'],
    ['¿Por qué cambia la lectura si repito la medición?', 'repetir distinto varia error diferente iguales', '', 'Porque toda medida tiene incertidumbre. El último dígito varía un poco entre una medición y otra. Por eso se repite varias veces y se informa un promedio.']],
  'volumen-irregular': [
    ['¿Cómo calculo el volumen del objeto?', 'cuenta restar formula sacar', 'Mirá la probeta antes y después de sumergirlo. ¿Qué cambió?', 'Restá: volumen final menos volumen inicial. Esa diferencia es el volumen de agua que el objeto desplazó, y es igual al suyo.'],
    ['¿Por qué sube el agua?', 'nivel aumenta desplaza', '', 'Porque el objeto y el agua no pueden ocupar el mismo lugar. El agua que estaba ahí se corre hacia arriba.'],
    ['¿Dónde leo la probeta?', 'menisco curva ojos altura mirar leer', '', 'En la parte de abajo de la curva del agua, el menisco, y con los ojos a esa misma altura. Si mirás desde arriba o desde abajo, leés un valor equivocado.'],
    ['¿Cambia el resultado si pongo más agua al principio?', 'agua inicial mas cantidad', 'Probá medir el mismo objeto con dos cantidades de agua distintas.', 'No. Cambian las dos lecturas, pero la diferencia es la misma. Solo hace falta que el agua cubra todo el objeto.']],
  'densidad': [
    ['¿Por qué algunos materiales flotan?', 'flota hunde agua', 'Compará la densidad de la muestra con la del agua: 1 g/cm³.', 'Flota lo que es menos denso que el agua. El pino y el hielo tienen menos de 1 g/cm³ y flotan. Los metales tienen más y se hunden.'],
    ['¿La densidad cambia si uso un trozo más grande?', 'tamaño grande chico volumen cantidad intensiva', 'Registrá el mismo material con dos volúmenes y dividí masa entre volumen en cada caso.', 'No. Si el volumen se duplica, la masa también. El cociente queda igual: por eso la densidad sirve para identificar materiales.'],
    ['¿Cómo calculo la densidad?', 'cuenta formula dividir', '', 'Dividí la masa entre el volumen: ρ = m ÷ V. Con gramos y centímetros cúbicos, el resultado queda en g/cm³.'],
    ['¿Qué significa la pendiente de la gráfica?', 'inclinacion recta grafico', '', 'Es cuántos gramos aumenta la masa por cada centímetro cúbico más, o sea, la densidad. Una recta más empinada corresponde a un material más denso.']],
  'conservacion-masa': [
    ['¿Por qué baja la masa en el sistema abierto?', 'pierde menos abierto disminuye', 'Pensá qué se forma en la reacción y adónde puede ir.', 'Porque se forma dióxido de carbono, que es un gas y se escapa. La masa no desapareció: está en el aire, fuera de la balanza.'],
    ['¿Qué son las burbujas?', 'gas espuma efervescencia', '', 'Son dióxido de carbono (CO₂). Se forma cuando el bicarbonato reacciona con el ácido acético del vinagre.'],
    ['¿Por qué deja de reaccionar?', 'termina para detiene limitante sobra', 'Uno de los dos reactivos se acabó. ¿Cuál pusiste en menor proporción?', 'Porque se agotó uno de los reactivos, el limitante. Aunque sobre del otro, sin los dos no hay reacción.']],
  'cambio-estado': [
    ['¿Por qué la temperatura se queda quieta?', 'meseta constante no sube plana', 'La placa sigue entregando energía. ¿En qué se está usando mientras la sustancia cambia de estado?', 'Porque durante el cambio de estado la energía separa las partículas en vez de agitarlas más. Mientras queden los dos estados, la temperatura no cambia.'],
    ['¿Si uso más masa cambia la temperatura de ebullición?', 'masa hierve mas cantidad punto', 'Registrá la meseta con dos masas distintas.', 'No. Con más masa tarda más en llegar y la meseta dura más, pero la temperatura es la misma. Es una propiedad de la sustancia.'],
    ['¿Subir la potencia hace que hierva a más temperatura?', 'potencia fuego placa rapido', 'Compará la altura y el largo de la meseta con dos potencias.', 'No. Llega antes y se evapora más rápido, pero la meseta está a la misma temperatura. Por eso no sirve subir la hornalla cuando el agua ya hierve.']],
  'difusion': [
    ['¿Por qué se esparce solo el colorante?', 'mancha expande revolver mueve', '', 'Porque las partículas del agua se mueven todo el tiempo y chocan con las del colorante. Lo van llevando en todas direcciones, sin que nadie revuelva.'],
    ['¿Por qué va más rápido con agua caliente?', 'temperatura calor rapido', 'La temperatura se relaciona con el movimiento de las partículas.', 'Con más temperatura las partículas se mueven más rápido y el agua es menos viscosa. El colorante llega más lejos en el mismo tiempo.'],
    ['¿Hay difusión en agua fría?', 'fria frio cero', '', 'Sí, pero más lenta. Las partículas del agua líquida nunca se quedan quietas.']],
  'dilatacion': [
    ['¿Qué material se dilata más?', 'cual mayor metal', 'Dejá fijos el largo y la temperatura, cambiá solo el material y compará el alargamiento.', 'De los que hay acá, el aluminio es el que más se alarga y el invar, el que menos. El invar es una aleación pensada justamente para no cambiar de tamaño.'],
    ['¿Las partículas se agrandan?', 'crecen inflan particula tamaño', '', 'No. Las partículas siguen del mismo tamaño. Vibran con más amplitud y quedan un poco más separadas.'],
    ['¿Para qué sirve saber esto?', 'puente vias juntas aplicacion vida', '', 'Para dejar espacio donde un material se va a alargar. Los puentes, las vías y los pisos tienen juntas de dilatación por eso.']],
  'conductividad-electrica': [
    ['¿Por qué la sal seca no conduce y disuelta sí?', 'salada disuelta iones agua', 'La sal tiene iones en los dos casos. ¿En cuál pueden moverse?', 'En la sal sólida los iones están fijos en la red. Al disolverse quedan libres para moverse, y ese movimiento de cargas es la corriente.'],
    ['¿Por qué el agua con azúcar no conduce?', 'azucarada azucar', '', 'Porque el azúcar se disuelve en forma de moléculas enteras, sin carga. No hay cargas que puedan desplazarse.'],
    ['¿El agua destilada conduce?', 'pura destilada peligro', '', 'Casi nada: tiene poquísimos iones. El agua de la canilla sí conduce, porque lleva sales disueltas. Por eso es peligroso mezclar agua y electricidad.'],
    ['¿El grafito es un metal?', 'lapiz mina', '', 'No. Es carbono, pero parte de sus electrones se mueve entre las capas. Por eso conduce sin ser metal.']],
  'filtracion': [
    ['¿Por qué la sal pasa por el filtro?', 'disuelta atraviesa', 'Compará el tamaño de la partícula con el del poro.', 'Porque está disuelta: sus iones son miles de veces más chicos que el poro. Un filtro de papel no separa una disolución.'],
    ['¿Qué filtro elijo?', 'papel poro cual conviene', 'El poro tiene que ser más chico que las partículas. ¿Y qué pasa con el tiempo?', 'El que tenga poros un poco más chicos que el sólido. Si es mucho más fino también retiene, pero tarda bastante más.'],
    ['¿Cómo recupero la sal?', 'separar disuelta evaporar', '', 'Filtrando no se puede. Hay que evaporar el agua, o destilar si también querés recuperarla.']],
  'destilacion': [
    ['¿Por qué la sal no sale con el vapor?', 'queda balon destilado pura', '', 'Porque a esa temperatura hierve el agua, no la sal. La sal necesita más de 1.400 °C para hervir, así que queda en el balón.'],
    ['¿Para qué sirve el refrigerante?', 'tubo frio condensa agua', '', 'Enfría el vapor para que vuelva a ser líquido. Sin él, el vapor se perdería en el aire y no juntarías destilado.'],
    ['¿Por qué hierve a un poco más de 100 °C?', 'temperatura sube cien ebullicion', 'Mirá qué pasa con la concentración de sal a medida que se va el agua.', 'Porque la sal disuelta eleva la temperatura de ebullición. Cuanta más agua se va, más concentrada queda la disolución y más sube.']],
  'cromatografia': [
    ['¿Por qué se separan los colores?', 'manchas tinta componentes', '', 'Cada colorante reparte su preferencia entre el papel y el solvente. El que se pega más al papel queda atrás; el que prefiere el solvente viaja más lejos.'],
    ['¿Cómo calculo el Rf?', 'factor retencion cuenta formula', '', 'Dividí la distancia que recorrió la mancha entre la que recorrió el solvente, las dos medidas desde el punto de partida. Siempre da entre 0 y 1.'],
    ['¿La tinta negra es un solo color?', 'negra mezcla pura', 'Corré la muestra negra y contá las manchas.', 'No: es una mezcla. Al avanzar el solvente aparecen varias manchas de distinto color.'],
    ['¿Por qué cambia si uso alcohol?', 'solvente agua alcohol', '', 'Porque la afinidad de cada colorante depende del solvente. Por eso el Rf solo sirve para comparar si se usó el mismo solvente y el mismo papel.']],
  'solubilidad': [
    ['¿Por qué queda sólido en el fondo?', 'sobra saturada exceso no se disuelve', 'Compará lo que agregaste con lo que se puede disolver a esa temperatura.', 'Porque pusiste más de lo que 100 g de agua pueden disolver a esa temperatura. La disolución está saturada y el resto queda sin disolver.'],
    ['¿Qué pasa si caliento?', 'temperatura calor subir', 'Dejá la masa fija, subí la temperatura y mirá el sólido.', 'En estas sales se disuelve más. En el nitrato de potasio el cambio es enorme; en la sal de mesa, casi no se nota.'],
    ['¿Cómo hago cristales?', 'cristalizar enfriar formar', '', 'Disolvé mucho soluto en agua caliente y después enfriá. Lo que ya no cabe en la disolución aparece como cristales.']],
  'modelo-particulas': [
    ['¿Qué hay entre las partículas?', 'vacio aire espacio entre', '', 'Nada: espacio vacío. No hay aire, porque el aire también está hecho de partículas.'],
    ['¿Las partículas de un gas son más grandes?', 'tamaño crecen gas cambian', '', 'No. Son las mismas en el sólido, el líquido y el gas. Cambian la distancia, el orden y el movimiento.'],
    ['¿Qué es el cero absoluto?', 'kelvin -273 temperatura minima', '', 'Es la temperatura más baja posible: −273,15 °C, o 0 K. Ahí el movimiento de las partículas es el mínimo que puede existir.']],
  'concentracion': [
    ['¿Qué pasa si agrego agua?', 'diluir mas volumen', 'Subí el volumen sin tocar la masa.', 'La concentración baja, porque el mismo soluto se reparte en más volumen. La cantidad de soluto no cambia.'],
    ['¿Cómo calculo la concentración?', 'formula cuenta gramos litro mol', '', 'En g/L: dividí los gramos de soluto entre los litros de disolución. En mol/L: primero pasá los gramos a moles con la masa molar.'],
    ['¿Se pone el volumen de agua o el de la disolución?', 'final total matraz', '', 'El de la disolución terminada. Por eso se disuelve en poca agua y después se completa hasta la marca.'],
    ['¿Más color es más concentrado?', 'intenso color oscuro', '', 'Con el mismo soluto y el mismo recipiente, sí. Pero no sirve para comparar dos sustancias distintas.']],
  'indicadores-ph': [
    ['¿Cómo sé si es ácido o básico?', 'acida basica alcalina neutra', 'Mirá el color del indicador o el valor de pH y comparalo con 7.', 'Con pH menor que 7 es ácida, con 7 es neutra y con más de 7 es básica. El color del indicador te da una pista, pero el peachímetro da el número.'],
    ['¿Por qué diluir no la vuelve básica?', 'agua diluir siete', 'Diluí cada vez más y mirá hacia qué número se acerca.', 'Porque agregar agua acerca el pH a 7, pero no lo cruza. Una muestra ácida diluida sigue siendo ácida o casi neutra.'],
    ['¿Qué indicador es mejor?', 'fenolftaleina tornasol repollo universal elegir', '', 'Depende de lo que busques. La fenolftaleína cambia en un solo tramo, entre 8 y 10. El universal y el repollo muestran varios colores y sirven para estimar el pH.']],
  'titulacion': [
    ['¿Cuándo tengo que parar?', 'cerrar final rosa llave gota termina agregar', 'Cerca del final, agregá de a una gota y mirá el color después de agitar.', 'Cuando aparece un rosa muy pálido que no se va al agitar. Si queda fucsia, te pasaste.'],
    ['¿Cómo calculo la concentración desconocida?', 'cuenta formula resultado', 'En la equivalencia, los moles de NaOH son iguales a los moles de ácido.', 'Concentración del ácido = (concentración del NaOH × volumen de NaOH) ÷ volumen de ácido. Usá los dos volúmenes en la misma unidad.'],
    ['¿Por qué cambia de golpe el color?', 'salto rapido repente degradado', '', 'Porque cerca de la equivalencia casi no queda ácido y una sola gota de base cambia muchísimo el pH. El indicador pasa de incoloro a rosado en ese salto.'],
    ['¿Qué hago si me pasé?', 'paso fucsia mucho error', '', 'En un laboratorio esa medida se descarta y se repite. Acá bajá el volumen de NaOH y volvé a acercarte de a poco.']],
  'cambios-fisicos-quimicos': [
    ['¿Cómo distingo un cambio químico de uno físico?', 'diferencia clasificar saber', 'Preguntate si al final hay una sustancia que antes no estaba.', 'Si se forma una sustancia nueva, es químico. Si solo cambió la forma, el estado o la mezcla, es físico. Buscá más de una evidencia antes de decidir.'],
    ['¿Disolver sal es un cambio químico?', 'sal disolver agua', 'Pensá si podrías recuperar la misma sal.', 'En este nivel se clasifica como físico: si evaporás el agua, recuperás la misma sal.'],
    ['¿Hacer burbujas siempre es un cambio químico?', 'burbujas gas hervir', '', 'No. Al hervir agua hay burbujas, pero son vapor de agua: la misma sustancia. En el bicarbonato con vinagre sí son de una sustancia nueva.']],
  'balancear-ecuaciones': [
    ['¿Por dónde empiezo a balancear?', 'como empezar ajustar igualar', 'Contá los átomos de cada elemento en los dos lados. ¿Cuál no coincide?', 'Empezá por un elemento que aparezca en un solo compuesto de cada lado. Dejá para el final los que están solos, como O₂ o H₂.'],
    ['¿Puedo cambiar los numeritos chicos?', 'subindice subindices abajo', '', 'No. El subíndice dice qué sustancia es: H₂O es agua y H₂O₂, agua oxigenada. Solo se cambian los coeficientes, los números de adelante.'],
    ['¿Sirve multiplicar todo por dos?', 'doble minimos coeficientes simplificar', '', 'Sigue balanceada, pero por costumbre se escriben los enteros más chicos posibles.']],
  'formacion-oxidos': [
    ['¿Por qué aumenta la masa?', 'pesa mas sube crisol', 'Algo del aire se está sumando al metal.', 'Porque el metal se combina con oxígeno del aire. La masa que gana es la de ese oxígeno.'],
    ['¿Cuánto oxígeno se incorpora?', 'proporcion relacion cuenta', 'Dividí la masa de oxígeno entre la de metal, con dos masas distintas del mismo metal.', 'Siempre la misma proporción para cada óxido. Si duplicás el metal, se incorpora el doble de oxígeno: es la ley de Proust.'],
    ['¿El óxido es lo mismo que el metal?', 'herrumbre sustancia nueva', '', 'No. Es otra sustancia, con otro color y otras propiedades. Por eso es un cambio químico.']],
  'descomposicion-agua-oxigenada': [
    ['¿El catalizador se gasta?', 'consume levadura enzima', '', 'No. Acelera la reacción y al final sigue estando. Por eso alcanza con muy poco.'],
    ['¿Más catalizador da más oxígeno?', 'cantidad total final', 'Compará el oxígeno del final y el tiempo que tarda, con dos cantidades.', 'No: se llega a la misma cantidad final, pero más rápido. El total depende del agua oxigenada que pusiste.'],
    ['¿Qué gas sale?', 'burbujas oxigeno', '', 'Oxígeno. El agua oxigenada se transforma en agua y oxígeno: 2 H₂O₂ → 2 H₂O + O₂.']],
  'construir-atomo': [
    ['¿Cómo hago un ion?', 'carga positivo negativo cation anion', 'La carga depende de la diferencia entre protones y electrones.', 'Cambiá solo los electrones. Con menos electrones que protones queda positivo; con más, negativo.'],
    ['¿Qué cambia el elemento?', 'cambiar otro elemento protones', 'Mové de a una las tres partículas y mirá cuándo cambia el nombre.', 'Solo los protones. Si cambiás neutrones tenés otro isótopo del mismo elemento; si cambiás electrones, un ion.'],
    ['¿Los electrones giran en órbitas?', 'orbita giran capas modelo', '', 'El dibujo en capas es un modelo simplificado. En realidad no siguen un camino definido: hay zonas donde es más probable encontrarlos.']],
  'desintegracion-radiactiva': [
    ['¿Qué es el período de semidesintegración?', 'vida media mitad semivida t1/2', '', 'Es el tiempo en que se desintegra la mitad de los núcleos que hay. En el período siguiente se desintegra la mitad de los que quedaron, no el resto.'],
    ['¿Por qué los datos no coinciden justo con la curva?', 'diferencia prediccion azar muestra', 'Cambiá el número de muestra y compará.', 'Porque cada núcleo se desintegra al azar. La curva es lo esperable en promedio. Con más núcleos, los datos se acercan más.'],
    ['¿Se puede saber cuál núcleo sigue?', 'predecir siguiente cual', '', 'No. Es un proceso al azar: solo se puede predecir cuántos, en conjuntos grandes.']],
  'rutherford': [
    ['¿Por qué casi todas las partículas pasan derecho?', 'atraviesan siguen vacio', '', 'Porque el átomo es casi todo espacio vacío. Solo se desvían las que pasan muy cerca del núcleo.'],
    ['¿Cómo logro que rebote?', 'rebota vuelve atras angulo', 'Mirá qué hace el parámetro de impacto: es cuánto se aparta la partícula de la línea que va al núcleo.', 'Bajá el parámetro de impacto hacia cero, para que vaya casi de frente. También ayuda una partícula con menos energía o una lámina de mayor Z.'],
    ['¿Por qué se desvía?', 'repele carga positiva', '', 'Porque la partícula alfa y el núcleo son positivos, y se repelen.']],
  'enlace-quimico': [
    ['¿Cómo sé qué enlace se forma?', 'tipo ionico covalente metalico', 'Mirá si cada átomo es metal o no metal, y después la diferencia de electronegatividad.', 'Metal con no metal, por lo general iónico. No metal con no metal, covalente. Metal con metal, metálico.'],
    ['¿Cuándo es polar?', 'covalente polar apolar', 'Probá dos átomos iguales y después dos distintos, ambos no metales.', 'Cuando los dos átomos comparten electrones, pero uno los atrae más. Si los átomos son iguales, la diferencia es cero y el enlace es apolar.'],
    ['¿El sodio regala su electrón?', 'transfiere pierde sodio cloro', '', 'Es una forma de decirlo. Al final quedan un ion positivo y uno negativo, y lo que los une es la atracción entre cargas opuestas, no el “regalo”.']],
  'gases': [
    ['¿Por qué sube la presión al achicar el volumen?', 'comprimir boyle embolo', 'Pensá cada cuánto chocan las partículas con las paredes si tienen menos lugar.', 'Hay menos espacio, así que chocan más seguido con las paredes. Con la mitad de volumen, la presión se duplica.'],
    ['¿Por qué se usa la temperatura en kelvin?', 'absoluta celsius 273', '', 'Porque la presión es proporcional a la temperatura absoluta. De 20 °C a 40 °C la presión no se duplica: en kelvin pasa de 293 a 313.'],
    ['¿Para qué se grafica 1/V?', 'inversa recta grafico', '', 'Porque la presión contra el volumen da una curva, y contra 1/V da una recta. En una recta es más fácil ver que son inversamente proporcionales.']],
  'equilibrio-quimico': [
    ['¿En el equilibrio la reacción se detiene?', 'para quieta dinamico', '', 'No. Las dos reacciones siguen a la misma velocidad, y por eso las cantidades no cambian. Se llama equilibrio dinámico.'],
    ['¿Por qué se oscurece al calentar?', 'color marron pardo temperatura', 'El NO₂ es pardo y el N₂O₄, incoloro. ¿Cuál aumentó?', 'Porque calentar favorece la reacción endotérmica, que forma NO₂. Hay más gas pardo y el color se intensifica.'],
    ['¿Qué pasa si agrando el volumen?', 'volumen presion expandir', 'Contá las moléculas de gas de cada lado: N₂O₄ ⇌ 2 NO₂.', 'La presión baja y el sistema se desplaza hacia el lado con más moléculas de gas: se forma más NO₂. La constante no cambia, porque la temperatura es la misma.']],
  'reflexion-luz': [
    ['¿Desde dónde mido el ángulo?', 'normal medir transportador', '', 'Desde la normal, la línea perpendicular al espejo en el punto donde llega el rayo. No se mide desde la superficie.'],
    ['¿Qué relación hay entre los dos ángulos?', 'iguales incidencia reflejado ley', 'Registrá tres ángulos distintos y compará las dos columnas.', 'Son iguales: el ángulo de reflexión mide lo mismo que el de incidencia.'],
    ['¿Por qué no me veo en una hoja?', 'papel difusa espejo rugosa', '', 'Porque la superficie del papel es irregular a escala muy chica. Cada rayo sale para un lado distinto y no se forma una imagen.']],
  'refraccion-luz': [
    ['¿Por qué se dobla la luz?', 'cambia direccion desvia tuerce', '', 'Porque cambia de rapidez al pasar de un medio a otro. Si llega inclinada, ese cambio la desvía. Si llega perpendicular, sigue derecho.'],
    ['¿Cómo consigo la reflexión total?', 'total interna limite no sale fibra', 'Tiene que salir de un medio de mayor índice hacia uno de menor. Después, subí el ángulo.', 'Poné, por ejemplo, vidrio arriba y aire abajo, y pasá el ángulo límite. La luz ya no sale: se refleja toda.'],
    ['¿Hacia dónde se desvía?', 'acerca aleja normal', 'Compará el ángulo de refracción con el de incidencia, de aire a agua y de agua a aire.', 'Si entra a un medio donde va más lento, se acerca a la normal. Si entra a uno donde va más rápido, se aleja.']],
  'sombras-penumbras': [
    ['¿Cómo hago desaparecer la penumbra?', 'sacar borrosa nitida', 'Cambiá el tamaño de la fuente.', 'Con una fuente muy chica, casi un punto. La penumbra aparece cuando la fuente es grande y una parte de su luz llega a esa zona.'],
    ['¿Cómo agrando la sombra?', 'grande tamaño acercar', 'Probá mover el objeto respecto de la fuente.', 'Acercando el objeto a la fuente o alejando la pantalla.'],
    ['¿Qué tiene que ver con un eclipse?', 'eclipse sol luna', '', 'Es lo mismo a gran escala. En un eclipse de Sol, la Luna es el objeto. Donde cae la umbra se ve total; donde cae la penumbra, parcial.']],
  'mezcla-luces': [
    ['¿Cómo hago amarillo?', 'amarilla', 'Hacen falta dos luces, y el azul no es una de ellas.', 'Con rojo y verde al máximo, y azul en cero.'],
    ['¿Cómo hago blanco?', 'blanca', 'Pensá en cuánta luz de cada tipo hace falta.', 'Con las tres luces al máximo. Si las bajás todas por igual, obtenés grises.'],
    ['¿Por qué con pinturas da distinto?', 'pintura tempera marron sustractiva', '', 'Porque sumar luces agrega luz, y mezclar pigmentos la quita: cada uno absorbe una parte. Por eso las luces tienden al blanco y las pinturas, a un tono oscuro.']],
  'color-objetos': [
    ['¿Por qué el tomate se ve negro?', 'negro oscuro luz verde azul', 'Fijate si la luz que usás tiene algo de rojo.', 'Porque la luz que le llega no tiene rojo. El tomate la absorbe casi toda y no refleja nada hacia tus ojos.'],
    ['¿El color está en el objeto o en la luz?', 'propio depende', '', 'Depende de los dos, y también del ojo. El objeto decide qué parte refleja, pero solo puede reflejar la luz que recibe.'],
    ['¿Por qué la ropa negra calienta más?', 'negra absorbe calor', '', 'Porque absorbe casi toda la luz que recibe, y esa energía la calienta. La blanca refleja la mayor parte.']],
  'sonido-tono': [
    ['¿Cómo hago un sonido más agudo?', 'agudo grave tono', 'Uno de los controles cambia el tono y el otro, la intensidad.', 'Subiendo la frecuencia. La amplitud no cambia el tono: solo lo hace más fuerte o más suave.'],
    ['¿Qué pasa con la longitud de onda si sube la frecuencia?', 'longitud lambda relacion', 'Registrá dos frecuencias, una el doble de la otra.', 'Se acorta en la misma proporción: al doble de frecuencia, la mitad de longitud de onda. La velocidad no cambia.'],
    ['¿Por qué no hay sonido en el espacio?', 'vacio espacio luna', '', 'Porque el sonido necesita un medio que vibre: aire, agua o un sólido. En el vacío no hay partículas que lo transmitan.']],
  'eco': [
    ['¿Por qué se divide entre dos?', 'mitad doble ida vuelta', '', 'Porque el sonido va hasta la pared y vuelve. El tiempo que medís corresponde al doble de la distancia.'],
    ['¿A qué distancia empiezo a oír el eco?', 'minima distingue lejos salon', 'Alejá la pared de a poco y mirá la lectura «¿Se distingue el eco?».', 'En el aire, apenas pasados los 17 metros. Más cerca, el eco llega antes de 0,1 s y se mezcla con el sonido original.'],
    ['¿Por qué en el agua vuelve antes?', 'agua rapido sonar', '', 'Porque el sonido viaja más de cuatro veces más rápido en el agua: cerca de 1.500 m/s contra 340 m/s en el aire. El sonar de los barcos usa eso.']],
  'nivel-sonoro': [
    ['¿Cuánto baja si me alejo?', 'distancia alejar doble', 'Registrá a 1, 2 y 4 metros.', 'Unos 6 dB cada vez que duplicás la distancia. De 1 a 2 metros baja lo mismo que de 10 a 20.'],
    ['¿A partir de cuántos decibeles hace daño?', 'peligroso daño oido auriculares seguro', '', 'Depende del nivel y del tiempo. Con 85 dB se suele tomar un máximo de 8 horas por día, y cada pocos decibeles más ese tiempo se reduce a la mitad. El daño no se recupera.'],
    ['¿60 dB más 60 dB son 120?', 'sumar dos fuentes', '', 'No: son unos 63 dB. La escala es logarítmica, y duplicar la intensidad suma solo 3 dB.']],
  'masa-peso': [
    ['¿Por qué en la Luna peso menos?', 'luna peso menos', '', 'Porque la Luna atrae con menos fuerza: su campo gravitatorio es unas seis veces menor. Tu masa es la misma.'],
    ['¿Cuál es la diferencia entre masa y peso?', 'distinto kilogramo newton', 'Cambiá de lugar sin tocar la masa. ¿Qué lectura cambia?', 'La masa se mide en kilogramos y no cambia con el lugar. El peso es una fuerza, se mide en newtons y depende del astro.'],
    ['¿Cómo calculo el peso?', 'formula cuenta', '', 'Multiplicá la masa por el campo gravitatorio: P = m · g. En la Tierra, 1 kg pesa 9,8 N.']],
};
export default P;
