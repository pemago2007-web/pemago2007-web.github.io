// decision: la clave va en el js, porque la app no tiene servidor (y no en un servidor, porque el proyecto no lo tiene)
const CLAVE_API = "38bd87953f3e0d9b07fe9b60d929433d";

// decision: template literal para la url, porque meto la clave desde su constante (y no escribirla a mano, porque costaria cambiarla)
// decision: la url sin el numero de pagina, porque se lo pongo al pedir cada pagina (y no tres urls, porque solo cambia ese numero)
const URL_API = `https://api.themoviedb.org/3/tv/popular?api_key=${CLAVE_API}&language=es-ES`;

// decision: otra url para los generos, porque es otro dato, el diccionario (y no sacarlos de las series, porque solo traen numeros)
const URL_GENEROS = `https://api.themoviedb.org/3/genre/tv/list?api_key=${CLAVE_API}&language=es-ES`;

// decision: otra url para buscar en todo tmdb, porque las populares solo son 60 (y no buscar solo entre las cargadas, porque no saldria casi nada)
const URL_BUSCAR = `https://api.themoviedb.org/3/search/tv?api_key=${CLAVE_API}&language=es-ES`;

const URL_IMAGENES = "https://image.tmdb.org/t/p/w342";

// decision: maximo 3 paginas, porque son 60 series y es suficiente (y no pedir todas, porque tmdb tiene cientos de paginas)
const PAGINAS_MAX = 3;

const CLAVE_FILTROS = "seriesapp-filtros";

// TMDB da algunos géneros en inglés aunque se pida español: esta es su traducción.
const TRADUCCIONES_GENEROS = {
    "Action & Adventure": "Acción y aventura",
    "Sci-Fi & Fantasy": "Ciencia ficción y fantasía",
    "Kids": "Infantil",
    "News": "Noticias",
    "Reality": "Reality",
    "Soap": "Telenovela",
    "Talk": "Entrevistas",
    "War & Politics": "Bélica y política"
};

// decision: un objeto estado, porque los datos estan en un solo sitio y se repinta desde ahi (y no guardarlos en el html, porque el html es solo el resultado)
const estado = {
    series: [],
    generos: [],
    busqueda: "",
    generoActivo: "todos",
    orden: "original",
    serieAbierta: null,
    pagina: 0,
    resultadosBusqueda: [],
    busquedaTMDB: ""
};

// decision: el temporizador fuera del estado, porque no es un dato de la app sino una espera (y no en estado, porque no se pinta)
let temporizadorBusqueda = null;



const contSeries = document.querySelector("#contenedor-series");
const listaGeneros = document.querySelector("#filtros-genero");
const indCarga = document.querySelector("#cargando");
const mensajeError = document.querySelector("#mensaje-error");
const buscador = document.querySelector("#buscador");
const selectOrden = document.querySelector("#orden")
const contadorResultados = document.querySelector("#contador-resultados")
const sinResultados = document.querySelector("#sin-resultados")
const botonLimpiar = document.querySelector("#boton-limpiar")
const botonMas = document.querySelector("#boton-mas")

// ELEMENTOS VENTANA
const ventanaTitulo = document.querySelector("#modal-titulo");
const ventanaCuerpo = document.querySelector("#modal-cuerpo");
// decision: la ventana modal de bootstrap, porque ya trae abrir, cerrar y escape (y no hacerla a mano, porque seria mucho mas codigo)
const ventanaSerie = new bootstrap.Modal(document.querySelector("#modal-serie"));
const ventanaBtnFav = document.querySelector("#modal-boton-favorito")
const ventanaBtnVista = document.querySelector("#modal-boton-vista")

// AVISO (toast de bootstrap)
// decision: el toast de bootstrap, porque ya aparece y desaparece solo (y no un alert(), porque para la pagina hasta que lo cierras)
const aviso = new bootstrap.Toast(document.querySelector("#aviso"), { delay: 2000 });
const avisoTexto = document.querySelector("#aviso-texto")


// ======== Las series que se ven ========
// decision: una funcion que diga si se ven resultados de tmdb, porque lo pregunto en varios sitios (y no repetir la condicion)
function usandoBusquedaTMDB() {
    return estado.busqueda !== "" && estado.busquedaTMDB === estado.busqueda;
}

