// mercados.js: banner de indicadores financieros (datos de data/mercados.json).

// Ancho en píxeles de "una vuelta" completa del banner (0 = no hace falta bucle)
let anchoUnaVuelta = 0;

// Cuando la página está lista se cargan los datos y se activa el desplazamiento
$(document).ready(function () {
  cargarMercados();
  iniciarBannerMercados();
});

// Lee el JSON y crea un indicador por cada mercado
function cargarMercados() {
  $.getJSON('data/mercados.json', function (datos) {
    // La fecha del JSON viene como 2025-12-05 y se muestra como 05/12/2025
    const partesFecha = datos.fecha.split('-');
    const fechaEspanola = partesFecha.reverse().join('/');
    $('#fecha-mercados').text('Datos históricos · ' + fechaEspanola);

    for (let i = 0; i < datos.indicadores.length; i++) {
      crearIndicador(datos.indicadores[i], false);
    }

    // Bucle continuo: si los indicadores no caben en pantalla, se repiten una vez
    // al final para que, al llegar al último, aparezca de nuevo el primero sin salto
    const listaDOM = $('#mercados-lista')[0];

    if (listaDOM.scrollWidth > listaDOM.clientWidth) {
      const cantidadOriginales = datos.indicadores.length;

      for (let i = 0; i < cantidadOriginales; i++) {
        crearIndicador(datos.indicadores[i], true);
      }

      // Una vuelta = distancia desde el primer indicador hasta su copia
      const primero = listaDOM.children[0];
      const primeraCopia = listaDOM.children[cantidadOriginales];
      anchoUnaVuelta = primeraCopia.offsetLeft - primero.offsetLeft;
    }
  }).fail(function () {
    $('#fecha-mercados').text('No se han podido cargar los indicadores.');
  });
}

// Crea un indicador (nombre, minigráfico, valor y variación) y lo añade a la lista
// esCopia = true para los indicadores repetidos del bucle (se ocultan a lectores y teclado)
function crearIndicador(mercado, esCopia) {
  const indicador = $('<div>').addClass('indicador');

  const nombre = $('<a>')
    .addClass('indicador-nombre')
    .attr('href', mercado.fuente)
    .text(mercado.nombre);

  // El valor se formatea con el número de decimales que indica el JSON
  const valorFormateado = mercado.valor.toLocaleString('es-ES', {
    minimumFractionDigits: mercado.decimales,
    maximumFractionDigits: mercado.decimales
  });
  const valor = $('<span>').addClass('indicador-valor').text(valorFormateado);

  // Verde si sube, rojo si baja
  const variacion = $('<span>');
  if (mercado.variacion >= 0) {
    variacion.addClass('variacion-positiva');
    variacion.text('+' + mercado.variacion + ' %');
  } else {
    variacion.addClass('variacion-negativa');
    variacion.text(mercado.variacion + ' %');
  }

  const grafico = $('<canvas>')
    .attr('width', 50)
    .attr('height', 24)
    .attr('aria-hidden', 'true');

  if (esCopia) {
    indicador.attr('aria-hidden', 'true');
    nombre.attr('tabindex', '-1');
  }

  indicador.append(nombre, grafico, valor, variacion);
  $('#mercados-lista').append(indicador);

  // El dibujo se hace al final, cuando el canvas ya está en la página
  dibujarGrafico(grafico[0], mercado.historico, mercado.variacion);
}

// Dibuja la línea del minigráfico con los valores históricos
function dibujarGrafico(canvas, valores, variacion) {
  const dibujo = canvas.getContext('2d');

  // Se busca el valor mínimo y máximo para escalar la línea a la altura del canvas
  let minimo = valores[0];
  let maximo = valores[0];
  for (let i = 1; i < valores.length; i++) {
    if (valores[i] < minimo) {
      minimo = valores[i];
    }
    if (valores[i] > maximo) {
      maximo = valores[i];
    }
  }

  // Si todos los valores son iguales se evita dividir entre cero
  let diferencia = maximo - minimo;
  if (diferencia === 0) {
    diferencia = 1;
  }

  if (variacion >= 0) {
    dibujo.strokeStyle = '#278653';
  } else {
    dibujo.strokeStyle = '#d94c4c';
  }

  dibujo.lineWidth = 1.5;
  dibujo.beginPath();

  for (let i = 0; i < valores.length; i++) {
    const x = 2 + i * (46 / (valores.length - 1));
    const y = 22 - ((valores[i] - minimo) / diferencia) * 20;

    if (i === 0) {
      dibujo.moveTo(x, y);
    } else {
      dibujo.lineTo(x, y);
    }
  }

  dibujo.stroke();
}

// Desplazamiento automático del banner de mercados.
function iniciarBannerMercados() {
  const lista = $('#mercados-lista');

  // Respetamos la preferencia de reducir las animaciones.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Cada 35 milisegundos desplazamos el banner un píxel.
  setInterval(function () {
    // Detenemos el movimiento mientras el usuario consulta un indicador.
    if (lista.is(':hover') || lista.is(':focus-within')) {
      return;
    }

    // Si todos los indicadores caben en pantalla, no desplazamos nada.
    if (anchoUnaVuelta === 0) {
      return;
    }

    let posicion = lista.scrollLeft() + 1;

    // Al completar una vuelta, volvemos al principio.
    if (posicion >= anchoUnaVuelta) {
      posicion = posicion - anchoUnaVuelta;
    }

    lista.scrollLeft(posicion);
  }, 35);
}
