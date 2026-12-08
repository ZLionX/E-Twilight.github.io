document.addEventListener("DOMContentLoaded", () => {
    const filtros = document.querySelectorAll('input[name="filtro-proyectos"]');
    const proyectos = document.querySelectorAll(".proyecto-card");

    if (filtros.length === 0 || proyectos.length === 0) {
        return;
    }

    filtros.forEach((filtro) => {
        filtro.addEventListener("change", () => {
            const categoria = filtro.id.replace("filtro-", "");
            const mostrarTodos = categoria === "todos";

            proyectos.forEach((proyecto) => {
                const categorias = (proyecto.dataset.categorias || "").split(/\s+/);
                proyecto.hidden = !mostrarTodos && !categorias.includes(categoria);
            });
        });
    });
});
