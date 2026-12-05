// 1. COMPONENTES COMPARTIDOS

function cargarCabecera() {
  //Busca en el HTML la etiqueta que tiene el id="site-header" y le mete dentro todo el código HTML que va entre paréntesis.
  $('#site-header').html(`
        <div class="cabecera-superior">
            <div class="container cabecera-contenido">

                <!-- Logotipo -->
                <a href="index.html" class="marca">
                    <span class="monograma">H</span>

                    <div>
                        <span class="marca-nombre">Horizonte</span>
                        <span class="marca-eslogan">
                            La actualidad financiera, sin ruido
                        </span>
                    </div>
                </a>

                <!-- Buscador -->
                <form class="buscador" role="search"
                      action="listado.html" method="get">

                    <input type="search"
                           name="q"
                           aria-label="Buscar noticias"
                           placeholder="Buscar noticias..."
                           required>

                    <button type="submit" aria-label="Buscar">
                        <svg width="20" height="20"
                             viewBox="0 0 24 24" fill="none"
                             stroke="currentColor"
                             stroke-width="1.8"
                             aria-hidden="true">
                            <circle cx="10.5" cy="10.5" r="6.5"/>
                            <path d="m16 16 5 5"/>
                        </svg>
                    </button>
                </form>

                <!-- Favoritos -->
                <a href="favoritos.html"
                   class="boton-icono"
                   title="Noticias guardadas"
                   aria-label="Noticias guardadas">

                    <svg width="20" height="20"
                         viewBox="0 0 24 24" fill="none"
                         stroke="currentColor"
                         stroke-width="1.8"
                         aria-hidden="true">
                        <path d="M6 3h12v18l-6-4-6 4z"/>
                    </svg>
                </a>

                <!-- Modo oscuro -->
                <button id="boton-tema"
                        class="boton-icono"
                        type="button"
                        aria-label="Activar modo oscuro">

                    <svg width="20" height="20"
                         viewBox="0 0 24 24" fill="none"
                         stroke="currentColor"
                         stroke-width="1.8"
                         aria-hidden="true">
                        <path d="M20 15.5A9 9 0 0 1
                                 8.5 4 9 9 0 1 0 20 15.5Z"/>
                    </svg>
                </button>

                <!-- Menú móvil -->
                <button id="boton-menu"
                        class="boton-icono d-lg-none"
                        type="button"
                        aria-label="Abrir menú"
                        aria-controls="menu-principal"
                        aria-expanded="false">
                    <svg width="22" height="22"
                         viewBox="0 0 24 24"
                         fill="none" stroke="currentColor"
                         stroke-width="2"
                         aria-hidden="true">
                        <path d="M3 6h18M3 12h18M3 18h18"/>
                    </svg>
                </button>

            </div>
        </div>

        <!-- Navegación -->
        <nav class="navegacion" id="menu-principal"
             aria-label="Navegación principal">

            <div class="container navegacion-contenido">

                <ul class="menu-categorias">
                    <li><a href="index.html">Inicio</a></li>
                    <li><a href="listado.html?categoria=mercados">Mercados</a></li>
                    <li><a href="listado.html?categoria=economia">Economía</a></li>
                    <li><a href="listado.html?categoria=geopolitica">Geopolítica</a></li>
                    <li><a href="listado.html?categoria=tecnologia">Tecnología e IA</a></li>
                    <li><a href="listado.html?categoria=startups">Startups</a></li>
                    <li><a href="para-ti.html">Para ti</a></li>
                </ul>

                <span id="fecha-actual"></span>

            </div>
        </nav>
    `);
}

// 2. FECHA ACTUAL

function mostrarFecha() {
  //Saca la fecha de hoy del sistema y la guarda en la variable fecha
  const fecha = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  $('#fecha-actual').text(fecha);
}

// 3. NAVEGACIÓN ACTIVA

function marcarPaginaActiva() {
  //Mira la URL para sacar el nombre de la página actual, o pone index.html si estás en el inicio.
  const pagina = window.location.pathname.split('/').pop() || 'index.html';
  //Junta el nombre de la página y la categoría de la URL en uno solo.
  const rutaActual = pagina + window.location.search;

  $('.menu-categorias a').each(function () {
    // Lee lo que hay dentro de href y comprueba si coincide con la página en la que estamos
    if ($(this).attr('href') === rutaActual) {
      $(this).addClass('activo');
      // leo el atributo y le anado page
      $(this).attr('aria-current', 'page');
    }
  });
}

// 4. EVENTOS DE LA CABECERA

function eventosCabecera() {
  // Menú responsive
  $('#boton-menu').on('click', function () {
    const abierto = $('#menu-principal')
      // Le añade la clase CSS 'activo' para destacarlo visualmente
      .toggleClass('menu-abierto')
      // Comprueba si al final tiene la clase 'menu-abierto' y guarda true o false
      .hasClass('menu-abierto');

    $(this).attr('aria-expanded', abierto);
    $(this).attr('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  // Reducir la cabecera al hacer scroll
  function actualizarCabecera() {
    $('#site-header').toggleClass(
      'cabecera-compacta',
      // Comprueba si has bajado más de 80 píxeles
      $(window).scrollTop() > 80
    );
  }
  // realiza actualizarCabecera cada vez que mueves el scroll
  $(window).on('scroll', actualizarCabecera);
  actualizarCabecera();
}

// 5. INICIALIZACIÓN  DE FUNCIONES
$(document).ready(function () {
  cargarCabecera();
  mostrarFecha();
  marcarPaginaActiva();
  eventosCabecera();
});
