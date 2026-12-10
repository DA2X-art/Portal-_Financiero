// Variables globales para almacenar los datos cargados
let noticias = [];
let categorias = [];
let ultimasNoticias = [];
let noticiasListado = [];

//contador de noticias mostradas en la pagina de inicio
let noticiasMostradas = 0;
const noticiasPorCarga = 6;

// cuando la pagina este lista , se cargan las noticias y categorias
$(document).ready(function () {
  cargarNoticias();
});

// funcion para mostrar un mensje de error 
function mostrarErrorCarga(mensaje) {
  // busca en los id de la pagina y los muestra por mensaje de error
  $(
    '#noticia-principal, #error-noticia, #mensaje-listado, #mensaje-favoritos, #mensaje-para-ti'
  ).text(mensaje);
}

// funcion para cargar las noticias y categorias desde los archivos json
function cargarNoticias() {
  //obtiene los datos de categorias y los guarda en el array categorias 
  $.getJSON('data/categorias.json', function (datosCategorias) {
    categorias = datosCategorias;
    // obtine los datos de noticias y los guarda en el array noticias
    $.getJSON('data/noticias.json', function (datosNoticias) {
      noticias = datosNoticias;
      iniciarPagina();
      // si la carga de noticias falla, muestra un mensaje de error
    }).fail(function () {
      mostrarErrorCarga('No se han podido cargar las noticias.');
    });
    // si la carga de categorias falla , muestra un mensaje de error
  }).fail(function () {
    mostrarErrorCarga('No se han podido cargar las categorías.');
  });
}

// funcion para iniciar la pagina
function iniciarPagina() {
  inicializarBuscador();
  inicializarFavoritos();
  // condicion anida para saber en que pagina se encuentra y llamar a la funcion correspondiente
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

// funciones de ordenamiento de noticias
function ordenarPorFechaReciente(a, b) {
  // Compara las fechas en formato YYYY-MM-DD para ordenarlas de más reciente a más antigua
  return b.fecha.localeCompare(a.fecha);
}

// funcion para ordenar por fecha antigua
function ordenarPorFechaAntigua(a, b) {
  return a.fecha.localeCompare(b.fecha);
}
//funcion para ordenar por titulo de noticia
function ordenarPorTitulo(a, b) {
  return a.titulo.localeCompare(b.titulo, 'es');
}

//funcion para obtener el nombre de la categoria a partir del id
function obtenerCategoria(id) {
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === id) {
      return categorias[i].nombre;
    }
  }
  return id;
}

// funcion para buscar una noticia por su id
function buscarNoticiaPorId(id) {
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].id === id) {
      return noticias[i];
    }
  }
  return null;
}

// funcion para agregar una tarjeta de noticia al grid de noticias
function agregarTarjetaAlGrid(noticia, clasesColumna) {
  // crear un div con las clases de columna
  const columna = $('<div>').addClass(clasesColumna);
  columna.append(crearTarjeta(noticia, false));
  $('#noticias-grid').append(columna);
}

// funcion para crear una tarjeta de noticia 
function crearTarjeta(noticia, esPrincipal) {
  const tarjeta = $('<article>').addClass('tarjeta-noticia');
  // Crear un enlace que envuelva toda la tarjeta y lleve a la noticia individual 
  const enlace = $('<a>').attr('href', 'noticia.html?id=' + noticia.id);

  //condicion para mostrar la imagen de la noticia si existe, si no, muestra un mensaje de "Fotografía pendiente"
  if (noticia.imagen.ruta !== '') {
    const imagen = $('<img>')
      .attr('src', noticia.imagen.ruta)
      .attr('alt', noticia.imagen.alt)
      .addClass('noticia-imagen');
    enlace.append(imagen);
  } else {
    const imagenPendiente = $('<div>')
      .addClass('imagen-pendiente')
      .text('Fotografía pendiente');
    enlace.append(imagenPendiente);
  }

  // contenido de la tarjeta: categoría, título y resumen
  const contenido = $('<div>').addClass('noticia-contenido');
  const categoria = $('<span>')
    .addClass('noticia-categoria')
    .text(obtenerCategoria(noticia.categoria));
  const titulo = $('<h2>').addClass('noticia-titulo').text(noticia.titulo);
  const resumen = $('<p>').addClass('noticia-resumen').text(noticia.resumen);
  contenido.append(categoria, titulo, resumen);

  // condicion para mostrar las claves de la noticia solo si es la noticia principal
  if (esPrincipal) {
    const claves = $('<div>').addClass('noticia-claves');
    const tituloClaves = $('<h3>').text('Claves de la noticia');
    const lista = $('<ul>');
  // bucle para agregar cada clave de la noticia a la lista
    for (let i = 0; i < noticia.claves.length; i++) {
      lista.append($('<li>').text(noticia.claves[i]));
    }

    claves.append(tituloClaves, lista);
    contenido.append(claves);
  }

  // informacion de la noticia: autor, fecha y botón de favorito
  const informacion = $('<div>').addClass('noticia-meta');

  if (esPrincipal) {
    informacion.append(
      $('<span>').addClass('noticia-autor').text(noticia.autor)
    );
  }

  // convierte la fecha de formato YYYY-MM-DD a DD/MM/YYYY para mostrarla en español
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');
  informacion.append($('<span>').addClass('noticia-fecha').text(fechaEspanola));
  informacion.append(crearBotonFavorito(noticia));

  enlace.append(contenido);
  tarjeta.append(enlace, informacion);

  return tarjeta;
}