// decision: una funcion que devuelve las visibles, porque renderizar solo pinta (y no filtrar dentro de renderizar, porque quedaria enorme)
// decision: filter para buscar, porque devuelve un array nuevo sin tocar estado.series (y no find, porque solo da una serie)
// decision: si ya han llegado los resultados de tmdb uso esos, porque ya vienen buscados (y no volver a filtrar por nombre, porque tmdb tambien busca por el titulo original)
// decision: number() al comparar el genero, porque el value del select es texto y genre_ids son numeros (y no comparar directo, porque "35" no es igual a 35)
// decision: sort sobre una copia con spread, porque sort es mutable (y no sort sobre estado.series, porque perderia el orden original de la api)
function obtenerVisibles() {
    let visibles;
    if (usandoBusquedaTMDB()) {
        visibles = estado.resultadosBusqueda;
    } else {
        visibles = estado.series.filter(serie => serie.name.toLowerCase().includes(estado.busqueda.toLowerCase()))
    }
    if (estado.generoActivo != "todos") {
        visibles = visibles.filter(serie => serie.genre_ids.includes(Number(estado.generoActivo)));
    }
    const copia = [...visibles];
    if (estado.orden === "nombre") {
        copia.sort((a, b) => a.name.localeCompare(b.name));
    } else if (estado.orden === "puntuacion") {
        copia.sort((a, b) => b.vote_average - a.vote_average);
    }
    return copia;
}

// decision: buscar primero en el catalogo y luego en los resultados de tmdb, porque la tarjeta puede venir de cualquiera de los dos (y no solo en estado.series, porque no encontraria las buscadas)
function buscarSerie(id) {
    const enCatalogo = estado.series.find((s) => s.id === id);
    if (enCatalogo) {
        return enCatalogo;
    }
    return estado.resultadosBusqueda.find((s) => s.id === id);
}


// ======== Traducir los números de género a nombres ========
// decision: una funcion aparte, porque la uso en las tarjetas y en la ventana (y no repetir el map con find en los dos sitios)
// decision: find, porque busca un solo genero por su id (y no filter, porque devuelve un array)
function traducirGeneros(idsGeneros) {
    return idsGeneros.map((idGenero) => {
        const genero = estado.generos.find((g) => g.id === idGenero);
        if (genero) {
            return TRADUCCIONES_GENEROS[genero.name] || genero.name;
        }
        return "Otro";
    });
}


