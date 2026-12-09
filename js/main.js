// main.js: comportamiento común a todas las páginas (fecha, menú, cabecera y tema).
// Va dentro de ready para asegurar que el HTML ya existe antes de buscar los IDs.

$(document).ready(function () {
  // 1. Fecha actual en la cabecera (#fecha-actual)
  const hoy = new Date();
  const formatoFecha = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };
  $('#fecha-actual').text(hoy.toLocaleDateString('es-ES', formatoFecha));

  // 2. Menú responsive: abre/cierra el menú y avisa a los lectores de pantalla
  $('#boton-menu').on('click', function () {
    const menu = $('#menu-principal');
    menu.toggleClass('menu-abierto');

    if (menu.hasClass('menu-abierto')) {
      $(this).attr('aria-expanded', 'true');
      $(this).attr('aria-label', 'Cerrar menú');
    } else {
      $(this).attr('aria-expanded', 'false');
      $(this).attr('aria-label', 'Abrir menú');
    }
  });

  // 3. Cabecera compacta al hacer scroll
  // Se usan dos límites distintos (120 y 40) para que no parpadee al estar cerca del borde
  $(window).on('scroll', function () {
    const posicion = $(window).scrollTop();

    if (posicion > 120) {
      $('#site-header').addClass('cabecera-compacta');
    }

    if (posicion < 40) {
      $('#site-header').removeClass('cabecera-compacta');
    }
  });

  // 4. Aplicar el tema
  function aplicarTema(tema) {
    if (tema === 'oscuro') {
      $('html').addClass('modo-oscuro');
      $('#icono-luna').prop('hidden', true);
      $('#icono-sol').prop('hidden', false);
      $('#boton-tema').attr('aria-label', 'Activar modo claro');
    } else {
      $('html').removeClass('modo-oscuro');
      $('#icono-luna').prop('hidden', false);
      $('#icono-sol').prop('hidden', true);
      $('#boton-tema').attr('aria-label', 'Activar modo oscuro');
    }
  }

  // 5. Recuperar el tema guardado
  const temaGuardado = localStorage.getItem('horizonte_tema');
  aplicarTema(temaGuardado);

  // 6. Cambiar de tema
  $('#boton-tema').on('click', function () {
    if ($('html').hasClass('modo-oscuro')) {
      aplicarTema('claro');
      localStorage.setItem('horizonte_tema', 'claro');
    } else {
      aplicarTema('oscuro');
      localStorage.setItem('horizonte_tema', 'oscuro');
    }
  });
});