//PORTADA (index.html)

// funcion para mostrar la portada de la pagina, mostrando la noticia principal, las noticias secundarias y las ultimas noticias
function mostrarPortada() {
  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];
    if (noticia.prioridad === 1) {
      $('#noticia-principal').append(crearTarjeta(noticia, true));
    } else if (noticia.prioridad === 2) {
      $('#noticias-secundarias').append(crearTarjeta(noticia, false));
    } else {
      ultimasNoticias.push(noticia);
    }
  }
  // Ordena las últimas noticias por fecha reciente antes de mostrarlas
  ultimasNoticias.sort(ordenarPorFechaReciente);

  mostrarUltimasNoticias();
  activarCargaAutomatica();
}

// funcion para mostrar las ultimas noticias en la portada, cargando un numero limitado de noticias por cada carga
function mostrarUltimasNoticias() {
  let fin = noticiasMostradas + noticiasPorCarga;
  // condicion para que no se pase del limite de noticias disponibles
  if (fin > ultimasNoticias.length) {
    fin = ultimasNoticias.length;
  }

  for (let i = noticiasMostradas; i < fin; i++) {
    agregarTarjetaAlGrid(ultimasNoticias[i], 'col-12 col-md-6 col-lg-4');
  }

  noticiasMostradas = fin;

  if (noticiasMostradas >= ultimasNoticias.length) {
    $('#scroll-sentinel').text('Has leído todas las noticias disponibles.');
  } else {
    $('#scroll-sentinel').text('Desplaza para cargar más noticias');
  }
}

// funcion para activar la carga automatica de noticias cuando el usuario llega al final de la pagina
function activarCargaAutomatica() {
  const centinela = document.getElementById('scroll-sentinel');
  //

  const observador = new IntersectionObserver(function (entradas) {
    if (entradas[0].isIntersecting) {
      if (noticiasMostradas < ultimasNoticias.length) {
        mostrarUltimasNoticias();
      }

      // Cuando ya no quedan noticias, se deja de vigilar
      if (noticiasMostradas >= ultimasNoticias.length) {
        observador.disconnect();
      }
    }
  });

  observador.observe(centinela);
}

// ---------- NOTICIA INDIVIDUAL (noticia.html?id=...) ----------

// Lee el id de la URL, busca la noticia y la muestra
function mostrarNoticiaIndividual() {
  const parametros = new URLSearchParams(window.location.search);
  const id = Number(parametros.get('id'));
  const noticia = buscarNoticiaPorId(id);

  if (noticia === null) {
    $('#error-noticia').text('No se ha encontrado la noticia solicitada.');
    return;
  }

  rellenarNoticia(noticia);
  mostrarNoticiasRelacionadas(noticia);
}

