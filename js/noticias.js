// Variables globales compartidas con los demás archivos JS.
let noticias = [];
let categorias = [];
let ultimasNoticias = [];
let noticiasListado = [];

// Control de las noticias mostradas en la portada.
let noticiasMostradas = 0;
const noticiasPorCarga = 6;

// Esperamos a que el HTML esté cargado.
$(document).ready(function () {
  cargarNoticias();
});

// Cargamos las categorías y después las noticias.
// getJSON convierte los datos del JSON en datos de JavaScript.
function cargarNoticias() {
  $.getJSON('data/categorias.json', function (datosCategorias) {
    categorias = datosCategorias;

    $.getJSON('data/noticias.json', function (datosNoticias) {
      noticias = datosNoticias;
      iniciarPagina();
    });
  });
}

// Identificamos la página actual mediante sus IDs.
// length indica cuántos elementos encuentra jQuery.
function iniciarPagina() {
  inicializarBuscador();
  inicializarFavoritos();

  if ($('#pagina-para-ti').length > 0) {
    inicializarParaTi();
  } else if ($('#pagina-favoritos').length > 0) {
    mostrarFavoritos();
  } else if ($('#noticia-detalle').length > 0) {
    mostrarNoticiaIndividual();
  } else if ($('#listado-noticias').length > 0) {
    mostrarListado();
  } else {
    mostrarPortada();
  }
}

// FUNCIONES DE ORDENACIÓN

// localeCompare compara dos cadenas de texto.
// Las fechas YYYY-MM-DD se pueden ordenar como texto.
function ordenarPorFechaReciente(a, b) {
  return b.fecha.localeCompare(a.fecha);
}

// Invertimos la comparación para mostrar las antiguas primero.
function ordenarPorFechaAntigua(a, b) {
  return a.fecha.localeCompare(b.fecha);
}

// Ordenamos los títulos alfabéticamente en español.
function ordenarPorTitulo(a, b) {
  return a.titulo.localeCompare(b.titulo, 'es');
}

// FUNCIONES AUXILIARES

// Buscamos el nombre de una categoría mediante su ID.
function obtenerCategoria(id) {
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === id) {
      return categorias[i].nombre;
    }
  }

  return id;
}

// Recorremos las noticias hasta encontrar el ID solicitado.
function buscarNoticiaPorId(id) {
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].id === id) {
      return noticias[i];
    }
  }

  // Si no encontramos la noticia, devolvemos null.
  return null;
}

// GENERACIÓN DE TARJETAS

// Creamos una columna de Bootstrap e introducimos la tarjeta.
// clasesColumna permite utilizar diferentes tamaños de columna.
function agregarTarjetaAlGrid(noticia, clasesColumna) {
  const columna = $('<div>').addClass(clasesColumna);

  columna.append(crearTarjeta(noticia, false));
  $('#noticias-grid').append(columna);
}

// Creamos una tarjeta utilizando los datos del JSON.
// esPrincipal indica si es la noticia destacada de la portada.
function crearTarjeta(noticia, esPrincipal) {
  const tarjeta = $('<article>').addClass('tarjeta-noticia');

  // Añadimos el ID a la URL para abrir la noticia correspondiente.
  const enlace = $('<a>').attr('href', 'noticia.html?id=' + noticia.id);

  // Creamos la imagen con los datos del JSON.
  const imagen = $('<img>')
    .attr('src', noticia.imagen.ruta)
    .attr('alt', noticia.imagen.alt)
    .addClass('noticia-imagen');

  enlace.append(imagen);

  // Creamos los elementos HTML que contienen el texto.
  // addClass añade clases CSS y text introduce texto.
  const contenido = $('<div>').addClass('noticia-contenido');

  const categoria = $('<span>')
    .addClass('noticia-categoria')
    .text(obtenerCategoria(noticia.categoria));

  const titulo = $('<h2>').addClass('noticia-titulo').text(noticia.titulo);

  const resumen = $('<p>').addClass('noticia-resumen').text(noticia.resumen);

  // append introduce elementos dentro de otro elemento.
  contenido.append(categoria, titulo, resumen);

  // Solo la noticia principal muestra las claves.
  if (esPrincipal) {
    const claves = $('<div>').addClass('noticia-claves');
    const tituloClaves = $('<h3>').text('Claves de la noticia');
    const lista = $('<ul>');

    // Creamos un li por cada clave del JSON.
    for (let i = 0; i < noticia.claves.length; i++) {
      lista.append($('<li>').text(noticia.claves[i]));
    }

    claves.append(tituloClaves, lista);
    contenido.append(claves);
  }

  // Parte inferior de la tarjeta.
  const informacion = $('<div>').addClass('noticia-meta');

  // Mostramos el autor únicamente en la noticia principal.
  if (esPrincipal) {
    informacion.append(
      $('<span>').addClass('noticia-autor').text(noticia.autor)
    );
  }

  // split separa la fecha por guiones.
  // reverse invierte el orden y join une los valores con barras.
  // 2025-12-05 se convierte en 05/12/2025.
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');

  informacion.append($('<span>').addClass('noticia-fecha').text(fechaEspanola));

  // Utilizamos la función definida en favoritos.js.
  informacion.append(crearBotonFavorito(noticia));

  // El botón de favorito queda fuera del enlace para evitar
  // que se abra la noticia al guardarla.
  enlace.append(contenido);
  tarjeta.append(enlace, informacion);

  return tarjeta;
}

