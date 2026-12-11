
$(document).ready(function () {
  
  const hoy = new Date();
  const formatoFecha = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };

  $('#fecha-actual').text(hoy.toLocaleDateString('es-ES', formatoFecha));
  $('#boton-menu').on('click', function () {
    $('#menu-principal').toggleClass('menu-abierto');
  });

  $(window).on('scroll', function () {

    const posicion = $(window).scrollTop();

    if (posicion > 120) {
      $('#site-header').addClass('cabecera-compacta');
    }

    if (posicion < 40) {
      $('#site-header').removeClass('cabecera-compacta');
    }
  });

  // funcion para aplicar el tema oscuro o claro según la preferencia del usuario.
  function aplicarTema(tema) {

    if (tema === 'oscuro') {
      $('html').addClass('modo-oscuro');
      $('#icono-luna').prop('hidden', true);
      $('#icono-sol').prop('hidden', false);
    } else {
      $('html').removeClass('modo-oscuro');
      $('#icono-luna').prop('hidden', false);
      $('#icono-sol').prop('hidden', true);
    }
  }

  const temaGuardado = localStorage.getItem('horizonte_tema');
  aplicarTema(temaGuardado);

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
