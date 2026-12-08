const SUPABASE_URL = "https://tnwziijtpylmosinkggy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bp53PyMw6zK-abdCKj-RtA_ItYU9CkO";
const COMMENTS_ENDPOINT = `${SUPABASE_URL}/rest/v1/comentarios`;
const REPLIES_ENDPOINT = `${SUPABASE_URL}/rest/v1/respuestas`;

const form = document.getElementById("formulario-publicacion");
const nicknameInput = document.getElementById("apodo-publicacion");
const categoryInput = document.getElementById("tipo-publicacion");
const messageInput = document.getElementById("texto-publicacion");
const characterCounter = document.getElementById("contador-publicacion");
const submitButton = form?.querySelector('button[type="submit"]');
const postsContainer = document.getElementById("publicaciones");
const emptyMessage = document.getElementById("publicaciones-vacias");
const statusMessage = document.getElementById("estado-publicacion");
const replyTargets = new Map();

if (
    !(form instanceof HTMLFormElement) ||
    !(nicknameInput instanceof HTMLInputElement) ||
    !(categoryInput instanceof HTMLSelectElement) ||
    !(messageInput instanceof HTMLTextAreaElement) ||
    !(characterCounter instanceof HTMLElement) ||
    !(submitButton instanceof HTMLButtonElement) ||
    !(postsContainer instanceof HTMLElement) ||
    !(emptyMessage instanceof HTMLElement) ||
    !(statusMessage instanceof HTMLElement)
) {
    throw new Error("No se encontraron todos los elementos necesarios para publicar en Comunidad.");
}

function updateComposer(){
    const characters = messageInput.value.length;
    characterCounter.textContent = `${characters} / ${messageInput.maxLength}`;
    submitButton.disabled = messageInput.value.trim().length === 0;
    messageInput.setCustomValidity("");
}

function createActionButton(label, className){
    const button = document.createElement("button");
    button.type = "button";
    button.className = `publicacion-accion ${className}`;
    button.textContent = label;
    return button;
}