// ======== Pintar las tarjetas ========
// decision: foreach con +=, porque solo recorro y pinto (y no map, porque no necesito un array nuevo)
// decision: desestructurar en el callback, porque uso id, name... directamente (y no serie.id, porque se repite serie todo el rato)
// decision: join para los generos, porque los junta en un texto con coma y espacio (y no meter el array, porque saldria sin espacios)
function renderizar() {
    const visibles = obtenerVisibles();
    contSeries.innerHTML = "";

    visibles.forEach(({ id, name, poster_path, vote_average, genre_ids }) => {
        const nombresGeneros = traducirGeneros(genre_ids);

        // decision: la marca de vista en una variable, porque solo sale si la serie esta vista (y no meter el if dentro del html)
        let marcaVista = "";
        if (esVista(id)) {
            marcaVista = `<span class="marca-vista" title="Ya la has visto"><span class="material-symbols-outlined">visibility</span></span>`;
        }

        contSeries.innerHTML += `
      <li class="col-12 col-sm-6 col-md-4 col-lg-3">
        <article class="card h-100" data-id="${id}">
          <button type="button" class="btn-favorito" aria-label="Marcar ${name} como favorita">
            <span class="material-symbols-outlined">favorite</span>
          </button>
          ${marcaVista}
          <img src="${URL_IMAGENES}${poster_path}" class="card-img-top" alt="Póster de ${name}">
          <div class="card-body d-flex flex-column gap-1">
            <span class="titulo fw-bold">${name}</span>
            <span class="genero">${nombresGeneros.join(", ")}</span>
            <span class="puntuacion">⭐ ${vote_average.toFixed(1)}</span>
          </div>
        </article>
      </li>
    `;
    });

    // decision: classlist para marcar el filtro activo, porque el estilo esta en el css (y no style desde el js, porque mezcla css y js)
    if (estado.generoActivo !== "todos") {
        listaGeneros.classList.add("filtro-activo");
    } else {
        listaGeneros.classList.remove("filtro-activo");
    }

    // decision: contador de resultados, porque el usuario ve cuantas quedan al buscar o filtrar (y no solo las tarjetas, porque no sabe si faltan)
    if (usandoBusquedaTMDB()) {
        contadorResultados.textContent = `${visibles.length} resultados en todo TMDB para "${estado.busqueda}"`;
    } else {
        contadorResultados.textContent = `Mostrando ${visibles.length} de ${estado.series.length} series`;
    }

    // decision: mensaje si no hay resultados, porque si no la pagina se queda en blanco y parece que ha fallado (y no dejarla vacia)
    if (estado.series.length > 0 && visibles.length === 0) {
        sinResultados.classList.remove("d-none");
    } else {
        sinResultados.classList.add("d-none");
    }

    // decision: el boton de cargar mas solo si quedan paginas y no estoy buscando en tmdb (y no siempre, porque no haria nada)
    if (estado.series.length > 0 && estado.pagina < PAGINAS_MAX && !usandoBusquedaTMDB()) {
        botonMas.classList.remove("d-none");
    } else {
        botonMas.classList.add("d-none");
    }

    // decision: number() con dataset.id, porque dataset siempre da texto (y no usarlo directo, porque no coincidiria con el id numerico)
    // decision: stoppropagation en el corazon, porque si no el clic sube a la tarjeta y abre la ventana (y no quitar la delegacion, porque la necesito para abrir la ventana)
    contSeries.querySelectorAll(".btn-favorito").forEach((corazon) => {
        const fav = corazon.closest(".card")
        const idFav = Number(fav.dataset.id)
        if (esFavorita(idFav)) {
            corazon.classList.add("activo")
        } else {
            corazon.classList.remove("activo")
        }

        corazon.addEventListener("click", (e) => {
            e.stopPropagation()
            const findId = buscarSerie(idFav)
            alternarFavoritos(findId)
        })
    });

}


// ======== Aviso ========
function mostrarAviso(texto) {
    avisoTexto.textContent = texto;
    aviso.show();
}


// ======== Ventana de detalle ========
// Rellena la ventana con los datos de una serie y la abre.
// decision: guardar la serie abierta en el estado, porque el boton de la ventana necesita saber cual es (y no buscarla otra vez, porque ya la tengo)
function abrirVentana(serie) {
    estado.serieAbierta = serie;
    ventanaTitulo.textContent = serie.name;

    // Si TMDB no tiene fecha o resumen, el || pone un texto de reserva
    ventanaCuerpo.innerHTML = `
      <div class="row g-4">
        <div class="col-12 col-md-4">
          <img src="${URL_IMAGENES}${serie.poster_path}" class="img-fluid rounded" alt="Póster de ${serie.name}">
        </div>
        <div class="col-12 col-md-8">
          <p class="mb-2"><strong>Géneros:</strong> ${traducirGeneros(serie.genre_ids).join(", ")}</p>
          <p class="mb-2"><strong>Puntuación:</strong> ⭐ ${serie.vote_average.toFixed(1)} / 10</p>
          <p class="mb-3"><strong>Estreno:</strong> ${serie.first_air_date || "Fecha desconocida"}</p>
          <p class="mb-0">${serie.overview || "No hay resumen disponible en español."}</p>
        </div>
      </div>
    `;


    botonVentana();
    botonVista();
    ventanaSerie.show();
}

// decision: una funcion para el texto del boton, porque lo cambio al abrir y al pulsar (y no repetir el if dos veces)
function botonVentana() {
    if (esFavorita(estado.serieAbierta.id)) {
        ventanaBtnFav.textContent = "Quitar de favoritas";
    } else {
        ventanaBtnFav.textContent = "Añadir a favoritas";
    }
}