// PORTADA (index.html)

// Clasificamos las noticias según su prioridad.
function mostrarPortada() {
  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    // Prioridad 1: noticia principal.
    if (noticia.prioridad === 1) {
      $('#noticia-principal').append(crearTarjeta(noticia, true));

      // Prioridad 2: noticias secundarias.
    } else if (noticia.prioridad === 2) {
      $('#noticias-secundarias').append(crearTarjeta(noticia, false));

      // El resto se guarda en últimas noticias.
    } else {
      ultimasNoticias.push(noticia);
    }
  }

  // Ordenamos las noticias de más reciente a más antigua.
  ultimasNoticias.sort(ordenarPorFechaReciente);

  // Mostramos las primeras seis noticias.
  mostrarUltimasNoticias();

  // Cada clic carga otro bloque de noticias.
  $('#cargar-mas-noticias').on('click', mostrarUltimasNoticias);
}

// Mostramos hasta seis noticias nuevas.
function mostrarUltimasNoticias() {
  let fin = noticiasMostradas + noticiasPorCarga;

  // Evitamos superar la cantidad de noticias disponibles.
  if (fin > ultimasNoticias.length) {
    fin = ultimasNoticias.length;
  }

  // Empezamos desde el contador anterior para no repetir noticias.
  for (let i = noticiasMostradas; i < fin; i++) {
    agregarTarjetaAlGrid(ultimasNoticias[i], 'col-12 col-md-6 col-lg-4');
  }

  // Actualizamos la cantidad de noticias mostradas.
  noticiasMostradas = fin;

  // Cuando no quedan noticias, sustituimos el botón por un mensaje.
  if (noticiasMostradas >= ultimasNoticias.length) {
    $('#scroll-sentinel').text('Has leído todas las noticias disponibles.');
  }
}

// NOTICIA INDIVIDUAL (noticia.html)

// Obtenemos el ID de la noticia desde la URL.
function mostrarNoticiaIndividual() {
  // URLSearchParams permite leer parámetros como ?id=5.
  const parametros = new URLSearchParams(window.location.search);

  // Number convierte el ID de texto a número.
  const id = Number(parametros.get('id'));
  const noticia = buscarNoticiaPorId(id);

  // Si el ID no existe, detenemos la función.
  if (noticia === null) {
    $('#error-noticia').text('No se ha encontrado la noticia solicitada.');
    return;
  }

  rellenarNoticia(noticia);
  mostrarNoticiasRelacionadas(noticia);
}

// Rellenamos el HTML con los datos de la noticia seleccionada.
function rellenarNoticia(noticia) {
  const categoria = obtenerCategoria(noticia.categoria);
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');

  // Información principal del artículo.
  $('#articulo-categoria').text(categoria);
  $('#articulo-titulo').text(noticia.titulo);
  $('#articulo-subtitulo').text(noticia.subtitulo);
  $('#articulo-autor').text(noticia.autor);

  // datetime conserva la fecha original en el elemento time.
  $('#articulo-fecha').text(fechaEspanola).attr('datetime', noticia.fecha);

  // Enlace para volver a la categoría de la noticia.
  $('#articulo-categoria-enlace')
    .text(categoria)
    .attr('href', 'listado.html?categoria=' + noticia.categoria);

  // Cargamos la fotografía del artículo.
  $('#articulo-imagen')
    .attr('src', noticia.imagen.ruta)
    .attr('alt', noticia.imagen.alt);

  // Creamos los enlaces de los créditos y la licencia.
  const credito = $('<a>')
    .attr('href', noticia.imagen.fuente)
    .text(noticia.imagen.credito);

  const licencia = $('<a>')
    .attr('href', noticia.imagen.urlLicencia)
    .text(noticia.imagen.licencia);

  $('#articulo-credito').append(
    'Fotografía de archivo: ',
    credito,
    ' · ',
    licencia
  );

  // Creamos un párrafo HTML por cada texto del array contenido.
  for (let i = 0; i < noticia.contenido.length; i++) {
    $('#articulo-texto').append($('<p>').text(noticia.contenido[i]));
  }

  // Creamos la lista de claves de la noticia.
  for (let i = 0; i < noticia.claves.length; i++) {
    $('#articulo-claves').append($('<li>').text(noticia.claves[i]));
  }

  // Creamos un enlace por cada fuente original.
  for (let i = 0; i < noticia.fuentes.length; i++) {
    const fuente = noticia.fuentes[i];

    const enlace = $('<a>').attr('href', fuente.url).text(fuente.nombre);

    $('#articulo-fuentes-lista').append($('<li>').append(enlace));
  }

  // Añadimos el botón de favoritos.
  $('#articulo-favorito').append(crearBotonFavorito(noticia));

  // Mostramos el artículo cuando todos los datos están cargados.
  $('#noticia-detalle').prop('hidden', false);
}

