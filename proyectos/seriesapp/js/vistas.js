// ======== pagina de series vistas (reto personal) ========
// decision: repetir url_imagenes aqui, porque esta pagina no carga catalogo.js (y no importarla, porque sin modulos no se puede)
const URL_IMAGENES = "https://image.tmdb.org/t/p/w342";

const contVistas = document.querySelector("#contenedor-vistas")
const resumenVistas = document.querySelector("#resumen-vistas")
const mensajeVacio = document.querySelector("#mensaje-vacio")


// decision: la misma estructura que renderizarfavoritos, porque hace lo mismo con otra lista (y no mezclar las dos paginas en un js, porque seria mas lioso)
function renderizarVistas() {
    const vistas = leerVistas()

    contVistas.innerHTML = "";

    if (vistas.length === 0) {
        resumenVistas.textContent = "";
        mensajeVacio.classList.remove("d-none")
        return;
    }
    mensajeVacio.classList.add("d-none")

    resumenVistas.textContent = `Has visto ${vistas.length} series`;

    vistas.forEach(({ id, name, poster_path, vote_average }) => {
        contVistas.innerHTML += `
        <li class="col-12 col-sm-6 col-md-4 col-lg-3">
            <article class="card h-100" data-id="${id}">
                <button type="button" class="btn-vista" aria-label="Quitar ${name} de vistas">
                    <span class="material-symbols-outlined">visibility</span>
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

// decision: delegacion en el contenedor, porque las tarjetas se repintan al quitar una (y no un listener por boton, porque se perderian)
contVistas.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-vista")
    if (boton === null) return
    const tarjeta = boton.closest(".card")
    const idSerie = Number(tarjeta.dataset.id)
    guardarVistas(leerVistas().filter(serie => serie.id !== idSerie))
    renderizarVistas()
})


renderizarVistas();