function formatDate(value){
    const date = new Date(value);
    return {
        dateTime: date.toISOString(),
        label: new Intl.DateTimeFormat("es", {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(date)
    };
}

function createReplyItem(reply){
    const item = document.createElement("article");
    item.className = "respuesta";

    const header = document.createElement("div");
    header.className = "respuesta-encabezado";

    const author = document.createElement("strong");
    author.textContent = reply.apodo;

    const time = document.createElement("time");
    const date = formatDate(reply.created_at);
    time.dateTime = date.dateTime;
    time.textContent = date.label;

    const message = document.createElement("p");
    message.textContent = reply.contenido;

    header.append(author, time);
    item.append(header, message);
    return item;
}

function updateReplyCount(target){
    if (
        !(target?.replyList instanceof HTMLElement) ||
        !(target.toggleButton instanceof HTMLButtonElement)
    ) {
        throw new Error("No se encontraron los elementos de respuestas de esta publicación.");
    }

    const count = target.replyList.childElementCount;
    target.toggleButton.textContent = `💬 ${count} ${count === 1 ? "respuesta" : "respuestas"}`;
}

function createPost(comment){
    const post = document.createElement("article");
    post.className = "publicacion";

    const header = document.createElement("header");
    header.className = "publicacion-encabezado";

    const avatar = document.createElement("span");
    avatar.className = "publicacion-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = Array.from(comment.apodo)[0].toLocaleUpperCase("es");

    const author = document.createElement("div");
    author.className = "publicacion-autor";

    const authorName = document.createElement("strong");
    authorName.textContent = comment.apodo;

    const time = document.createElement("time");
    const date = formatDate(comment.created_at);
    time.dateTime = date.dateTime;
    time.textContent = date.label;

    author.append(authorName, time);

    const categoryLabel = document.createElement("span");
    categoryLabel.className = "publicacion-tipo";
    categoryLabel.textContent = comment.tipo;

    header.append(avatar, author, categoryLabel);

    const messageText = document.createElement("p");
    messageText.className = "publicacion-texto";
    messageText.textContent = comment.contenido;

    const actions = document.createElement("div");
    actions.className = "publicacion-acciones";

    const likeButton = createActionButton("♡ 0", "publicacion-me-gusta");
    likeButton.setAttribute("aria-pressed", "false");
    likeButton.setAttribute("aria-label", "Me gusta");
    likeButton.addEventListener("click", () => {
        const liked = likeButton.getAttribute("aria-pressed") === "true";
        likeButton.setAttribute("aria-pressed", String(!liked));
        likeButton.textContent = liked ? "♡ 0" : "♥ 1";
        likeButton.setAttribute("aria-label", liked ? "Me gusta" : "Quitar me gusta");
    });

    const panelId = `respuestas-${comment.id}`;
    const replyToggle = createActionButton("💬 0 respuestas", "publicacion-responder");
    replyToggle.setAttribute("aria-expanded", "false");
    replyToggle.setAttribute("aria-controls", panelId);

    const replyPanel = document.createElement("section");
    replyPanel.className = "respuestas-panel";
    replyPanel.id = panelId;
    replyPanel.hidden = true;

    const replyList = document.createElement("div");
    replyList.className = "respuestas-lista";
    replyList.setAttribute("aria-live", "polite");

    const replyForm = document.createElement("form");
    replyForm.className = "respuesta-formulario";

    const replyNickname = document.createElement("input");
    replyNickname.name = "apodo";
    replyNickname.type = "text";
    replyNickname.maxLength = 24;
    replyNickname.placeholder = "Tu apodo (opcional)";
    replyNickname.autocomplete = "nickname";
    replyNickname.setAttribute("aria-label", "Tu apodo para la respuesta");

    const replyMessage = document.createElement("textarea");
    replyMessage.name = "contenido";
    replyMessage.maxLength = 600;
    replyMessage.placeholder = "Escribe una respuesta...";
    replyMessage.required = true;
    replyMessage.setAttribute("aria-label", "Escribe una respuesta");

    const replyFooter = document.createElement("div");
    replyFooter.className = "respuesta-pie";

    const replyStatus = document.createElement("p");
    replyStatus.className = "respuesta-estado";
    replyStatus.setAttribute("role", "status");
    replyStatus.setAttribute("aria-live", "polite");

    const replySubmit = document.createElement("button");
    replySubmit.className = "respuesta-boton";
    replySubmit.type = "submit";
    replySubmit.textContent = "Responder";
    replySubmit.disabled = true;

    replyFooter.append(replyStatus, replySubmit);
    replyForm.append(replyNickname, replyMessage, replyFooter);
    replyPanel.append(replyList, replyForm);
    actions.append(likeButton, replyToggle);
    post.append(header, messageText, actions, replyPanel);

    const target = {
        replyList,
        toggleButton: replyToggle,
        replyForm,
        replyNickname,
        replyMessage,
        replyStatus,
        replySubmit
    };
    replyTargets.set(String(comment.id), target);

    replyToggle.addEventListener("click", () => {
        const isExpanded = replyToggle.getAttribute("aria-expanded") === "true";
        replyToggle.setAttribute("aria-expanded", String(!isExpanded));
        replyPanel.hidden = isExpanded;
        if (!isExpanded) {
            replyMessage.focus();
        }
    });

    replyMessage.addEventListener("input", () => {
        replyMessage.setCustomValidity("");
        replySubmit.disabled = replyMessage.value.trim().length === 0;
    });

    replyForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const content = replyMessage.value.trim();
        if (!content) {
            replyMessage.setCustomValidity("Escribe algo antes de responder.");
            replyMessage.reportValidity();
            return;
        }

        const nickname = replyNickname.value.trim() || "Anónimo";
        replySubmit.disabled = true;
        replySubmit.textContent = "Enviando...";
        replyStatus.textContent = "";

        try {
            const response = await fetch(REPLIES_ENDPOINT, {
                method: "POST",
                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                    "Content-Type": "application/json",
                    Prefer: "return=minimal"
                },
                body: JSON.stringify({
                    comentario_id: comment.id,
                    apodo: nickname,
                    contenido: content
                })
            });

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            target.replyList.append(createReplyItem({
                apodo: nickname,
                contenido: content,
                created_at: new Date().toISOString()
            }));
            updateReplyCount(target);
            replyForm.reset();
            replyStatus.textContent = "Tu respuesta se guardó correctamente.";
        } catch (error) {
            replyStatus.textContent = `No se pudo guardar la respuesta. ${error instanceof Error ? error.message : "Error desconocido."}`;
        } finally {
            replySubmit.textContent = "Responder";
            replySubmit.disabled = replyMessage.value.trim().length === 0;
        }
    });

    return post;
}

function isValidId(value){
    return (
        (typeof value === "number" && Number.isSafeInteger(value)) ||
        (typeof value === "string" && /^\d+$/.test(value))
    );
}

