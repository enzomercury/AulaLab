// Claro siempre, salvo que la persona haya elegido el oscuro con el botón del encabezado.
var t; try { t = localStorage.getItem('aulalab-tema'); } catch (e) {} document.documentElement.dataset.tema = t === 'oscuro' ? 'oscuro' : 'claro';