// Mostramos hasta tres noticias de la misma categoría.
function mostrarNoticiasRelacionadas(noticiaActual) {
  let cantidad = 0;

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    const mismaCategoria = noticia.categoria === noticiaActual.categoria;

    const esOtraNoticia = noticia.id !== noticiaActual.id;

    // Debe pertenecer a la misma categoría y ser otra noticia.
    if (mismaCategoria && esOtraNoticia) {
      agregarTarjetaAlGrid(noticia, 'col-12 col-md-6 col-lg-4');

      cantidad++;

      // break termina el bucle cuando tenemos tres noticias.
      if (cantidad === 3) {
        break;
      }
    }
  }

  if (cantidad > 0) {
    $('#noticias-relacionadas').prop('hidden', false);
  }
}

// LISTADOS (listado.html)

// Identificamos si el usuario ha seleccionado una categoría
// o ha realizado una búsqueda.
function mostrarListado() {
  const parametros = new URLSearchParams(window.location.search);
  const consulta = parametros.get('q');

  // Si existe el parámetro q, utilizamos el buscador.
  if (consulta !== null) {
    mostrarBusqueda(consulta);
    return;
  }

  const categoriaId = parametros.get('categoria');
  let categoriaEncontrada = null;

  noticiasListado = [];

  // Buscamos la categoría seleccionada.
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === categoriaId) {
      categoriaEncontrada = categorias[i];
      break;
    }
  }

  // Evitamos continuar si la categoría no existe.
  if (categoriaEncontrada === null) {
    $('#listado-titulo').text('Categoría no encontrada');
    $('#mensaje-listado').text('La categoría solicitada no existe.');
    $('#orden-noticias').prop('disabled', true);
    return;
  }

  // Rellenamos la cabecera de la categoría.
  $('#listado-titulo').text(categoriaEncontrada.nombre);
  $('#listado-ruta').text(categoriaEncontrada.nombre);
  $('#listado-descripcion').text(categoriaEncontrada.descripcion);

  // Recorremos las noticias cargadas desde el JSON
  // para seleccionar las que pertenecen a la categoría.
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].categoria === categoriaId) {
      noticiasListado.push(noticias[i]);
    }
  }

  // Buscamos el enlace de la categoría para resaltarlo en el menú.
  const enlaceMenu = $(
    ".menu-categorias a[href='listado.html?categoria=" + categoriaId + "']"
  );

  enlaceMenu.addClass('activo');

  ordenarListado();

  // Ordenamos nuevamente cuando cambia el selector.
  $('#orden-noticias').on('change', ordenarListado);
}

// Ordenamos las noticias según la opción seleccionada.
function ordenarListado() {
  const orden = $('#orden-noticias').val();

  if (orden === 'recientes') {
    noticiasListado.sort(ordenarPorFechaReciente);
  } else if (orden === 'antiguas') {
    noticiasListado.sort(ordenarPorFechaAntigua);
  } else {
    noticiasListado.sort(ordenarPorTitulo);
  }

  pintarListado();
}

// Generamos las tarjetas del listado.
function pintarListado() {
  // Eliminamos las tarjetas anteriores para evitar duplicados.
  $('#noticias-grid').empty();

  $('#listado-contador').text(noticiasListado.length + ' noticias disponibles');

  if (noticiasListado.length === 0) {
    $('#mensaje-listado').text('No hay noticias disponibles.');
    return;
  }

  $('#mensaje-listado').text('');

  // Creamos una tarjeta por cada noticia del listado.
  for (let i = 0; i < noticiasListado.length; i++) {
    agregarTarjetaAlGrid(noticiasListado[i], 'col-12 col-md-6 col-lg-4');
  }
}