function isCommentRow(value){
    return (
        typeof value === "object" &&
        value !== null &&
        isValidId(value.id) &&
        typeof value.apodo === "string" &&
        typeof value.tipo === "string" &&
        typeof value.contenido === "string" &&
        typeof value.created_at === "string" &&
        !Number.isNaN(Date.parse(value.created_at))
    );
}

function isReplyRow(value){
    return (
        typeof value === "object" &&
        value !== null &&
        isValidId(value.comentario_id) &&
        typeof value.apodo === "string" &&
        typeof value.contenido === "string" &&
        typeof value.created_at === "string" &&
        !Number.isNaN(Date.parse(value.created_at))
    );
}

async function getResponseError(response){
    const details = await response.text();
    return `Supabase respondió ${response.status}${details ? `: ${details}` : "."}`;
}

async function loadComments(){
    const url = new URL(COMMENTS_ENDPOINT);
    url.search = new URLSearchParams({
        select: "id,apodo,tipo,contenido,created_at",
        order: "created_at.desc"
    }).toString();

    const response = await fetch(url, {
        headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
        }
    });

    if (!response.ok) {
        throw new Error(await getResponseError(response));
    }

    const comments = await response.json();
    if (!Array.isArray(comments) || !comments.every(isCommentRow)) {
        throw new Error("Supabase devolvió publicaciones con un formato inesperado.");
    }

    for (const comment of comments) {
        postsContainer.append(createPost(comment));
    }
    emptyMessage.hidden = comments.length > 0;

    if (comments.length === 0) {
        return;
    }

    const repliesUrl = new URL(REPLIES_ENDPOINT);
    repliesUrl.search = new URLSearchParams({
        select: "comentario_id,apodo,contenido,created_at",
        comentario_id: `in.(${comments.map((comment) => comment.id).join(",")})`,
        order: "created_at.asc"
    }).toString();

    try {
        const repliesResponse = await fetch(repliesUrl, {
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
            }
        });

        if (!repliesResponse.ok) {
            throw new Error(await getResponseError(repliesResponse));
        }

        const replies = await repliesResponse.json();
        if (!Array.isArray(replies) || !replies.every(isReplyRow)) {
            throw new Error("Supabase devolvió respuestas con un formato inesperado.");
        }

        for (const reply of replies) {
            const target = replyTargets.get(String(reply.comentario_id));
            if (target) {
                target.replyList.append(createReplyItem(reply));
                updateReplyCount(target);
            }
        }
    } catch (error) {
        statusMessage.textContent = `Las publicaciones cargaron, pero no se pudieron cargar las respuestas. ${error instanceof Error ? error.message : "Error desconocido."}`;
    }
}

messageInput.addEventListener("input", updateComposer);

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = messageInput.value.trim();
    if (!message) {
        messageInput.setCustomValidity("Escribe algo antes de publicar.");
        messageInput.reportValidity();
        return;
    }

    const nickname = nicknameInput.value.trim() || "Anónimo";
    const category = categoryInput.value;
    const createdAt = new Date().toISOString();
    submitButton.disabled = true;
    submitButton.textContent = "Publicando...";
    statusMessage.textContent = "";

    try {
        const response = await fetch(COMMENTS_ENDPOINT, {
            method: "POST",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },
            body: JSON.stringify({
                apodo: nickname,
                tipo: category,
                contenido: message
            })
        });

        if (!response.ok) {
            throw new Error(await getResponseError(response));
        }

        const insertedComments = await response.json();
        if (!Array.isArray(insertedComments) || !isCommentRow(insertedComments[0])) {
            throw new Error("Supabase guardó la publicación, pero no devolvió sus datos. Recarga la página para verla.");
        }

        postsContainer.prepend(createPost(insertedComments[0]));
        emptyMessage.hidden = true;
        form.reset();
        statusMessage.textContent = "Tu publicación se guardó correctamente.";
        updateComposer();
    } catch (error) {
        statusMessage.textContent = `No se pudo guardar la publicación. ${error instanceof Error ? error.message : "Error desconocido."}`;
    } finally {
        submitButton.textContent = "Publicar";
        updateComposer();
    }
});

updateComposer();
loadComments().catch((error) => {
    emptyMessage.textContent = "No se pudieron cargar las publicaciones.";
    statusMessage.textContent = `Error al cargar las publicaciones. ${error instanceof Error ? error.message : "Error desconocido."}`;
});