// decision: filter para quitar y spread para meter, porque no modifican el array leido (y no splice o push, porque cambian el original)
// decision: guardar tambien los nombres de los generos, porque la pagina de favoritos no tiene el diccionario para las estadisticas (y no pedirlo otra vez a la api)
function alternarFavoritos(serie) {
    const favoritos = leerFavoritos();
    if (esFavorita(serie.id)) {
        guardarFavoritos(favoritos.filter((f) => f.id !== serie.id));
        mostrarAviso(`"${serie.name}" quitada de favoritas`);
    } else {
        guardarFavoritos([...favoritos, { ...serie, generos: traducirGeneros(serie.genre_ids) }])
        mostrarAviso(`"${serie.name}" añadida a favoritas`);
    }
    renderizar()
}


// ======== series vistas (reto personal) ========
// decision: el boton de vista en la ventana, porque en la tarjeta ya esta el corazon (y no otro boton en la tarjeta, porque se llenaria)
function botonVista() {
    if (esVista(estado.serieAbierta.id)) {
        ventanaBtnVista.textContent = "Quitar de vistas";
    } else {
        ventanaBtnVista.textContent = "Marcar como vista";
    }
}

// decision: repintar al marcar como vista, porque la tarjeta enseña el ojo de vista (y no dejarla igual, porque no se veria el cambio)
function alternarVistas(serie) {
    const vistas = leerVistas();
    if (esVista(serie.id)) {
        guardarVistas(vistas.filter((v) => v.id !== serie.id));
        mostrarAviso(`"${serie.name}" quitada de vistas`);
    } else {
        guardarVistas([...vistas, serie])
        mostrarAviso(`"${serie.name}" marcada como vista`);
    }
    renderizar()
}


// ======== Recordar el filtro y el orden ========
// decision: guardar solo el genero y el orden, porque son preferencias (y no la busqueda, porque al volver no sabrias por que salen tan pocas)
function guardarFiltros() {
    localStorage.setItem(CLAVE_FILTROS, JSON.stringify({ generoActivo: estado.generoActivo, orden: estado.orden }));
}

// decision: desestructurar lo guardado, porque saco los dos datos en una linea (y no filtros.generoActivo y filtros.orden por separado)
function recuperarFiltros() {
    const guardado = localStorage.getItem(CLAVE_FILTROS);
    if (guardado === null) {
        return;
    }
    const { generoActivo, orden } = JSON.parse(guardado);
    estado.generoActivo = generoActivo;
    estado.orden = orden;
    listaGeneros.value = generoActivo;
    selectOrden.value = orden;
}

// decision: una funcion para dejar todo como al principio, porque la usan el boton limpiar y escape (y no repetir las lineas)
function limpiarBusqueda() {
    clearTimeout(temporizadorBusqueda);
    estado.busqueda = "";
    estado.busquedaTMDB = "";
    estado.resultadosBusqueda = [];
    buscador.value = "";
}


// ======== Pedir las series a la API ========
// decision: una funcion que pide una pagina, porque la uso al cargar y en el boton de cargar mas (y no repetir el fetch)
// decision: quitar las repetidas con some, porque tmdb a veces repite una serie entre paginas (y no meterlas todas, porque saldria dos veces)
async function pedirPagina(numero) {
    const respuesta = await fetch(`${URL_API}&page=${numero}`);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    const nuevas = datos.results.filter((nueva) => !estado.series.some((s) => s.id === nueva.id));
    estado.series = [...estado.series, ...nuevas];
    estado.pagina = numero;
}

// decision: async/await, porque se lee de arriba abajo (y no .then(), porque al encadenar cuesta mas seguirlo)
// decision: primero los generos y luego las series, porque al pintar ya hace falta el diccionario (y no pedirlos a la vez, porque no se sabe cual llega antes)
// decision: try/catch, porque si falla aviso en la pagina (y no dejarlo solo en la consola, porque el usuario no se entera)
// decision: comprobar respuesta.ok, porque fetch no salta al catch con un 404 o un 401 (y no fiarse solo del catch, porque solo salta sin red)
// decision: ocultar el spinner en finally, porque se ejecuta vaya bien o mal (y no al final del try, porque si falla se quedaria girando)
async function cargarSeries() {
    indCarga.classList.remove("d-none");

    try {
        const respuestaGeneros = await fetch(URL_GENEROS);
        if (!respuestaGeneros.ok) {
            throw new Error(`Error ${respuestaGeneros.status}`);
        }
        const datosGeneros = await respuestaGeneros.json();
        estado.generos = datosGeneros.genres;
        await pedirPagina(1);
        renderizar();
    } catch (error) {
        mensajeError.textContent = "No hemos podido conectar con el catálogo. Revisa tu conexión a internet y vuelve a intentarlo.";
        mensajeError.classList.remove("d-none");
    } finally {
        indCarga.classList.add("d-none");
    }

}

