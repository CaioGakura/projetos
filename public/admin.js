
const $ = id => document.getElementById(id);

let editing = null;
let products = [];
let repoConfig = {};

async function api(url, options = {}) {

  const r = await fetch(url, {
    credentials: "same-origin",
    ...options
  });

  const d = await r.json().catch(() => ({}));

  if (r.status === 401) showLogin();

  if (!r.ok) {
    throw Error(d.error || "Erro na solicitação.");
  }

  return d;
}

function showLogin() {
  $("login").classList.remove("hide");
  $("dashboard").classList.add("hide");
  $("logout").classList.add("hide");
}

function showPanel() {
  $("login").classList.add("hide");
  $("dashboard").classList.remove("hide");
  $("logout").classList.remove("hide");
}

function msg(id, text) {
  $(id).textContent = text;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[c]));
}

async function init() {
  repoConfig = await api("/api/config");
}

// LOGIN

$("login-form").addEventListener("submit", async e => {

  e.preventDefault();

  msg("login-msg", "Verificando...");

  try {

    await api("/api/login", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        password: $("password").value
      })
    });

    $("login-form").reset();

    showPanel();

    await load();

  } catch (e) {

    msg("login-msg", e.message);

  }

});

// SAIR

$("logout").addEventListener("click", async () => {

  try {
    await api("/api/logout", {
      method: "POST"
    });
  } catch (e) {}

  showLogin();

});

// CARREGAR PRODUTOS

async function load() {

  $("products").innerHTML =
    '<p class="empty">Carregando...</p>';

  try {

    products = await api("/api/products");

    render();

  } catch (e) {

    $("products").innerHTML =
      `<p class="empty">${escapeHtml(e.message)}</p>`;

  }

}

// MOSTRAR PRODUTOS

function render() {

  if (!products.length) {

    $("products").innerHTML =
      '<p class="empty">Nenhum produto cadastrado ainda.</p>';

    return;
  }

  $("products").innerHTML = "";

  products.forEach(p => {

    const item = document.createElement("article");

    item.className = "item";

    if (p.imagem) {

      const img = document.createElement("img");

      img.src =
        `https://raw.githubusercontent.com/${repoConfig.owner}/${repoConfig.repo}/${repoConfig.branch}/${p.imagem.split("/").map(encodeURIComponent).join("/")}`;

      img.alt = p.nome;

      item.append(img);

    } else {

      const ph = document.createElement("div");

      ph.className = "placeholder";

      ph.textContent = "＋";

      item.append(ph);

    }

    const info = document.createElement("div");

    info.className = "info";

    const title = document.createElement("strong");

    title.textContent = p.nome;

    const a = document.createElement("a");

    a.href = p.link;

    a.target = "_blank";

    a.rel = "noopener";

    a.textContent = p.link;

    info.append(title, a);

    const actions = document.createElement("div");

    actions.className = "item-actions";

    const edit = document.createElement("button");

    edit.textContent = "Editar";

    edit.onclick = () => editProduct(p);

    const del = document.createElement("button");

    del.textContent = "Excluir";

    del.className = "del";

    del.onclick = () => deleteProduct(p);

    actions.append(edit, del);

    item.append(info, actions);

    $("products").append(item);

  });

}

// EDITAR PRODUTO

function editProduct(p) {

  editing = p.id;

  $("name").value = p.nome;

  $("url").value = p.link;

  $("image").value = "";

  $("form-title").textContent = "Editar produto";

  $("save").textContent = "Salvar alterações";

  $("cancel").classList.remove("hide");

  msg(
    "form-msg",
    "Selecione uma nova foto apenas se quiser substituir a atual."
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}

// LIMPAR FORMULÁRIO

function reset() {

  editing = null;

  $("product-form").reset();

  $("form-title").textContent = "Cadastrar produto";

  $("save").textContent = "Publicar produto";

  $("cancel").classList.add("hide");

}

$("cancel").onclick = () => {

  reset();

  msg("form-msg", "");

};

// CADASTRAR OU ATUALIZAR

$("product-form").addEventListener("submit", async e => {

  e.preventDefault();

  $("save").disabled = true;

  msg("form-msg", "Enviando ao GitHub. Aguarde...");

  try {

    const result = await api(

      editing
        ? `/api/products/${encodeURIComponent(editing)}`
        : "/api/products",

      {
        method: editing ? "PUT" : "POST",

        body: new FormData($("product-form"))
      }

    );

    products = result.products;

    render();

    reset();

    msg(
      "form-msg",
      "Produto publicado! O GitHub Pages pode levar alguns minutos para atualizar."
    );

  } catch (e) {

    msg("form-msg", e.message);

  } finally {

    $("save").disabled = false;

  }

});

// EXCLUIR PRODUTO

async function deleteProduct(p) {

  if (!confirm(`Excluir "${p.nome}" da vitrine?`)) {
    return;
  }

  try {

    const d = await api(
      `/api/products/${encodeURIComponent(p.id)}`,
      {
        method: "DELETE"
      }
    );

    products = d.products;

    render();

    msg("form-msg", "Produto removido da vitrine.");

  } catch (e) {

    msg("form-msg", e.message);

  }

}

// ATUALIZAR LISTA

$("refresh").onclick = load;

// INICIALIZAR

init().catch(e => msg("login-msg", e.message));
