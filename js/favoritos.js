// favoritos.js: guardar noticias en localStorage, botones, contador y página de favoritos.

let favoritos = [];

// Lee los favoritos guardados en el navegador
function cargarFavoritos() {
  const datos = localStorage.getItem('horizonte_favoritos');

  if (datos !== null) {
    favoritos = JSON.parse(datos);
  }

  actualizarContadorFavoritos();
}

// Devuelve en qué posición está la noticia dentro de favoritos (-1 si no está)
function posicionFavorito(id) {
  for (let i = 0; i < favoritos.length; i++) {
    if (favoritos[i].id === id) {
      return i;
    }
  }
  return -1;
}

// Actualiza el número de la cabecera y su etiqueta de accesibilidad
function actualizarContadorFavoritos() {
  const hayFavoritos = favoritos.length > 0;

  $('#contador-favoritos').text(favoritos.length);
  $('#contador-favoritos').prop('hidden', !hayFavoritos);
  $('.acceso-favoritos').attr(
    'aria-label',
    'Noticias guardadas: ' + favoritos.length
  );
}

// Si la noticia ya era favorita se quita; si no, se añade al principio
function cambiarFavorito(id) {
  const posicion = posicionFavorito(id);

  if (posicion === -1) {
    favoritos.unshift({ id: id, fechaGuardado: new Date().toISOString() });
  } else {
    favoritos.splice(posicion, 1);
  }

  guardarFavoritos();
}

// Guarda en localStorage y refresca todo lo que depende de los favoritos
function guardarFavoritos() {
  localStorage.setItem('horizonte_favoritos', JSON.stringify(favoritos));
  actualizarContadorFavoritos();

  // Repinta todos los botones que haya en la página
  $('.boton-favorito').each(function () {
    actualizarBotonFavorito($(this));
  });

  // Si estamos en la página de favoritos, se vuelve a dibujar la lista
  if ($('#pagina-favoritos').length > 0) {
    pintarFavoritos();
  }
}

// Crea el botón de corazón de una noticia (lo usan las tarjetas y el artículo)
function crearBotonFavorito(noticia) {
  const boton = $('<button>')
    .attr('type', 'button')
    .attr('data-id', noticia.id)
    .attr('aria-label', 'Guardar en favoritos: ' + noticia.titulo)
    .addClass('boton-favorito');

  const icono = $('<img>')
    .attr('src', 'assets/icons/favorito.svg')
    .attr('alt', '');

  boton.append(icono);
  actualizarBotonFavorito(boton);

  return boton;
}

// Cambia el aspecto del botón según la noticia esté guardada o no
function actualizarBotonFavorito(boton) {
  const id = Number(boton.attr('data-id'));

  if (posicionFavorito(id) !== -1) {
    boton.addClass('guardado');
    boton.attr('title', 'Quitar de favoritos');
    boton.attr('aria-pressed', 'true');
  } else {
    boton.removeClass('guardado');
    boton.attr('title', 'Guardar noticia');
    boton.attr('aria-pressed', 'false');
  }
}

// Carga los favoritos y escucha los clics en cualquier botón .boton-favorito
// (se delega en document porque los botones se crean dinámicamente)
function inicializarFavoritos() {
  cargarFavoritos();

  $(document).on('click', '.boton-favorito', function () {
    const id = Number($(this).attr('data-id'));
    cambiarFavorito(id);
  });
}

// Página favoritos.html: rellena el filtro y activa sus botones
function mostrarFavoritos() {
  for (let i = 0; i < categorias.length; i++) {
    const opcion = $('<option>')
      .val(categorias[i].id)
      .text(categorias[i].nombre);

    $('#favoritos-filtro').append(opcion);
  }

  pintarFavoritos();

  $('#favoritos-filtro').on('change', function () {
    pintarFavoritos();
  });

  $('#vaciar-favoritos').on('click', function () {
    if (confirm('¿Quieres eliminar todas las noticias guardadas?')) {
      favoritos = [];
      guardarFavoritos();
    }
  });
}

// Dibuja las tarjetas de las noticias guardadas, aplicando el filtro de categoría
function pintarFavoritos() {
  const filtro = $('#favoritos-filtro').val();
  let cantidad = 0;

  $('#noticias-grid').empty();
  $('#mensaje-favoritos').text('');
  $('#explorar-noticias').prop('hidden', true);

  // Para cada favorito se busca su noticia completa en la lista general
  for (let i = 0; i < favoritos.length; i++) {
    const noticia = buscarNoticiaPorId(favoritos[i].id);

    if (noticia !== null) {
      if (filtro === 'todas' || noticia.categoria === filtro) {
        agregarTarjetaAlGrid(noticia, 'col-12');
        cantidad++;
      }
    }
  }

  $('#favoritos-contador').text(cantidad + ' noticias guardadas');
  $('#vaciar-favoritos').prop('disabled', favoritos.length === 0);

  // Mensajes cuando no hay nada que mostrar
  if (favoritos.length === 0) {
    $('#mensaje-favoritos').text('Todavía no tienes noticias guardadas.');
    $('#explorar-noticias').prop('hidden', false);
  } else if (cantidad === 0) {
    $('#mensaje-favoritos').text(
      'No tienes noticias guardadas en esta categoría.'
    );
  }
}
