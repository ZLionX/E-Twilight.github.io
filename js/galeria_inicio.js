document.addEventListener("DOMContentLoaded", () => {
    const caja = document.querySelector(".caja-galeria");

    if (!caja) {
        return;
    }

    const imagenes = [...caja.querySelectorAll("img")];
    const botones = [...caja.querySelectorAll(".boton-galeria")];
    const caption = caja.querySelector("p");
    const indicadores = document.querySelector(".galeria-indicadores");

    if (imagenes.length === 0 || botones.length !== 2 || !indicadores) {
        return;
    }

    let indiceActual = 0;

    indicadores.replaceChildren(
        ...imagenes.map(() => document.createElement("span"))
    );

    const puntos = [...indicadores.querySelectorAll("span")];

    const mostrarImagen = (indice) => {
        indiceActual = (indice + imagenes.length) % imagenes.length;

        imagenes.forEach((imagen, index) => {
            imagen.hidden = index !== indiceActual;
        });

        puntos.forEach((punto, index) => {
            punto.classList.toggle("activo", index === indiceActual);
        });

        if (caption) {
            caption.textContent =
                imagenes[indiceActual].dataset.caption ||
                imagenes[indiceActual].alt;
        }
    };

    botones[0].addEventListener("click", () => {
        mostrarImagen(indiceActual - 1);
    });

    botones[1].addEventListener("click", () => {
        mostrarImagen(indiceActual + 1);
    });

    mostrarImagen(0);
});