// decision: comprobar que el termino sigue siendo el buscado, porque una respuesta vieja puede llegar tarde (y no pintarla siempre, porque pisaria la busqueda nueva)
// decision: quitar las series sin poster, porque en la busqueda vienen muchas sin imagen (y no pintarlas, porque saldria la imagen rota)
// decision: si falla no enseño error, porque se siguen viendo las series cargadas que coinciden (y no la caja roja, porque la app sigue funcionando)
async function buscarEnTMDB(termino) {
    try {
        const respuesta = await fetch(`${URL_BUSCAR}&query=${encodeURIComponent(termino)}`);
        if (!respuesta.ok) {
            throw new Error(`Error ${respuesta.status}`);
        }
        const datos = await respuesta.json();
        if (termino !== estado.busqueda) {
            return;
        }
        estado.resultadosBusqueda = datos.results.filter((serie) => serie.poster_path);
        estado.busquedaTMDB = termino;
        renderizar();
    } catch (error) {
        estado.busquedaTMDB = "";
    }
}


// decision: evento input, porque salta con cada letra, al borrar o al pegar (y no change, porque solo salta al salir del buscador)
// decision: esperar medio segundo antes de buscar en tmdb, porque asi no hago una peticion por cada letra (y no buscar al momento, porque serian muchas peticiones)
buscador.addEventListener("input", (e) => {
    estado.busqueda = e.target.value
    renderizar()
    clearTimeout(temporizadorBusqueda)
    if (estado.busqueda.length >= 2) {
        temporizadorBusqueda = setTimeout(() => buscarEnTMDB(estado.busqueda), 500)
    }
})

// decision: keydown para escape, porque es un evento de teclado que salta al pulsar (y no keyup, porque espera a soltar la tecla)
buscador.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        limpiarBusqueda()
        renderizar()
    }
})

// decision: change en los desplegables, porque salta al elegir una opcion (y no click, porque salta tambien al abrirlo)
listaGeneros.addEventListener("change", (e) => {
    estado.generoActivo = e.target.value
    guardarFiltros()
    renderizar()

})

selectOrden.addEventListener("change", (e) => {
    estado.orden = e.target.value;
    guardarFiltros()
    renderizar()
})

botonLimpiar.addEventListener("click", (e) => {
    limpiarBusqueda()
    estado.generoActivo = "todos";
    estado.orden = "original";
    listaGeneros.value = "todos";
    selectOrden.value = "original";
    guardarFiltros()
    renderizar()
})

// decision: desactivar el boton mientras carga, porque si lo pulsas dos veces pediria dos paginas (y no dejarlo activo)
botonMas.addEventListener("click", async (e) => {
    botonMas.disabled = true;
    botonMas.textContent = "Cargando...";
    try {
        await pedirPagina(estado.pagina + 1);
        renderizar();
    } catch (error) {
        mostrarAviso("No se han podido cargar más series. Inténtalo otra vez.");
    } finally {
        botonMas.disabled = false;
        botonMas.textContent = "Cargar más series";
    }
})

// decision: delegacion en el contenedor con closest, porque las tarjetas se borran y se crean al repintar (y no un listener por tarjeta, porque se perderian)
contSeries.addEventListener("click", (e) => {
    const tarjeta = e.target.closest(".card")
    if (tarjeta === null) return;
    const idSerie = Number(tarjeta.dataset.id)
    const serie = buscarSerie(idSerie);
    abrirVentana(serie);
})

// decision: reutilizar alternarfavoritos, porque el corazon y este boton hacen lo mismo (y no repetir el codigo)
ventanaBtnFav.addEventListener("click", (e) => {
    alternarFavoritos(estado.serieAbierta)
    botonVentana()

})

ventanaBtnVista.addEventListener("click", (e) => {
    alternarVistas(estado.serieAbierta)
    botonVista()
})

recuperarFiltros();
cargarSeries();
