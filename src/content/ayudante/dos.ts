import type { Propia } from './tipos';
const P: Record<string, Propia[]> = {
  'equilibrio-termico': [
    ['¿Por qué el agua cambia menos que el metal?', 'agua poco especifico', 'Compará cuánta energía necesita 1 g de cada uno para subir 1 °C.', 'Porque el calor específico del agua es mucho mayor. La misma energía la hace cambiar mucho menos de temperatura que al metal.'],
    ['¿Cuándo se detiene la transferencia?', 'termina para equilibrio igual', '', 'Cuando los dos quedan a la misma temperatura. Las partículas siguen moviéndose, pero ya no hay transferencia neta de energía.'],
    ['¿La temperatura final es el promedio?', 'promedio final cuenta', 'Probá con masas iguales de agua y metal.', 'Casi nunca. Solo lo sería con masas iguales del mismo material. Acá queda más cerca de la temperatura inicial del agua, que cuesta más cambiar.']],
  'conduccion-termica': [
    ['¿Por qué el metal se siente más frío que la madera?', 'toco frio madera mano', 'Los dos están a la misma temperatura del ambiente.', 'Porque el metal conduce mejor y se lleva la energía de tu mano más rápido. La madera la transfiere despacio.'],
    ['¿Cómo aíslo mejor?', 'aislar casa pared perder', 'Tenés dos caminos: cambiar el material o cambiar el espesor.', 'Con un material de baja conductividad y más espesor. Al doble de espesor pasa la mitad de la energía.'],
    ['¿Entra el frío o sale el calor?', 'frio entra sentido', '', 'La energía siempre va de lo más caliente a lo más frío. En invierno sale energía de la casa: el frío no “entra”.']],
  'recipientes-termicos': [
    ['¿Por qué el termo mantiene mejor el agua?', 'termo vacio doble', '', 'Porque tiene doble pared con vacío, que frena la conducción y la convección, y una superficie espejada, que reduce la radiación.'],
    ['¿Sirve de algo la tapa?', 'tapar evaporacion', 'Probá el mismo recipiente con tapa y sin tapa.', 'Mucho. Sin tapa se escapa vapor, y la evaporación se lleva bastante energía.'],
    ['¿El termo sirve para agua fría?', 'fria hielo verano', '', 'Sí. Frena la transferencia en los dos sentidos: no deja salir energía del agua caliente ni entrar energía al agua fría.']],
  'rebote-pelota': [
    ['¿Por qué cada rebote es más bajo?', 'menos sube pierde altura', 'Pensá en qué se transforma parte de la energía al chocar.', 'Porque en cada choque una parte de la energía mecánica pasa a energía térmica y a sonido. No desaparece, pero ya no sirve para subir.'],
    ['¿Qué pelota rebota más?', 'cual mejor mas alto', 'Soltalas todas desde la misma altura y compará.', 'La que devuelve la mayor fracción de la altura. Entre estas, la de goma. La de trapo casi no rebota.'],
    ['¿Si la suelto desde más alto rebota más?', 'altura doble', 'Dividí la altura del rebote entre la inicial en los dos casos.', 'Sube más, pero la fracción que recupera es casi la misma.']],
  'rampa-accesible': [
    ['¿Una rampa más larga ahorra trabajo?', 'larga trabajo ahorra', 'Anotá la fuerza y el trabajo con dos largos y la misma altura, sin rozamiento.', 'No. Pide menos fuerza, pero durante más distancia. Sin rozamiento el trabajo es el mismo.'],
    ['¿Cómo calculo la pendiente?', 'porcentaje inclinacion cuenta', '', 'Dividí el desnivel entre la longitud y multiplicá por 100. Fijate en «El modelo y sus límites» qué longitud toma esta simulación.'],
    ['¿Cómo la hago accesible?', 'accesible norma silla ruedas', 'Con el mismo desnivel, ¿qué podés cambiar?', 'Alargándola, para que la pendiente baje. Mirá la lectura «Valoración» mientras lo hacés.']],
  'sistema-referencia': [
    ['¿Quién tiene razón, el de la vereda o el del ómnibus?', 'razon verdad correcto', '', 'Los dos. Miden desde sistemas de referencia distintos. Lo importante es decir siempre respecto de qué se mide.'],
    ['¿Cómo queda quieta para la vereda?', 'quieta cero parada', 'Tiene que caminar en sentido contrario al ómnibus. ¿A qué velocidad?', 'Con una velocidad igual y opuesta a la del ómnibus. Por ejemplo, ómnibus a 3 m/s y persona a −3 m/s: la suma da cero.'],
    ['¿Cómo se suman las velocidades?', 'sumar formula signo', '', 'Velocidad vista desde la vereda = velocidad del ómnibus + velocidad de la persona en el ómnibus, cada una con su signo.']],
  'movimiento-rectilineo': [
    ['¿Qué significa una aceleración negativa?', 'negativa frena signo menos', 'Probala con velocidad inicial positiva y después con velocidad negativa.', 'Que la velocidad disminuye en el sentido positivo. Si el móvil va hacia adelante, frena; si ya va hacia atrás, retrocede cada vez más rápido.'],
    ['¿Cómo reconozco un MRU en la gráfica?', 'recta curva mru grafico', '', 'La posición en función del tiempo da una recta. Si hay aceleración da una curva, y eso es MRUA.'],
    ['¿Puede tener velocidad cero y aceleración?', 'cero quieto invierte', 'Poné velocidad inicial positiva y aceleración negativa, y mirá el momento en que da la vuelta.', 'Sí. En el instante en que cambia de sentido su velocidad es cero, pero la aceleración sigue siendo la misma.']],
  'caida-libre': [
    ['¿Cae más rápido lo más pesado?', 'pesado liviano masa', 'Probá los mismos dos objetos con aire y sin aire.', 'En el vacío, no: caen juntos. Con aire, el rozamiento frena más a lo liviano y extendido, como el papel o la pluma.'],
    ['¿Qué es la velocidad límite?', 'limite constante paracaidas', '', 'Es la velocidad a la que el rozamiento del aire iguala al peso. Desde ahí el cuerpo sigue cayendo, pero ya no se acelera.'],
    ['¿Y si hago un bollo con el papel?', 'bollo arrugar forma', '', 'Cae más rápido que la hoja abierta, con la misma masa. Eso muestra que importa la forma, no solo el peso.']],
  'segunda-ley-newton': [
    ['¿Qué pasa si la fuerza es cero?', 'cero sin fuerza quieto', '', 'La velocidad no cambia. Si estaba quieto sigue quieto, y si se movía sigue igual, en línea recta. Es la primera ley de Newton.'],
    ['¿Qué pasa si duplico la masa?', 'doble masa aceleracion', 'Dejá la fuerza fija y registrá la aceleración con las dos masas.', 'La aceleración se reduce a la mitad.'],
    ['¿Qué es la fuerza neta?', 'neta resultante suma', '', 'Es la suma de todas las fuerzas, teniendo en cuenta su dirección. Si dos fuerzas iguales tiran para lados opuestos, la neta es cero.']],
  'rozamiento': [
    ['¿Cuándo empieza a moverse?', 'mover arranca minimo maximo', 'Subí la fuerza de a poco y mirá la lectura «Estado».', 'Cuando la fuerza que aplicás supera el máximo del rozamiento estático: el coeficiente estático por la fuerza normal.'],
    ['¿Por qué cuesta más arrancar que mantenerlo?', 'arrancar estatico cinetico seguir', '', 'Porque el rozamiento estático máximo suele ser mayor que el cinético, el que actúa cuando ya se mueve.'],
    ['¿Si está quieto, cuánto vale el rozamiento?', 'quieto igual fuerza', 'Compará la fuerza aplicada con la de rozamiento mientras el bloque no se mueve.', 'Lo mismo que la fuerza que aplicás. Se ajusta solo, hasta que llega a su máximo.']],
  'pista-energia': [
    ['¿Dónde va más rápido?', 'rapido maxima velocidad abajo', 'Buscá el punto donde la energía potencial es menor.', 'En el punto más bajo. Ahí casi toda la energía potencial se transformó en cinética.'],
    ['¿Importa la masa?', 'masa pesado rapidez', 'Sin rozamiento, compará la rapidez abajo con dos masas.', 'Para la rapidez, no: sin rozamiento depende solo de la altura. Las energías sí son mayores con más masa.'],
    ['¿Adónde va la energía con rozamiento?', 'pierde termica desaparece', '', 'Pasa a energía térmica: se calientan las superficies. La energía total sigue siendo la misma.']],
  'pendulo': [
    ['¿Qué cambia el período?', 'depende largo masa', 'Cambiá una sola variable por vez: largo, masa y amplitud.', 'El largo del hilo y la gravedad del lugar. La masa no lo cambia, y la amplitud, casi nada si el ángulo es chico.'],
    ['¿Por qué se miden 10 oscilaciones?', 'diez dividir reaccion mido medir periodo', '', 'Porque el error de tu reacción al cronometrar se reparte entre las 10. Al dividir queda diez veces más chico.'],
    ['¿Cómo hago que tarde el doble?', 'doble cuadruple largo', 'Mirá la columna del período al cuadrado contra el largo.', 'Con un hilo cuatro veces más largo. El período crece con la raíz cuadrada del largo.']],
  'distancia-frenado': [
    ['¿Qué pasa al doble de velocidad?', 'doble rapido cuatro', 'Registrá 40 y 80 km/h y compará las dos distancias por separado.', 'La distancia de reacción se duplica, pero la de frenado se hace cuatro veces mayor.'],
    ['¿Por qué importa el celular?', 'celular alcohol distraccion reaccion', '', 'Porque alarga el tiempo de reacción. En ese tiempo el vehículo sigue a la misma velocidad: a 60 km/h recorre casi 17 metros por segundo.'],
    ['¿Y si llueve?', 'mojado lluvia piso', '', 'Hay menos rozamiento entre las ruedas y el piso, así que la distancia de frenado crece. La de reacción no cambia.']],
  'palanca-torque': [
    ['¿Cómo la equilibro?', 'equilibrio balancear subibaja', 'Calculá masa por distancia de cada lado.', 'Buscá que masa × distancia dé lo mismo en los dos lados. Por ejemplo, el doble de masa a la mitad de distancia.'],
    ['¿Cómo levanto algo pesado con poca fuerza?', 'pesado poca palanca ventaja', '', 'Poné la carga cerca del apoyo y hacé fuerza lejos. Ganás fuerza, pero tenés que mover tu extremo más distancia.'],
    ['¿Qué es el torque?', 'momento girar', '', 'Es la capacidad de una fuerza de hacer girar algo. Se calcula fuerza por distancia al apoyo. Por eso los picaportes están lejos de las bisagras.']],
  'empuje-arquimedes': [
    ['¿Por qué flota un barco de acero?', 'barco acero hueco', '', 'Porque es hueco. Lo que cuenta es la densidad del conjunto, acero más aire, que es menor que la del agua.'],
    ['¿Cómo mido el empuje?', 'dinamometro diferencia medir', 'Compará la lectura del dinamómetro con el cuerpo afuera y adentro.', 'Restá: peso en el aire menos lectura con el cuerpo sumergido. Esa diferencia es el empuje.'],
    ['¿Por qué se flota mejor en el mar?', 'mar salada', 'Cambiá solo el líquido y mirá el empuje.', 'Porque el agua salada es más densa. Con el mismo volumen sumergido, el empuje es mayor.'],
    ['¿El empuje aumenta si el cuerpo es más pesado?', 'pesado masa depende', 'Compará dos cuerpos del mismo volumen, totalmente sumergidos.', 'No. Depende del volumen sumergido y de la densidad del líquido, no de la masa del cuerpo.']],
  'proyectiles': [
    ['¿Con qué ángulo llega más lejos?', 'alcance maximo angulo lejos', 'Con altura inicial cero, probá 30°, 45° y 60°.', 'Con 45°, si sale y llega a la misma altura. Si sale desde más arriba, conviene un ángulo algo menor.'],
    ['¿Qué velocidad tiene en el punto más alto?', 'arriba cero maxima', '', 'La vertical es cero, pero la horizontal sigue igual. Por eso no se queda quieto, salvo que lo hayas lanzado recto hacia arriba.'],
    ['¿La velocidad horizontal cambia?', 'horizontal constante', '', 'No en este modelo, porque no hay ninguna fuerza horizontal: se desprecia el aire.']],
  'colisiones': [
    ['¿Qué se conserva en un choque?', 'conserva momento energia', 'Compará «antes» y «después» para p y para la energía, con distintos coeficientes.', 'La cantidad de movimiento total, siempre que no haya fuerza externa neta. La energía cinética solo se conserva si el choque es elástico.'],
    ['¿Cómo hago que queden pegados?', 'pegados juntos inelastico', '', 'Poné el coeficiente de restitución en 0. Los dos salen con la misma velocidad.'],
    ['¿Qué pasa si las masas son iguales?', 'iguales intercambian', 'Poné masas iguales, choque elástico (e = 1) y el carrito 2 quieto.', 'En un choque elástico intercambian velocidades: el primero se detiene y el segundo sale con la velocidad que traía el primero.']],
  'ley-ohm': [
    ['¿Cómo calculo la resistencia?', 'formula dividir cuenta', '', 'Dividí la tensión entre la corriente: R = V ÷ I. Si la corriente está en miliamperes, pasala antes a amperes (dividí entre 1.000).'],
    ['¿Por qué la lámpara no da una recta?', 'lampara curva no ohmica', 'Registrá V / I de la lámpara con poca tensión y con mucha.', 'Porque su filamento se calienta al pasar más corriente, y eso aumenta la resistencia. No es un componente óhmico.'],
    ['¿Qué pasa con la corriente si duplico la tensión?', 'doble tension', 'Probalo con una de las resistencias fijas.', 'En una resistencia óhmica también se duplica. En la lámpara aumenta menos del doble.']],
  'serie-paralelo': [
    ['¿Por qué se apagan las dos en serie?', 'apagan quema serie', '', 'Porque hay un solo camino para la corriente. Si una lámpara se corta, el circuito queda abierto.'],
    ['¿Cómo están conectadas las lámparas de mi casa?', 'casa hogar instalacion', '', 'En paralelo. Cada una recibe la misma tensión y funciona sola: podés apagar una sin apagar las demás.'],
    ['¿En cuál circula más corriente por la fuente?', 'mas corriente fuente equivalente', 'Dejá las mismas resistencias y cambiá solo la conexión.', 'En paralelo. La resistencia equivalente es menor que la de cualquiera de las dos lámparas.']],
  'oersted': [
    ['¿Por qué se mueve la brújula?', 'aguja gira desvia', '', 'Porque la corriente crea un campo magnético alrededor del cable. La aguja se orienta según la suma de ese campo y el de la Tierra.'],
    ['¿Qué pasa si invierto la corriente?', 'negativa invertir sentido', 'Probá el mismo valor con signo contrario.', 'La aguja se desvía la misma cantidad, pero hacia el otro lado.'],
    ['¿Por qué nunca llega a 90°?', 'noventa maximo tierra', '', 'Porque el campo de la Tierra sigue actuando. Con mucha corriente se acerca a 90°, pero no llega.']],
  'induccion-electromagnetica': [
    ['¿Por qué no hay corriente con el imán quieto?', 'quieto parado cero', '', 'Porque lo que induce la fem es el cambio del flujo magnético. Un imán quieto, aunque sea muy fuerte, no lo cambia.'],
    ['¿Cómo consigo más tensión?', 'mas fem aumentar', 'Tenés tres controles. Cambialos de a uno.', 'Con más vueltas en la bobina o moviendo el imán más rápido: más vaivenes por segundo o más amplitud.'],
    ['¿Así funciona una represa?', 'generador represa molino dinamo', '', 'Sí, con la misma idea. El agua hace girar un generador, donde el flujo magnético cambia todo el tiempo en las bobinas.']],
  'ondas-cuerda': [
    ['¿Cómo formo una onda estacionaria?', 'estacionaria armonico nodos vientres', 'Cambiá la frecuencia despacio y mirá la lectura «Estado».', 'Con una frecuencia que sea múltiplo entero de la fundamental, v/(2L). Ahí aparecen nodos quietos y vientres.'],
    ['¿La frecuencia cambia la rapidez?', 'rapidez velocidad frecuencia', 'Cambiá solo la frecuencia y mirá la lectura de rapidez.', 'No. La rapidez depende de la tensión y de la masa por metro de la cuerda. Lo que cambia es la longitud de onda.'],
    ['¿Qué tiene que ver con una guitarra?', 'guitarra afinar nota', '', 'Al ajustar la clavija aumenta la tensión, la onda viaja más rápido y la nota sube. Las cuerdas más gruesas tienen más masa por metro y suenan más grave.']],
  'interferencia-luz': [
    ['¿Por qué hay franjas oscuras si llega luz?', 'oscuras anulan negras', '', 'Porque en esos puntos las ondas de las dos rendijas llegan en oposición y se cancelan. La energía aparece en las franjas brillantes.'],
    ['¿Cómo separo más las franjas?', 'separar ancho aumentar', 'Son tres controles, y uno actúa al revés que los otros.', 'Con mayor longitud de onda (más hacia el rojo), con la pantalla más lejos o con las rendijas más juntas.'],
    ['¿Qué demuestra este experimento?', 'young onda demuestra', '', 'Que la luz se comporta como onda: si fueran solo partículas clásicas, veríamos dos franjas y nada más.']],
  'carga-capacitor': [
    ['¿Qué es la constante de tiempo?', 'tau rc constante', '', 'Es τ = R · C. En ese tiempo el capacitor llega al 63 % de su carga final. A las cinco constantes de tiempo se lo considera cargado.'],
    ['¿Cómo hago que cargue más lento?', 'lento tarda', 'Mirá la fórmula: τ = R · C.', 'Aumentando la resistencia o la capacitancia. Subir la tensión no lo hace más lento: solo cambia el valor final.'],
    ['¿Por qué baja la corriente?', 'corriente disminuye cero', '', 'Porque a medida que se carga, la tensión del capacitor se acerca a la de la fuente. Queda menos diferencia para empujar la corriente.']],
  'efecto-fotoelectrico': [
    ['¿Por qué no salen electrones aunque suba la intensidad?', 'intensidad no salen nada', 'Mirá la energía de cada fotón y compará con otra longitud de onda.', 'Porque cada fotón tiene menos energía que la necesaria para arrancar un electrón. Más intensidad son más fotones, pero todos igual de débiles.'],
    ['¿Cómo hago que salgan electrones?', 'arrancar longitud umbral', 'La energía del fotón crece cuando la longitud de onda baja.', 'Bajando la longitud de onda, hacia el ultravioleta, o usando un metal que retenga menos a sus electrones, como el cesio.'],
    ['¿Para qué sirve la tensión de frenado?', 'frenado potencial medir', '', 'Para medir la energía de los electrones más rápidos. Cuando la corriente llega a cero, esa tensión por la carga del electrón es su energía cinética máxima.']],
  'resonancia': [
    ['¿Cómo encuentro la resonancia?', 'encontrar maxima amplitud', 'Compará la frecuencia externa con la frecuencia natural.', 'Acercá la frecuencia externa a la natural. Ahí la amplitud es la mayor.'],
    ['¿Para qué sirve el amortiguamiento?', 'amortiguador puente edificio', 'Quedate en la resonancia y subí el amortiguamiento.', 'Para limitar la amplitud: disipa energía en cada vaivén. Por eso se usa en puentes, edificios y vehículos.'],
    ['¿Qué cambia la frecuencia natural?', 'natural depende masa resorte', '', 'La masa y la rigidez. Con más masa oscila más lento; con un resorte más rígido, más rápido.']],
};
export default P;
