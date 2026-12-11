// buscador de noticias
//funcion para normalizar el texto y eliminar acentos y mayúsculas
function normalizarTexto(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// función para buscar las noticias que contienen el texto introducido.
function buscarNoticias(consulta) {
  const termino = normalizarTexto(consulta.trim());
  const resultados = [];

  if (termino === '') {
    return resultados;
  }

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];
    const textoNoticia = normalizarTexto(noticia.titulo  + ' ' +  noticia.subtitulo + ' ' + noticia.resumen + ' ' + obtenerCategoria(noticia.categoria) + ' ' + noticia.etiquetas.join(' '));

    if (textoNoticia.includes(termino)) {
      resultados.push(noticia);
    }
  }

  return resultados;
}

// función para crear un enlace para cada resultado del desplegable.
function crearResultadoBusqueda(noticia) {
  const enlace = $('<a>')
    .addClass('resultado-busqueda')
    .attr('href', 'noticia.html?id=' + noticia.id);

  const categoria = $('<span>').addClass('resultado-categoria').text(obtenerCategoria(noticia.categoria));
  const titulo = $('<span>').addClass('resultado-titulo').text(noticia.titulo);

  enlace.append(categoria, titulo);

  return enlace;
}

//función para inicializar el buscador y mostrar los resultados en tiempo real.
function inicializarBuscador() {
  const campo = $('.buscador input');
  const contenedor = $('#resultados-busqueda');

  campo.on('input', function () {
    const consulta = campo.val().trim();
    contenedor.empty();

    if (consulta === '') {
      contenedor.prop('hidden', true);
      return;
    }

    const resultados = buscarNoticias(consulta);
    contenedor.prop('hidden', false);

    if (resultados.length === 0) {
      contenedor.text('No se han encontrado noticias.');
      return;
    }

    const cantidad = Math.min(resultados.length, 5);

    for (let i = 0; i < cantidad; i++) {
      contenedor.append(crearResultadoBusqueda(resultados[i]));
    }

    // encodeURIComponent prepara el texto para incluirlo en la URL.
    const verTodos = $('<a>').addClass('ver-resultados').attr('href', 'listado.html?q=' + encodeURIComponent(consulta)).text('Ver todos los resultados (' + resultados.length + ')');
    contenedor.append(verTodos);
  });

  $(document).on('click', function (evento) {
    if ($(evento.target).closest('.buscador').length === 0) {
      contenedor.prop('hidden', true);
    }
  });

  $('.buscador').on('submit', function (evento) {
    if (campo.val().trim() === '') {
      evento.preventDefault();
    }
  });
}

// pagina de resultados de búsqueda

// función que muestra todas las noticias que coinciden con la búsqueda.
function mostrarBusqueda(consulta) {
  consulta = consulta.trim();

  $('#listado-titulo').text('Resultados de búsqueda');
  $('#listado-ruta').text('Búsqueda');
  $('#listado-descripcion').text('Resultados para "' + consulta + '"');
  $('.buscador input').val(consulta);
  noticiasListado = buscarNoticias(consulta);

  ordenarListado();

  $('#orden-noticias').on('change', ordenarListado);
}
