// variable para almacenar los favoritos
let favoritos = [];

// función para recuperar los favoritos almacenados en el navegador.
function cargarFavoritos() {
  const datos = localStorage.getItem('horizonte_favoritos');

  if (datos !== null) {
    favoritos = JSON.parse(datos);
  }

  actualizarContadorFavoritos();
}

//función para buscar la posición de una noticia en el array de favoritos.
function posicionFavorito(id) {
  for (let i = 0; i < favoritos.length; i++) {
    if (favoritos[i].id === id) {
      return i;
    }
  }

  return -1;
}

// función para actualizar el contador de favoritos de la cabecera.
function actualizarContadorFavoritos() {
  $('#contador-favoritos').text(favoritos.length);
  $('#contador-favoritos').prop('hidden', favoritos.length === 0);
}

// función para añadir o quitar una noticia de los favoritos.
function cambiarFavorito(id) {
  const posicion = posicionFavorito(id);

  if (posicion === -1) {
    favoritos.unshift({ id: id });
  } else {
    favoritos.splice(posicion, 1);
  }

  guardarFavoritos();
}

// función para guardar los cambios y actualizar la página.
function guardarFavoritos() {
  localStorage.setItem('horizonte_favoritos', JSON.stringify(favoritos));
  actualizarContadorFavoritos();

  if ($('#pagina-favoritos').length > 0) {
    pintarFavoritos();
  } else {
    $('.boton-favorito').each(function () {
      actualizarBotonFavorito($(this));
    });
  }
}

// función para crear el botón que aparece en las tarjetas y los artículos.
function crearBotonFavorito(noticia) {

  const boton = $('<button>').attr('type', 'button').attr('data-id', noticia.id).addClass('boton-favorito');
  const icono = $('<img>').attr('src', 'assets/icons/favorito.svg').attr('alt', 'Favoritos');

  boton.append(icono);
  actualizarBotonFavorito(boton);

  return boton;
}

// función para cambiar el aspecto del botón según el estado del favorito.
function actualizarBotonFavorito(boton) {
  const id = Number(boton.attr('data-id'));

  if (posicionFavorito(id) !== -1) {
    boton.addClass('guardado');
    boton.attr('title', 'Quitar de favoritos');
  } else {
    boton.removeClass('guardado');
    boton.attr('title', 'Guardar noticia');
  }
}

// función para activar los favoritos después de cargar las noticias del JSON.
function inicializarFavoritos() {
  cargarFavoritos();

  $(document).on('click', '.boton-favorito', function () {
    const id = Number($(this).attr('data-id'));

    cambiarFavorito(id);
  });
}

//pagina de favoritos

//función para rellenar el selector de categorías y activar sus eventos.
function mostrarFavoritos() {
  for (let i = 0; i < categorias.length; i++) {
    const opcion = $('<option>').val(categorias[i].id).text(categorias[i].nombre);
    $('#favoritos-filtro').append(opcion);
  }

  pintarFavoritos();

  $('#favoritos-filtro').on('change', pintarFavoritos);

  $('#vaciar-favoritos').on('click', function () {
    if (confirm('¿Quieres eliminar todas las noticias guardadas?')) {
      favoritos = [];
      guardarFavoritos();
    }
  });
}

// función para mostrar las noticias guardadas que coinciden con el filtro.
function pintarFavoritos() {
  const filtro = $('#favoritos-filtro').val();
  let cantidad = 0;

  $('#noticias-grid').empty();
  $('#mensaje-favoritos').text('');
  $('#explorar-noticias').prop('hidden', true);

  for (let i = 0; i < favoritos.length; i++) {
    const noticia = buscarNoticiaPorId(favoritos[i].id);

    if (
      noticia !== null &&
      (filtro === 'todas' || noticia.categoria === filtro)
    ) {
      agregarTarjetaAlGrid(noticia, 'col-12');
      cantidad++;
    }
  }

  $('#favoritos-contador').text(cantidad + ' noticias guardadas');
  $('#vaciar-favoritos').prop('disabled', favoritos.length === 0);

  if (favoritos.length === 0) {
    $('#mensaje-favoritos').text('Todavía no tienes noticias guardadas.');
    $('#explorar-noticias').prop('hidden', false);
  } else if (cantidad === 0) {
    $('#mensaje-favoritos').text(
      'No tienes noticias guardadas en esta categoría.'
    );
  }
}
