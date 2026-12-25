import type { Propia } from './tipos';
const P: Record<string, Propia[]> = {
  'fases-luna': [
    ['¿Las fases son por la sombra de la Tierra?', 'sombra tierra eclipse', '', 'No. La sombra de la Tierra solo interviene en los eclipses de Luna. Las fases dependen de qué parte de la mitad iluminada vemos desde acá.'],
    ['¿Por qué en los libros se ve al revés?', 'reves invertida norte sur hemisferio', 'Cambiá «Observar desde».', 'Porque muchos libros se hacen en el hemisferio norte. Desde el sur la vemos girada: en cuarto creciente, iluminada a la izquierda.'],
    ['¿Por qué cambia la forma de la Luna?', 'cambia luna fases llena nueva', 'Pensá dónde están el Sol, la Tierra y la Luna, y qué parte iluminada queda de frente a vos.', 'La Luna no cambia de forma. El Sol siempre ilumina una mitad y, como la Luna gira alrededor de la Tierra, vamos viendo distintas partes de esa mitad. En luna llena la vemos entera; en luna nueva, nada.'],
    ['¿Cuánto tarda en repetirse?', 'dura ciclo dias mes', '', 'Unos 29,5 días de una luna nueva a la siguiente.']],
  'duracion-dia': [
    ['¿Hace calor en verano porque estamos más cerca del Sol?', 'cerca distancia verano calor', '', 'No. La causa es la inclinación del eje: en verano el Sol pasa más alto y el día dura más. Si fuera por la distancia, sería verano en todo el planeta a la vez.'],
    ['¿Dónde casi no cambia la duración del día?', 'ecuador quito cambia', 'Compará enero y julio en cada ciudad.', 'En Quito, que está casi sobre el ecuador. Cuanto más lejos del ecuador, más cambia entre verano e invierno.'],
    ['¿Cuándo dura lo mismo el día que la noche?', 'equinoccio igual doce', 'Buscá una fecha en la que todas las ciudades den casi lo mismo.', 'En los equinoccios, alrededor del 20 de marzo y del 22 de setiembre.']],
  'leyes-kepler': [
    ['¿Cuándo va más rápido el planeta?', 'rapido cerca perihelio', 'Elegí una excentricidad alta y mirá la rapidez cerca y lejos del Sol.', 'Cuando está más cerca del Sol. Así la línea que los une barre áreas iguales en tiempos iguales.'],
    ['¿Cómo calculo el período?', 'formula t2 a3 cuenta', '', 'Con la distancia en unidades astronómicas y el tiempo en años: T² = a³. Elevá el semieje al cubo y sacá la raíz cuadrada.'],
    ['¿Las órbitas son muy alargadas?', 'elipse circulo excentricidad', 'Compará la excentricidad de los planetas con el valor máximo que permite el control.', 'Las de los planetas, no: casi parecen círculos. Muchos dibujos las exageran.']],
  'efecto-invernadero': [
    ['¿El efecto invernadero es malo?', 'malo bueno natural', 'Poné en cero la absorción infrarroja y mirá la temperatura media.', 'No en sí mismo: sin él, la Tierra tendría un promedio cercano a −18 °C. El problema es que lo estamos intensificando.'],
    ['¿Es lo mismo que el agujero de ozono?', 'ozono capa agujero', '', 'No. La capa de ozono filtra radiación ultravioleta. El efecto invernadero tiene que ver con la infrarroja que emite la Tierra.'],
    ['¿Qué es el albedo?', 'albedo refleja hielo', 'Subilo y mirá qué hace la temperatura.', 'Es la fracción de luz solar que se refleja. El hielo refleja mucho; el mar, poco. Con menos hielo se absorbe más energía.']],
  'panel-solar': [
    ['¿Hacia dónde se orienta en Uruguay?', 'norte orientar sur', '', 'Hacia el norte, porque desde acá el Sol del mediodía se ve de ese lado. En el hemisferio norte es al revés.'],
    ['¿Qué inclinación conviene?', 'inclinacion mejor angulo', 'Elegí un día de invierno y uno de verano, y buscá la potencia máxima en cada uno.', 'Más inclinado en invierno, cuando el Sol está bajo, y más acostado en verano. Si queda fijo, se busca un valor intermedio cercano a la latitud.'],
    ['¿Funciona de noche o nublado?', 'noche nublado nubes', '', 'De noche, no. Nublado, sí, pero rinde mucho menos. Por eso se combina con otras fuentes o con baterías.']],
  'energia-eolica': [
    ['¿Qué pasa al doble de viento?', 'doble viento cubo', 'Registrá 5 y 10 m/s, con las mismas palas.', 'La potencia disponible se multiplica por ocho, porque depende del cubo de la velocidad. Si se llega a la potencia nominal, ya no sigue subiendo.'],
    ['¿Por qué se detiene con mucho viento?', 'detiene frena tormenta mucho', 'Subí el viento al máximo y mirá «Estado».', 'Por seguridad: con viento muy fuerte se frena para no dañarse.'],
    ['¿Y si alargo las palas?', 'palas largo radio', 'Probá con un radio y después con el doble.', 'Barren más superficie y captan más energía. Al doble de radio, cuatro veces más superficie.']],
  'calibre-volumen': [
    ['¿Cómo se lee el nonio?', 'leer nonio linea coincide decimas', 'Primero buscá los milímetros enteros con el cero del nonio. Después, la línea que coincide.', 'El cero del nonio te da los milímetros enteros. La línea del nonio que coincide con una de la regla te da las décimas. Podés activar «Marcar la línea que coincide».'],
    ['¿Cómo calculo el volumen?', 'formula taco cilindro esfera', '', 'Taco: largo × ancho × alto. Pila: π × radio² × altura. Bolita: 4/3 × π × radio³. El radio es la mitad del diámetro.'],
    ['¿Por qué no uso la regla?', 'regla precision instrumento', 'Medí lo mismo con los dos instrumentos y compará la incertidumbre.', 'Se puede, pero la regla aprecia milímetros y el calibre, décimas. Al multiplicar medidas, esa diferencia se nota mucho.']],
  'imagen-espejo': [
    ['¿Si me alejo me veo más entero?', 'alejar lejos entero distancia', 'Cambiá solo la distancia y mirá qué parte del cuerpo se ve.', 'No. En un espejo plano se ve la misma parte, estés cerca o lejos.'],
    ['¿Qué tamaño de espejo necesito para verme entero?', 'tamaño mitad cuerpo', 'Pensá por dónde rebota la luz que va de tus pies a tus ojos.', 'La mitad de tu altura, bien ubicado: el borde de abajo tiene que quedar a la mitad de la altura de tus ojos.'],
    ['¿Dónde está la imagen?', 'atras detras virtual', '', 'Parece estar detrás del espejo, a la misma distancia que vos. Es virtual: ahí no hay luz, es tu ojo el que prolonga los rayos.']],
  'periscopio': [
    ['¿Qué ángulo tengo que poner?', 'angulo espejos 45', 'Los dos espejos tienen que quedar paralelos, y la luz tiene que bajar derecho.', '45° en los dos. Así quedan paralelos y la luz baja derecho por el tubo.'],
    ['¿Por qué se ve torcido?', 'torcido inclinado sale', 'Compará los dos ángulos.', 'Porque los espejos no están paralelos. Cada grado de diferencia desvía el rayo dos grados.'],
    ['¿La imagen sale al revés?', 'invertida reves derecha', '', 'No. El primer espejo la invierte y el segundo la vuelve a acomodar, así que se ve derecha.']],
  'poleas': [
    ['¿Con qué montaje hago menos fuerza?', 'menos fuerza montaje cual', 'Contá cuántos tramos de cuerda sostienen la carga en cada uno.', 'Con el que tiene más tramos sosteniendo la carga: el aparejo. La polea fija no reduce la fuerza.'],
    ['¿Para qué sirve la polea fija entonces?', 'fija sirve direccion', '', 'Para cambiar la dirección: tirar hacia abajo es más cómodo, porque podés usar tu propio peso.'],
    ['¿Las poleas ahorran trabajo?', 'trabajo ahorra energia', 'Compará «Trabajo que hacés» con «Trabajo sobre la carga».', 'No. Con menos fuerza tenés que tirar más cuerda. Con rozamiento, incluso hacés un poco más de trabajo.']],
  'decantacion': [
    ['¿Por qué el aceite queda arriba?', 'arriba flota aceite denso abajo agua', '', 'Porque es menos denso: 0,92 g/mL contra 1,00 g/mL del agua. Pesa menos que el mismo volumen de agua y queda flotando.'],
    ['¿Cuándo cierro la llave?', 'cerrar llave parar momento cortar canilla', 'Mirá la línea que separa los dos líquidos. ¿Qué tiene que pasar cuando llega a la salida?', 'Justo cuando esa línea llega a la llave. Si empezaste con 80 mL de agua y ya se separaron las fases, eso pasa cerca de los 80 mL. Un poco antes es más seguro si querés el agua pura.'],
    ['¿Cuánto tengo que esperar?', 'esperar reposo tiempo minutos', 'Mirá la lectura «Fases» mientras corre el tiempo.', 'Hasta que diga «dos, separadas». Si abrís antes, sale agua con gotitas de aceite.'],
    ['¿Por qué no se separa el vinagre?', 'vinagre miscible una sola fase', '', 'Porque se mezcla del todo con el agua: forma una sola fase. La decantación solo sirve para líquidos que no se mezclan.'],
    ['¿Qué hago con el aceite que sobró?', 'tirar pileta sobra desechar', '', 'No lo tires por la pileta, porque contamina el agua y tapa los caños. Juntalo en una botella y llevalo a un punto de recolección si hay uno en tu zona.'],
    ['¿Qué hace el detergente?', 'detergente emulsion jabon', 'Elegí esa mezcla y comparala con la de aceite solo después del mismo tiempo.', 'Rodea las gotitas de aceite y no las deja juntarse. Se forma una emulsión, que tarda muchísimo en separarse.']],
  'tamizacion': [
    ['¿Qué malla elijo?', 'malla cual agujero', 'El agujero tiene que ser más chico que un componente y más grande que el otro.', 'Una con un tamaño intermedio entre los granos que querés separar. Si es muy fina, no pasa nada; si es muy abierta, pasa todo.'],
    ['¿Por qué quedan granos que deberían pasar?', 'quedan agitar tiempo', 'Dejá correr más tiempo.', 'Porque tienen que caer justo en un agujero. Hay que agitar un buen rato, sobre todo si son apenas más chicos que la malla.'],
    ['¿Cómo separo tres componentes?', 'tres dos tamices', '', 'Con dos tamices: primero uno de malla grande y después otro más fino con lo que pasó.']],
  'movimiento-circular': [
    ['¿Para dónde sale si corto la cuerda?', 'cortar cuerda sale tangente', 'Activá «Cortar la cuerda» y mirá la dirección en el momento del corte.', 'En línea recta, por la tangente: la dirección que llevaba en ese instante. No sale hacia afuera.'],
    ['¿Por qué hay aceleración si la rapidez no cambia?', 'aceleracion constante rapidez', '', 'Porque cambia la dirección de la velocidad. Cambiar de dirección también es acelerar.'],
    ['¿Qué pasa si giro al doble de rápido?', 'doble vueltas tension', 'Duplicá las vueltas por segundo y compará la tensión.', 'La tensión se hace cuatro veces mayor, porque depende del cuadrado de la rapidez.']],
  'imantacion': [
    ['¿Por qué no levanta el aluminio?', 'aluminio cobre no atrae', '', 'Porque no es ferromagnético. Un imán común atrae hierro, níquel, cobalto y la mayoría de los aceros, no todos los metales.'],
    ['¿Cómo junto más hierro?', 'mas hierro recuperar todo', 'Tenés dos controles que ayudan: la altura y el tipo de imán.', 'Pasando el imán bien cerca, recorriendo toda la bandeja y usando el de neodimio.'],
    ['¿Para qué se usa de verdad?', 'reciclaje aplicacion chatarra', '', 'Para separar hierro y acero en el reciclaje, y para sacar restos metálicos de granos y alimentos.']],
  'tamiz-o-filtro': [
    ['¿Cuál uso para arena en agua?', 'arena agua cual', 'La arena no se disuelve y querés separarla de un líquido.', 'El filtro. El tamiz sirve para separar dos sólidos secos de distinto tamaño.'],
    ['¿Alguno separa el agua con sal?', 'sal disolucion ninguno', '', 'Ninguno. La sal está disuelta y pasa por cualquier poro. Hay que evaporar o destilar.'],
    ['¿Cuál es la diferencia entre los dos?', 'diferencia tamiz filtro', '', 'El tamiz separa sólidos de distinto tamaño y sus agujeros se ven. El filtro separa un sólido sin disolver de un líquido, con poros de milésimas de milímetro.']],
  'camara-oscura': [
    ['¿Por qué sale al revés?', 'invertida reves abajo', '', 'Porque la luz viaja en línea recta y los rayos se cruzan en el agujero. La de arriba llega abajo y la de abajo, arriba.'],
    ['¿Cómo la hago más nítida?', 'nitida borrosa enfocar', 'Cambiá el diámetro del agujero y mirá «Mancha de cada punto».', 'Con un agujero más chico. Se ve más nítida, pero más oscura, porque entra menos luz.'],
    ['¿Cómo agrando la imagen?', 'agrandar grande tamaño', 'Son dos distancias: la de la vela y el largo de la caja.', 'Con una caja más larga o acercando la vela.']],
  'prisma': [
    ['¿Qué color se desvía más?', 'mas violeta rojo desvia', 'Compará las lecturas del rojo y del violeta.', 'El violeta. El rojo es el que menos se desvía.'],
    ['¿El prisma le pone color a la luz?', 'agrega colores pinta', 'Probá con luz de un solo color.', 'No. Los colores ya estaban en la luz blanca y el prisma los separa. Con luz verde sale solo verde.'],
    ['¿Cómo separo más los colores?', 'separar mas dispersion', 'Cambiá el material del prisma.', 'Con el de vidrio se separan más que con el de agua. El ángulo de incidencia también influye.']],
  'laberinto-luz': [
    ['¿Cómo llego al blanco?', 'blanco pasar nivel ayuda resolver', 'Empezá por el primer espejo: que el rayo llegue al siguiente. Después ajustá el que sigue.', 'Resolvé un espejo por vez, en orden. Cada uno tiene que quedar a mitad de camino entre la dirección en que llega la luz y la que querés que tome. Al final, ajustá de a un grado.'],
    ['¿Por qué se mueve tanto el rayo?', 'mucho doble grado sensible', '', 'Porque al girar el espejo 1°, el rayo gira 2°. Y cuanto más lejos está el blanco, más se nota.'],
    ['¿Para qué sirve esto?', 'sirve aplicacion laser', '', 'Para llevar la luz adonde no llega en línea recta. Lo usan los periscopios, los telescopios y muchos equipos con láser.']],
  'pecera': [
    ['¿Por qué se quedan sin oxígeno?', 'oxigeno mueren falta baja', 'Mirá cuántos peces hay, la temperatura y la comida que sobra.', 'Porque se gasta más oxígeno del que entra. Influyen muchos peces, agua caliente, mucha comida sobrante y pocas horas de luz para las plantas.'],
    ['¿Por qué baja de noche?', 'noche oscuro plantas luz', '', 'Porque sin luz no hay fotosíntesis. Las plantas dejan de producir oxígeno, pero siguen respirando, igual que los peces.'],
    ['¿Cuántos peces pongo?', 'cantidad peces entran maximo', 'Agregá de a uno y mirá la lectura «Estado» durante varios días.', 'Los que la pecera pueda sostener sin que falte oxígeno de noche, que es el peor momento. No hay un número único: depende de la temperatura, las plantas y el aireador.'],
    ['¿Cuánta comida pongo?', 'comida pizcas alimentar', 'Subila de a poco y mirá el oxígeno en los días siguientes.', 'La que los peces lleguen a comer. Lo que sobra se descompone, y eso gasta oxígeno.'],
    ['¿Qué hace el aireador?', 'aireador burbujas bomba', '', 'Mueve el agua y ayuda a que entre oxígeno del aire. Más que las burbujas, importa que se renueve la superficie.']],
  'fotosintesis': [
    ['¿Qué son las burbujas?', 'burbujas gas oxigeno', '', 'Oxígeno, que la planta libera en la fotosíntesis. Contarlas permite comparar qué tan rápido la hace.'],
    ['¿Por qué con luz verde hay menos?', 'verde color menos', '', 'Porque la hoja aprovecha menos la luz verde y refleja una parte. Por eso la vemos verde.'],
    ['¿Por qué deja de aumentar si acerco la lámpara?', 'acercar limite factor no aumenta', 'Con mucha luz, probá cambiar el bicarbonato o la temperatura.', 'Porque la luz ya no es lo que falta. Pasa a limitar otro factor: el dióxido de carbono o la temperatura.']],
  'microscopio-optico': [
    ['¿Por qué se ve borroso?', 'borroso enfocar nitidez veo ve', 'Mové el tornillo de enfoque de a poco y mirá la lectura de nitidez.', 'Porque no está enfocado. Empezá con el objetivo de 4×, enfocá y recién después pasá al siguiente, con un ajuste chico.'],
    ['¿Cómo calculo el tamaño de una célula?', 'tamaño medir celula', 'Tenés el ancho del campo y cuántas células entran a lo ancho.', 'Dividí el ancho del campo visual entre la cantidad de células que entran a lo ancho.'],
    ['¿Por qué se ve menos con más aumento?', 'campo menos aumento', '', 'Porque el campo visual se achica: ves una zona más chica, con más detalle. También entra menos luz.']],
  'pluviometro': [
    ['¿Qué es un milímetro de lluvia?', 'milimetro mm litro', '', 'Es un litro de agua por cada metro cuadrado. Si no se escurriera ni se evaporara, formaría una capa de 1 mm.'],
    ['¿Un recipiente más ancho mide más lluvia?', 'ancho recipiente mas', 'Con el recipiente recto, cambiá el ancho y mirá la altura.', 'No, si tiene los lados rectos. Junta más agua, pero la reparte en más superficie, y la altura queda igual.'],
    ['¿Cómo corrijo si uso un embudo?', 'embudo boca corregir dividir', 'La boca junta agua de más superficie que la del tubo.', 'Dividí la altura del agua entre (ancho de la boca ÷ ancho del tubo) al cuadrado.'],
    ['¿Cuánta agua cae en el techo?', 'techo juntar litros', '', 'Milímetros de lluvia × metros cuadrados de techo = litros. Con 20 mm en 50 m² caen 1.000 litros.']],
  'geometria-molecular': [
    ['¿Por qué el agua es angular?', 'agua angular doblada pares libres', 'Activá «Mostrar los pares libres».', 'Porque el oxígeno tiene dos pares libres que empujan a los enlaces. Los cuatro pares se ubican como en un tetraedro, pero solo dos llevan átomos.'],
    ['¿Por qué el CO₂ es apolar?', 'co2 apolar polar', 'Mirá para dónde apunta cada enlace.', 'Porque es lineal: sus dos enlaces polares apuntan en sentidos opuestos y se anulan.'],
    ['¿Cómo giro la molécula?', 'girar rotar ver', '', 'Con los controles «Girar» e «Inclinar». Mirarla desde varios lados ayuda a entender la forma.']],
  'quimica-carbono': [
    ['¿Cómo se arma el nombre?', 'nombre nomenclatura llama', 'Una parte dice cuántos carbonos hay y la otra, qué familia es.', 'Prefijo según los carbonos (met-, et-, prop-, but-, pent-, hex-) y terminación según la familia: -ano, -eno, -ino, -ol u -oico.'],
    ['¿Por qué el alcohol hierve a más temperatura?', 'alcohol hierve puentes', 'Compará un alcano y un alcohol con los mismos carbonos.', 'Porque sus grupos -OH forman puentes de hidrógeno entre moléculas y cuesta más separarlas.'],
    ['¿Por qué no hay un alqueno de un carbono?', 'uno alqueno doble', '', 'Porque el doble enlace es entre dos carbonos. Hacen falta por lo menos dos.']],
  'biomoleculas': [
    ['¿Por qué se libera agua?', 'agua libera condensacion', '', 'Al unirse dos piezas, una aporta un H y la otra un OH. Juntos forman una molécula de agua.'],
    ['¿Cuántas aguas se liberan?', 'cuantas cantidad cuenta', 'Probá con 2, 3 y 4 unidades y buscá la regla.', 'En una cadena, una menos que la cantidad de unidades. En la grasa, una por cada ácido graso.'],
    ['¿Qué pasa cuando digerimos?', 'digestion hidrolisis comer', '', 'Lo contrario: hidrólisis. Se gasta una molécula de agua por cada enlace que se rompe y quedan las piezas sueltas.']],
  'ley-hess': [
    ['¿Cómo compruebo la ley de Hess?', 'comprobar sumar demostrar', 'Medí las tres reacciones y buscá cuáles dos, sumadas, dan la otra.', 'Sumá el ΔH de disolver el sólido y el de neutralizar. Tiene que dar parecido al de hacer todo en un paso.'],
    ['¿Por qué ΔH es negativa?', 'negativa signo exotermica', '', 'Porque la reacción libera energía. El agua se calienta, pero el sistema que reacciona pierde esa energía.'],
    ['¿Por qué me da menos que el valor teórico?', 'menos teorico error perdida', 'Compará el vaso de poliestireno con el de vidrio.', 'Porque parte del calor se va al recipiente y al aire. Con el de poliestireno la pérdida es menor.']],
  'conveccion-liquidos': [
    ['¿Por qué sube el líquido caliente?', 'sube caliente denso', '', 'Porque al calentarse se dilata y queda menos denso. El más frío baja, ocupa su lugar y se forma la corriente.'],
    ['¿Por qué no se mueve si caliento desde arriba?', 'arriba quieto', '', 'Porque lo menos denso ya está arriba: no hay nada que lo haga bajar. El calor pasa solo por conducción, mucho más lento.'],
    ['¿Cómo hago que arranque?', 'arrancar rayleigh empezar', 'Buscá que el número de Rayleigh pase de 1708.', 'Calentando desde abajo, con más profundidad, más diferencia de temperatura o un líquido menos viscoso. La profundidad es la que más influye.']],
  'fuerza-lorentz': [
    ['¿Cómo hago que siga derecho?', 'recto selector velocidades equilibrar', 'La fuerza eléctrica y la magnética tienen que ser iguales y opuestas.', 'Buscá que v = E ÷ B, con los signos de modo que las fuerzas se opongan. Otra opción es usar un neutrón: no tiene carga.'],
    ['¿Por qué el campo magnético no la acelera?', 'rapidez no cambia acelera', '', 'Porque la fuerza magnética es siempre perpendicular a la velocidad. Cambia la dirección, pero no la rapidez.'],
    ['¿Por qué el positrón gira al revés?', 'positron contrario sentido', '', 'Porque tiene la misma masa que el electrón, pero carga opuesta. La fuerza apunta para el otro lado.']],
  'diagrama-hr': [
    ['¿Las estrellas azules son las más calientes?', 'azul roja color caliente', '', 'Sí. Es al revés que en las canillas: las rojas son las más frías y las azuladas, las más calientes.'],
    ['¿Cómo va a terminar el Sol?', 'sol final termina enana', 'Poné una masa de 1 y avanzá por las etapas.', 'Primero como gigante roja y después como enana blanca. No tiene masa suficiente para explotar como supernova.'],
    ['¿Por qué las más grandes viven menos?', 'viven menos masa vida', 'Compará la vida con masa 1 y con masa 10.', 'Tienen más combustible, pero lo gastan muchísimo más rápido.']],
  'terrario': [
    ['¿Cada cuánto le doy un grillo?', 'comida cada cuanto dias alimentar come hambre muere', 'Buscá un ritmo en el que la masa de la araña no baje ni sobren grillos.', 'Más o menos uno por semana a temperatura moderada. Con más calor gasta más y necesita comer más seguido.'],
    ['¿Por qué come tan poco?', 'poco ectotermica energia', '', 'Porque no usa energía propia para mantener su temperatura. Es ectotérmica. Un mamífero del mismo tamaño necesitaría varios grillos por día.'],
    ['¿La araña es un insecto?', 'insecto patas', '', 'No, es un arácnido: tiene ocho patas y el cuerpo en dos partes. Los insectos tienen seis patas y tres partes.'],
    ['¿Por qué no quiere el grillo?', 'no quiere rechaza sobra', '', 'Porque ya comió lo suficiente. Una araña llena deja de cazar. En un terrario real hay que retirar los grillos vivos que sobran.']],
  'osmosis-papa': [
    ['¿Por qué se ablanda la papa?', 'blanda ablanda sal', 'Mirá si la masa subió o bajó.', 'Porque en agua muy salada sale agua de sus células. Quedan menos llenas y el bastón pierde firmeza.'],
    ['¿Cómo hago para que no cambie de masa?', 'igual no cambia isotonica', 'Probá valores de sal intermedios: con poca gana masa y con mucha la pierde.', 'Buscando la concentración en que entra tanta agua como sale. Está donde el cambio de masa pasa de positivo a negativo.'],
    ['¿Entra la sal en la papa?', 'entra sal membrana', '', 'Muy poca. La membrana deja pasar el agua con facilidad y la sal, mucho menos. Lo que se mueve sobre todo es agua.']],
  'pulso-ejercicio': [
    ['¿Cómo mido el pulso?', 'medir contar tomar muñeca', '', 'Apoyá dos dedos en la muñeca, debajo del pulgar, y contá los latidos durante 15 segundos. Multiplicá por 4.'],
    ['¿Por qué no baja enseguida?', 'baja recuperacion tarda', '', 'Porque el cuerpo todavía repone energía y elimina calor y dióxido de carbono. Ese tiempo se llama recuperación.'],
    ['¿Qué cambia si está entrenada?', 'entrenada entrenado deporte', 'Compará el reposo y la recuperación con la opción activada y sin activar.', 'En reposo late menos veces y se recupera antes, porque su corazón mueve más sangre en cada latido.'],
    ['¿Sirve para saber si estoy bien de salud?', 'salud medico normal enfermo', '', 'No. Es un modelo para aprender, no una evaluación médica. Si te sentís mal al hacer ejercicio, pará y avisale a un adulto.']],
};
export default P;
