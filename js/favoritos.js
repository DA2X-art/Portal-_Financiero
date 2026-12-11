// Array de noticias guardadas. Cada objeto contiene el ID de una noticia.
let favoritos = [];

// Recuperamos los favoritos almacenados en el navegador.
function cargarFavoritos() {
  const datos = localStorage.getItem('horizonte_favoritos');

  // JSON.parse convierte el texto guardado en un array de JavaScript.
  if (datos !== null) {
    favoritos = JSON.parse(datos);
  }

  actualizarContadorFavoritos();
}

// Buscamos la posición de una noticia en el array de favoritos.
function posicionFavorito(id) {
  for (let i = 0; i < favoritos.length; i++) {
    if (favoritos[i].id === id) {
      return i;
    }
  }

  // -1 indica que la noticia todavía no está guardada.
  return -1;
}

// Actualizamos el contador de favoritos de la cabecera.
function actualizarContadorFavoritos() {
  $('#contador-favoritos').text(favoritos.length);

  // Ocultamos el contador cuando no hay favoritos.
  $('#contador-favoritos').prop('hidden', favoritos.length === 0);
}

// Añadimos o quitamos una noticia según esté guardada o no.
function cambiarFavorito(id) {
  const posicion = posicionFavorito(id);

  if (posicion === -1) {
    // unshift añade el favorito al principio del array.
    favoritos.unshift({ id: id });
  } else {
    // splice elimina un elemento desde la posición encontrada.
    favoritos.splice(posicion, 1);
  }

  guardarFavoritos();
}

// Guardamos los cambios y actualizamos la página.
function guardarFavoritos() {
  // localStorage guarda texto, por eso convertimos el array a JSON.
  localStorage.setItem('horizonte_favoritos', JSON.stringify(favoritos));

  actualizarContadorFavoritos();

  if ($('#pagina-favoritos').length > 0) {
    // En favoritos reconstruimos la lista con los datos actualizados.
    pintarFavoritos();
  } else {
    // En las demás páginas actualizamos los botones ya creados.
    $('.boton-favorito').each(function () {
      actualizarBotonFavorito($(this));
    });
  }
}

// Creamos el botón que aparece en las tarjetas y los artículos.
function crearBotonFavorito(noticia) {
  // data-id guarda el ID para identificar la noticia al pulsar el botón.
  const boton = $('<button>')
    .attr('type', 'button')
    .attr('data-id', noticia.id)
    .addClass('boton-favorito');

  const icono = $('<img>')
    .attr('src', 'assets/icons/favorito.svg')
    .attr('alt', 'Favoritos');

  boton.append(icono);
  actualizarBotonFavorito(boton);

  return boton;
}

// Cambiamos el aspecto del botón según el estado del favorito.
function actualizarBotonFavorito(boton) {
  const id = Number(boton.attr('data-id'));

  // CSS utiliza la clase guardado para destacar el botón.
  if (posicionFavorito(id) !== -1) {
    boton.addClass('guardado');
    boton.attr('title', 'Quitar de favoritos');
  } else {
    boton.removeClass('guardado');
    boton.attr('title', 'Guardar noticia');
  }
}

// Activamos los favoritos después de cargar las noticias del JSON.
function inicializarFavoritos() {
  cargarFavoritos();

  // Escuchamos los clics desde document porque los botones
  // se generan dinámicamente y no existen al cargar el HTML.
  $(document).on('click', '.boton-favorito', function () {
    // this representa el botón pulsado.
    // Number convierte el ID del atributo en un número.
    const id = Number($(this).attr('data-id'));

    cambiarFavorito(id);
  });
}

// PÁGINA DE FAVORITOS

// Rellenamos el selector de categorías y activamos sus eventos.
function mostrarFavoritos() {
  for (let i = 0; i < categorias.length; i++) {
    const opcion = $('<option>')
      .val(categorias[i].id)
      .text(categorias[i].nombre);

    $('#favoritos-filtro').append(opcion);
  }

  pintarFavoritos();

  // Volvemos a mostrar los favoritos al cambiar la categoría.
  $('#favoritos-filtro').on('change', pintarFavoritos);

  // Pedimos confirmación antes de eliminar todos los favoritos.
  $('#vaciar-favoritos').on('click', function () {
    if (confirm('¿Quieres eliminar todas las noticias guardadas?')) {
      favoritos = [];
      guardarFavoritos();
    }
  });
}

// Mostramos las noticias guardadas que coinciden con el filtro.
function pintarFavoritos() {
  const filtro = $('#favoritos-filtro').val();
  let cantidad = 0;

  // Borramos las tarjetas anteriores para evitar duplicados.
  $('#noticias-grid').empty();
  $('#mensaje-favoritos').text('');
  $('#explorar-noticias').prop('hidden', true);

  // Los favoritos guardan el ID, no el contenido completo.
  // Recuperamos cada noticia mediante la función de noticias.js.
  for (let i = 0; i < favoritos.length; i++) {
    const noticia = buscarNoticiaPorId(favoritos[i].id);

    // La noticia debe existir y coincidir con la categoría seleccionada,
    // salvo que el usuario haya seleccionado todas las categorías.
    if (
      noticia !== null &&
      (filtro === 'todas' || noticia.categoria === filtro)
    ) {
      agregarTarjetaAlGrid(noticia, 'col-12');
      cantidad++;
    }
  }

  // Mostramos cuántos favoritos coinciden con el filtro.
  $('#favoritos-contador').text(cantidad + ' noticias guardadas');
  $('#vaciar-favoritos').prop('disabled', favoritos.length === 0);

  // Avisamos si no hay favoritos o no coinciden con el filtro.
  if (favoritos.length === 0) {
    $('#mensaje-favoritos').text('Todavía no tienes noticias guardadas.');
    $('#explorar-noticias').prop('hidden', false);
  } else if (cantidad === 0) {
    $('#mensaje-favoritos').text(
      'No tienes noticias guardadas en esta categoría.'
    );
  }
}