// Rellena todos los huecos del HTML con los datos de la noticia
function rellenarNoticia(noticia) {
  const categoria = obtenerCategoria(noticia.categoria);
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');

  // Datos generales
  document.title = noticia.titulo + ' | Horizonte';
  $('#articulo-categoria').text(categoria);
  $('#articulo-titulo').text(noticia.titulo);
  $('#articulo-subtitulo').text(noticia.subtitulo);
  $('#articulo-autor').text(noticia.autor);
  $('#articulo-fecha').text(fechaEspanola).attr('datetime', noticia.fecha);
  $('#articulo-categoria-enlace')
    .text(categoria)
    .attr('href', 'listado.html?categoria=' + noticia.categoria);

  // Fotografía y sus créditos
  $('#articulo-imagen')
    .attr('src', noticia.imagen.ruta)
    .attr('alt', noticia.imagen.alt);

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

  // Párrafos del texto
  for (let i = 0; i < noticia.contenido.length; i++) {
    $('#articulo-texto').append($('<p>').text(noticia.contenido[i]));
  }

  // Claves de la noticia
  for (let i = 0; i < noticia.claves.length; i++) {
    $('#articulo-claves').append($('<li>').text(noticia.claves[i]));
  }

  // Fuentes originales
  for (let i = 0; i < noticia.fuentes.length; i++) {
    const fuente = noticia.fuentes[i];
    const enlace = $('<a>').attr('href', fuente.url).text(fuente.nombre);
    $('#articulo-fuentes-lista').append($('<li>').append(enlace));
  }

  // Botón de favoritos
  $('#articulo-favorito').empty();
  $('#articulo-favorito').append(crearBotonFavorito(noticia));

  // El artículo está oculto en el HTML hasta que todo está relleno
  $('#noticia-detalle').prop('hidden', false);
}

// Muestra hasta 3 noticias más de la misma categoría
function mostrarNoticiasRelacionadas(noticiaActual) {
  let cantidad = 0;

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];
    const mismaCategoria = noticia.categoria === noticiaActual.categoria;
    const esOtraNoticia = noticia.id !== noticiaActual.id;

    if (mismaCategoria && esOtraNoticia) {
      agregarTarjetaAlGrid(noticia, 'col-12 col-md-6 col-lg-4');
      cantidad++;

      if (cantidad === 3) {
        break;
      }
    }
  }

  if (cantidad > 0) {
    $('#noticias-relacionadas').prop('hidden', false);
  }
}

// ---------- LISTADOS (listado.html?categoria=... o ?q=...) ----------

// Decide si es una búsqueda o una categoría y prepara la lista de noticias
function mostrarListado() {
  const parametros = new URLSearchParams(window.location.search);
  const consulta = parametros.get('q');

  // Si hay ?q=, es una búsqueda (la función está en buscador.js)
  if (consulta !== null) {
    mostrarBusqueda(consulta);
    return;
  }

  const categoriaId = parametros.get('categoria');
  let categoriaEncontrada = null;
  noticiasListado = [];

  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === categoriaId) {
      categoriaEncontrada = categorias[i];
      break;
    }
  }

  if (categoriaEncontrada === null) {
    $('#listado-titulo').text('Categoría no encontrada');
    $('#mensaje-listado').text('La categoría solicitada no existe.');
    $('#orden-noticias').prop('disabled', true);
    return;
  }

  // Textos de la cabecera del listado
  $('#listado-titulo').text(categoriaEncontrada.nombre);
  $('#listado-ruta').text(categoriaEncontrada.nombre);
  $('#listado-descripcion').text(categoriaEncontrada.descripcion);
  document.title = categoriaEncontrada.nombre + ' | Horizonte';

  // Se guardan solo las noticias de esa categoría
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].categoria === categoriaId) {
      noticiasListado.push(noticias[i]);
    }
  }

  // Se marca la categoría activa en el menú
  const enlaceMenu = $(
    ".menu-categorias a[href='listado.html?categoria=" + categoriaId + "']"
  );
  enlaceMenu.addClass('activo');
  enlaceMenu.attr('aria-current', 'page');

  ordenarListado();

  $('#orden-noticias').on('change', function () {
    ordenarListado();
  });
}

// Ordena noticiasListado según el selector (#orden-noticias) y vuelve a dibujarlo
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

// Dibuja las tarjetas del listado
function pintarListado() {
  $('#noticias-grid').empty();
  $('#listado-contador').text(noticiasListado.length + ' noticias disponibles');

  if (noticiasListado.length === 0) {
    $('#mensaje-listado').text('No hay noticias disponibles.');
    return;
  }

  $('#mensaje-listado').text('');

  for (let i = 0; i < noticiasListado.length; i++) {
    agregarTarjetaAlGrid(noticiasListado[i], 'col-12 col-md-6 col-lg-4');
  }
}
