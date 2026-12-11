// Categorías que el usuario ha elegido guardar.
let interesesParaTi = [];

// Creamos una casilla por cada categoría del JSON.
function crearOpcionesIntereses() {
  for (let i = 0; i < categorias.length; i++) {
    const categoria = categorias[i];

    const columna = $('<div>').addClass('col-12 col-md-6 col-lg-4');
    const tarjeta = $('<label>').addClass('tarjeta-interes');

    // El valor de la casilla es el ID de la categoría.
    const casilla = $('<input>').attr('type', 'checkbox').val(categoria.id);
    const contenido = $('<div>');

    const nombre = $('<span>')
      .addClass('interes-nombre')
      .text(categoria.nombre);

    const descripcion = $('<span>')
      .addClass('interes-descripcion')
      .text(categoria.descripcion);

    // Unimos los elementos para construir la tarjeta de selección.
    contenido.append(nombre, descripcion);
    tarjeta.append(casilla, contenido);
    columna.append(tarjeta);
    $('#intereses-grid').append(columna);
  }
}

// Mostramos el formulario para elegir o editar las preferencias.
function mostrarIntereses() {
  $('#panel-intereses').prop('hidden', false);
  $('#para-ti-resultados').prop('hidden', true);
  $('#error-intereses').text('');

  // each recorre las casillas. this representa la casilla actual.
  // includes comprueba si su categoría está entre las preferencias.
  $('#intereses-grid input').each(function () {
    const id = $(this).val();
    $(this).prop('checked', interesesParaTi.includes(id));
  });

  // Solo podemos cancelar si ya habíamos guardado preferencias.
  $('#cancelar-intereses').prop('hidden', interesesParaTi.length === 0);
}

// Mostramos las noticias que coinciden con las categorías elegidas.
function mostrarNoticiasParaTi() {
  $('#panel-intereses').prop('hidden', true);
  $('#para-ti-resultados').prop('hidden', false);

  // Borramos el contenido anterior para evitar duplicados al editar.
  $('#noticias-grid').empty();
  $('#intereses-seleccionados').empty();

  // Creamos una etiqueta con el nombre de cada categoría elegida.
  for (let i = 0; i < interesesParaTi.length; i++) {
    const nombre = obtenerCategoria(interesesParaTi[i]);
    $('#intereses-seleccionados').append(
      $('<span>').addClass('etiqueta-interes').text(nombre)
    );
  }

  // Recorremos las noticias y guardamos solo las que coinciden
  // con alguna de las categorías seleccionadas por el usuario.
  const seleccionadas = [];

  for (let i = 0; i < noticias.length; i++) {
    if (interesesParaTi.includes(noticias[i].categoria)) {
      seleccionadas.push(noticias[i]);
    }
  }

  // Reutilizamos las funciones de noticias.js para ordenar y crear tarjetas.
  seleccionadas.sort(ordenarPorFechaReciente);

  $('#para-ti-contador').text(seleccionadas.length + ' noticias para ti');

  for (let i = 0; i < seleccionadas.length; i++) {
    agregarTarjetaAlGrid(seleccionadas[i], 'col-12 col-md-6 col-lg-4');
  }
}

// noticias.js llama a esta función cuando estamos en para-ti.html.
function inicializarParaTi() {
  // Recuperamos las preferencias guardadas en el navegador.
  const datos = localStorage.getItem('horizonte_intereses');

  if (datos !== null) {
    interesesParaTi = JSON.parse(datos);
  }

  crearOpcionesIntereses();

  // Si todavía no hay preferencias, mostramos el formulario.
  if (interesesParaTi.length === 0) {
    mostrarIntereses();
  } else {
    mostrarNoticiasParaTi();
  }

  // Guardamos las preferencias al enviar el formulario.
  $('#formulario-intereses').on('submit', function (evento) {
    // Evitamos que el formulario recargue la página.
    evento.preventDefault();

    // :checked selecciona únicamente las casillas marcadas.
    const seleccion = [];

    $('#intereses-grid input:checked').each(function () {
      seleccion.push($(this).val());
    });

    // El usuario debe elegir al menos una categoría.
    if (seleccion.length === 0) {
      $('#error-intereses').text('Selecciona al menos una categoría.');
      return;
    }

    // Actualizamos las preferencias y las guardamos como texto JSON.
    interesesParaTi = seleccion;

    localStorage.setItem(
      'horizonte_intereses',
      JSON.stringify(interesesParaTi)
    );

    mostrarNoticiasParaTi();
  });

  // Cada botón ejecuta directamente su función al pulsarlo.
  $('#editar-intereses').on('click', mostrarIntereses);
  $('#cancelar-intereses').on('click', mostrarNoticiasParaTi);
}
