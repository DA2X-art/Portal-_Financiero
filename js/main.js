// main.js: comportamiento común de todas las páginas.

// ready espera a que el HTML esté cargado antes
// de acceder a sus elementos mediante jQuery.
$(document).ready(function () {
  // 1. Fecha actual

  // Date obtiene la fecha actual del dispositivo.
  const hoy = new Date();

  // Configuramos cómo queremos mostrar la fecha.
  const formatoFecha = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };

  // Convertimos la fecha al formato español y la
  // insertamos en el elemento con id fecha-actual.
  $('#fecha-actual').text(hoy.toLocaleDateString('es-ES', formatoFecha));

  // 2. Menú responsive

  // on('click') detecta cuando el usuario pulsa el botón.
  // toggleClass añade la clase si no existe
  // y la elimina si ya existe.
  // CSS utiliza esta clase para mostrar u ocultar el menú.
  $('#boton-menu').on('click', function () {
    $('#menu-principal').toggleClass('menu-abierto');
  });

  // 3. Cabecera compacta

  // Detectamos cuando el usuario se desplaza por la página.
  $(window).on('scroll', function () {
    // scrollTop obtiene los píxeles desplazados
    // desde la parte superior de la página.
    const posicion = $(window).scrollTop();

    // Reducimos el tamaño de la cabecera.
    if (posicion > 120) {
      $('#site-header').addClass('cabecera-compacta');
    }

    // Recuperamos el tamaño original.
    // Utilizamos un límite diferente para evitar parpadeos.
    if (posicion < 40) {
      $('#site-header').removeClass('cabecera-compacta');
    }
  });

  // 4. Aplicar el tema

  // Recibe como parámetro el tema que queremos aplicar.
  // CSS cambia los colores cuando HTML tiene
  // la clase modo-oscuro.
  function aplicarTema(tema) {
    if (tema === 'oscuro') {
      $('html').addClass('modo-oscuro');

      // Ocultamos la luna y mostramos el sol.
      // prop modifica la propiedad hidden del elemento.
      $('#icono-luna').prop('hidden', true);
      $('#icono-sol').prop('hidden', false);
    } else {
      $('html').removeClass('modo-oscuro');

      // Mostramos la luna y ocultamos el sol.
      $('#icono-luna').prop('hidden', false);
      $('#icono-sol').prop('hidden', true);
    }
  }

  // 5. Recuperar el tema guardado

  // localStorage permite guardar información en el navegador
  // aunque el usuario cierre la página.
  // getItem recupera el valor mediante su clave.
  const temaGuardado = localStorage.getItem('horizonte_tema');

  aplicarTema(temaGuardado);

  // 6. Cambiar de tema

  // Cuando el usuario pulsa el botón, comprobamos
  // qué tema está utilizando actualmente.
  $('#boton-tema').on('click', function () {
    // hasClass comprueba si el elemento contiene una clase.
    if ($('html').hasClass('modo-oscuro')) {
      aplicarTema('claro');

      // setItem guarda la preferencia en el navegador.
      localStorage.setItem('horizonte_tema', 'claro');
    } else {
      aplicarTema('oscuro');

      localStorage.setItem('horizonte_tema', 'oscuro');
    }
  });
});
