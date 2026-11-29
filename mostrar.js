const RUTA_API = "api/comentarios.php";
const COLORES_AVATAR = ["#1769aa", "#2f855a", "#b7791f", "#c53030", "#6b46c1", "#2c7a7b"];

async function cargarComentarios() {
    const lista = document.getElementById("lista-comentarios");

    if (lista.childElementCount === 0) {
        lista.replaceChildren(crearAvisoLista("Cargando comentarios..."));
    }
    lista.setAttribute("aria-busy", "true");

    try {
        const respuesta = await fetch(RUTA_API, { cache: "no-store" });

        if (!respuesta.ok) {
            throw new Error("El servidor respondió con el código " + respuesta.status);
        }

        const comentarios = await respuesta.json();

        if (!Array.isArray(comentarios)) {
            throw new Error("La API no devolvió una lista de comentarios.");
        }

        if (comentarios.length === 0) {
            lista.replaceChildren(
                crearAvisoLista("Todavía no hay comentarios. ¡Sé el primero en escribir uno!")
            );
            return;
        }

        lista.replaceChildren(...comentarios.map(crearTarjeta));
    } catch (error) {
        console.error("No se pudieron cargar los comentarios:", error);
        lista.replaceChildren(
            crearAvisoLista("No pudimos cargar los comentarios. Intenta recargar la página.", true)
        );
    } finally {
        lista.removeAttribute("aria-busy");
    }
}

function crearTarjeta(comentario) {
    const nombre = decodificarTexto(comentario.nombre);
    const mensaje = decodificarTexto(comentario.mensaje);

    const tarjeta = document.createElement("article");
    tarjeta.className = "card tarjeta-comentario";
    tarjeta.innerHTML = `
        <div class="card-body">
            <header class="d-flex align-items-center gap-3 mb-3">
                <span class="avatar" aria-hidden="true"></span>
                <div class="tarjeta-autor">
                    <h3 class="tarjeta-nombre"></h3>
                    <small class="tarjeta-fecha"></small>
                </div>
            </header>
            <p class="tarjeta-mensaje"></p>
        </div>
    `;

    const avatar = tarjeta.querySelector(".avatar");
    avatar.textContent = ([...nombre][0] || "?").toUpperCase();
    avatar.style.background = colorDelAvatar(nombre);

    tarjeta.querySelector(".tarjeta-nombre").textContent = nombre;
    tarjeta.querySelector(".tarjeta-fecha").textContent = comentario.fecha;
    tarjeta.querySelector(".tarjeta-mensaje").textContent = mensaje;

    return tarjeta;
}

function decodificarTexto(texto) {
    const area = document.createElement("textarea");
    area.innerHTML = String(texto ?? "");
    return area.value;
}

function colorDelAvatar(nombre) {
    let suma = 0;
    for (const letra of nombre) {
        suma += letra.codePointAt(0);
    }
    return COLORES_AVATAR[suma % COLORES_AVATAR.length];
}

function crearAvisoLista(texto, esError = false) {
    const aviso = document.createElement("p");
    aviso.className = esError ? "lista-aviso lista-error" : "lista-aviso";
    aviso.textContent = texto;
    return aviso;
}

document.addEventListener("DOMContentLoaded", cargarComentarios);
