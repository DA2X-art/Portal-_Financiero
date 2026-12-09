// buscador.js: buscador instantáneo de la cabecera y página de resultados completos.

// Quita mayúsculas y tildes para que "Economía" y "economia" coincidan
function normalizarTexto(texto) {
  const minusculas = texto.toLowerCase();
  const sinAcentos = minusculas
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return sinAcentos;
}

// Devuelve las noticias que contienen el texto buscado
function buscarNoticias(consulta) {
  const termino = normalizarTexto(consulta.trim());
  const resultados = [];

  if (termino === '') {
    return resultados;
  }

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    // Se junta todo el texto de la noticia donde se quiere buscar
    const textoNoticia = normalizarTexto(
      noticia.titulo +
        ' ' +
        noticia.subtitulo +
        ' ' +
        noticia.resumen +
        ' ' +
        obtenerCategoria(noticia.categoria) +
        ' ' +
        noticia.etiquetas.join(' ')
    );

    if (textoNoticia.includes(termino)) {
      resultados.push(noticia);
    }
  }

  return resultados;
}

// Crea el enlace de una coincidencia dentro del desplegable
function crearResultadoBusqueda(noticia) {
  const enlace = $('<a>')
    .addClass('resultado-busqueda')
    .attr('href', 'noticia.html?id=' + noticia.id);

  const categoria = $('<span>')
    .addClass('resultado-categoria')
    .text(obtenerCategoria(noticia.categoria));

  const titulo = $('<span>').addClass('resultado-titulo').text(noticia.titulo);

  enlace.append(categoria, titulo);
  return enlace;
}

// Activa los eventos del buscador de la cabecera
function inicializarBuscador() {
  const campo = $('.buscador input');
  const contenedor = $('#resultados-busqueda');

  // Cada vez que se escribe, se actualiza el desplegable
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

    // Solo se muestran las 5 primeras coincidencias
    let cantidad = resultados.length;
    if (cantidad > 5) {
      cantidad = 5;
    }

    for (let i = 0; i < cantidad; i++) {
      contenedor.append(crearResultadoBusqueda(resultados[i]));
    }

    // Enlace a la página con todos los resultados
    const verTodos = $('<a>')
      .addClass('ver-resultados')
      .attr('href', 'listado.html?q=' + encodeURIComponent(consulta))
      .text('Ver todos los resultados (' + resultados.length + ')');

    contenedor.append(verTodos);
  });

  // Cerrar el desplegable al hacer clic fuera del buscador
  $(document).on('click', function (evento) {
    if ($(evento.target).closest('.buscador').length === 0) {
      contenedor.prop('hidden', true);
    }
  });

  // Cerrar con la tecla Escape
  $('.buscador').on('keydown', function (evento) {
    if (evento.key === 'Escape') {
      campo.trigger('focus');
      contenedor.prop('hidden', true);
    }
  });

  // Impedir enviar el formulario si solo hay espacios
  $('.buscador').on('submit', function (evento) {
    if (campo.val().trim() === '') {
      evento.preventDefault();
    }
  });
}

// Página listado.html?q=...: rellena los textos y muestra todas las coincidencias
function mostrarBusqueda(consulta) {
  consulta = consulta.trim();

  document.title = 'Resultados de búsqueda | Horizonte';
  $('#listado-titulo').text('Resultados de búsqueda');
  $('#listado-ruta').text('Búsqueda');
  $('#listado-descripcion').text('Resultados para "' + consulta + '"');
  $('.buscador input').val(consulta);

  // noticiasListado es la variable compartida que usa ordenarListado (noticias.js)
  noticiasListado = buscarNoticias(consulta);
  ordenarListado();

  $('#orden-noticias').on('change', function () {
    ordenarListado();
  });
}
