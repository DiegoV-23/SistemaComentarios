const formulario = document.getElementById("form-comentario");
const alerta = document.getElementById("alerta-mensaje");

// Permite mostrar nuestras validaciones en alerta-mensaje.
formulario.noValidate = true;

function mostrarAviso(mensaje, tipo) {
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;
    alerta.setAttribute("role", "alert");
}

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    if (!nombre || !mensaje) {
        mostrarAviso("Completa el nombre y el comentario.", "warning");
        return;
    }

    const boton = formulario.querySelector('button[type="submit"]');
    boton.disabled = true;
    mostrarAviso("Enviando comentario...", "info");

    const datos = new FormData();
    datos.append("nombre", nombre);
    datos.append("mensaje", mensaje);

    try {
        const respuesta = await fetch("api/comentarios.php", {
            method: "POST",
            body: datos
        });

        if (!respuesta.ok) {
            throw new Error("El servidor no pudo procesar el comentario.");
        }

        const resultado = await respuesta.json();

        if (resultado.success !== true) {
            throw new Error(
                resultado.message || "No se pudo guardar el comentario."
            );
        }
    } catch (error) {
        mostrarAviso(error.message, "danger");
        return;
    } finally {
        boton.disabled = false;
    }

    formulario.reset();
    mostrarAviso("Comentario guardado correctamente.", "success");

    if (typeof window.cargarComentarios === "function") {
        window.cargarComentarios();
    }
});