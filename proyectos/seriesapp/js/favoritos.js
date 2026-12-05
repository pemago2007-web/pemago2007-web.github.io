// decision: repetir url_imagenes aqui, porque esta pagina no carga catalogo.js (y no importarla, porque sin modulos no se puede)
const URL_IMAGENES = "https://image.tmdb.org/t/p/w342";

const contFavoritos = document.querySelector("#contenedor-favoritos")
const resumenFavoritos = document.querySelector("#resumen-favoritos")
const mensajeVacio = document.querySelector("#mensaje-vacio")
const estadisticasGeneros = document.querySelector("#estadisticas-generos")


// ======== estadisticas por genero ========
// decision: reduce para contar, porque convierte la lista de favoritas en un objeto { genero: cuantas } (y no un for con contadores sueltos)
// decision: serie.generos || [], porque las favoritas guardadas antes no tienen los nombres (y no fallar, porque generos seria undefined)
// decision: sort sobre object.entries, porque es un array nuevo y no toca las favoritas (y no ordenar el objeto, porque los objetos no se ordenan)
function pintarEstadisticas(favoritas) {
    const conteo = favoritas.reduce((acumulador, serie) => {
        (serie.generos || []).forEach((genero) => {
            acumulador[genero] = (acumulador[genero] || 0) + 1;
        });
        return acumulador;
    }, {});

    estadisticasGeneros.innerHTML = "";
    Object.entries(conteo)
        .sort((a, b) => b[1] - a[1])
        .forEach(([genero, numero]) => {
            estadisticasGeneros.innerHTML += `<span class="pastilla-genero">${genero} · ${numero}</span>`;
        });
}


function renderizarFavoritos() {
    const readFavs = leerFavoritos()

    contFavoritos.innerHTML = "";

    // decision: return si no hay favoritas, porque no hay nada que pintar ni media que calcular (y no un else enorme, porque se lee peor)
    if (readFavs.length === 0) {
        resumenFavoritos.textContent = "";
        estadisticasGeneros.innerHTML = "";
        mensajeVacio.classList.remove("d-none")
        return;
    }
    mensajeVacio.classList.add("d-none")

    // decision: reduce para sumar las notas, porque junta todo el array en un numero (y no un for con contador, porque es mas largo)
    const suma = readFavs.reduce((acumulador, serie) => acumulador + serie.vote_average, 0);
    const media = suma / readFavs.length

    resumenFavoritos.textContent = `Tienes ${readFavs.length} series favoritas · Puntuación media: ⭐ ${media.toFixed(1)}`;

    pintarEstadisticas(readFavs);

    readFavs.forEach(({ id, name, poster_path, vote_average }) => {

        contFavoritos.innerHTML += `
        <li class="col-12 col-sm-6 col-md-4 col-lg-3">
            <article class="card h-100" data-id="${id}">
                <button type="button" class="btn-favorito activo" aria-label="Quitar ${name} como favorita">
                    <span class="material-symbols-outlined">favorite</span>
                </button>
                <img src="${URL_IMAGENES}${poster_path}" class="card-img-top" alt="Póster de ${name}">
                <div class="card-body d-flex flex-column gap-1">
                    <span class="titulo fw-bold">${name}</span>
                    <span class="puntuacion">⭐ ${vote_average.toFixed(1)}</span>
                </div>
            </article>
        </li>
    `;
    });

}

// decision: delegacion en el contenedor, porque las tarjetas se repintan al quitar una (y no un listener por corazon, porque se perderian)
// decision: filter para quitar, porque devuelve la lista sin esa serie (y no splice, porque hay que buscar la posicion y cambia el original)
contFavoritos.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-favorito")     
    if (boton === null) return
    const tarjeta = boton.closest(".card")
    const idSerie = Number(tarjeta.dataset.id)
    guardarFavoritos(leerFavoritos().filter(serie => serie.id !== idSerie))
    renderizarFavoritos()
})


renderizarFavoritos();
