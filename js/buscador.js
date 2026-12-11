// BUSCADOR DE NOTICIAS

// Eliminamos las mayúsculas y las tildes para facilitar la búsqueda.
// Así, escribir "economia" encuentra también "Economía".
function normalizarTexto(texto) {
  // normalize separa las letras de sus tildes.
  // replace elimina las marcas de acentuación.
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Buscamos las noticias que contienen el texto introducido.
function buscarNoticias(consulta) {
  const termino = normalizarTexto(consulta.trim());
  const resultados = [];

  // Si la búsqueda está vacía, devolvemos un array vacío.
  if (termino === '') {
    return resultados;
  }

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    // Unimos los campos en los que queremos buscar.
    // join convierte las etiquetas del array en texto.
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

    // includes comprueba si el texto contiene
    // lo que ha escrito el usuario.
    if (textoNoticia.includes(termino)) {
      resultados.push(noticia);
    }
  }

  return resultados;
}

// Creamos un enlace para cada resultado del desplegable.
function crearResultadoBusqueda(noticia) {
  const enlace = $('<a>')
    .addClass('resultado-busqueda')
    .attr('href', 'noticia.html?id=' + noticia.id);

  const categoria = $('<span>')
    .addClass('resultado-categoria')
    .text(obtenerCategoria(noticia.categoria));

  const titulo = $('<span>').addClass('resultado-titulo').text(noticia.titulo);

  // Introducimos la categoría y el título dentro del enlace.
  enlace.append(categoria, titulo);

  return enlace;
}

// BUSCADOR INSTANTÁNEO

function inicializarBuscador() {
  const campo = $('.buscador input');
  const contenedor = $('#resultados-busqueda');

  // input se ejecuta cada vez que el usuario modifica el texto.
  campo.on('input', function () {
    const consulta = campo.val().trim();

    // Borramos los resultados anteriores para evitar duplicados.
    contenedor.empty();

    // Ocultamos el desplegable si no hay texto.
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

    // Math.min devuelve el menor de los dos números.
    // Mostramos un máximo de cinco resultados.
    const cantidad = Math.min(resultados.length, 5);

    for (let i = 0; i < cantidad; i++) {
      contenedor.append(crearResultadoBusqueda(resultados[i]));
    }

    // Creamos un enlace para consultar todos los resultados.
    // encodeURIComponent prepara el texto para incluirlo en la URL.
    const verTodos = $('<a>')
      .addClass('ver-resultados')
      .attr('href', 'listado.html?q=' + encodeURIComponent(consulta))
      .text('Ver todos los resultados (' + resultados.length + ')');

    contenedor.append(verTodos);
  });

  // Ocultamos el desplegable al pulsar fuera del buscador.
  // closest comprueba si el elemento pulsado pertenece al formulario.
  $(document).on('click', function (evento) {
    if ($(evento.target).closest('.buscador').length === 0) {
      contenedor.prop('hidden', true);
    }
  });

  // trim elimina los espacios del principio y del final.
  // preventDefault impide enviar el formulario si está vacío.
  $('.buscador').on('submit', function (evento) {
    if (campo.val().trim() === '') {
      evento.preventDefault();
    }
  });
}

// PÁGINA DE RESULTADOS

// Muestra todas las noticias que coinciden con la búsqueda.
function mostrarBusqueda(consulta) {
  consulta = consulta.trim();

  $('#listado-titulo').text('Resultados de búsqueda');
  $('#listado-ruta').text('Búsqueda');
  $('#listado-descripcion').text('Resultados para "' + consulta + '"');

  // Mantenemos el texto buscado en el campo del formulario.
  $('.buscador input').val(consulta);

  // Guardamos los resultados en la variable compartida
  // con noticias.js para reutilizar sus funciones.
  noticiasListado = buscarNoticias(consulta);

  ordenarListado();

  // Volvemos a ordenar cuando cambia el selector.
  $('#orden-noticias').on('change', ordenarListado);
}
