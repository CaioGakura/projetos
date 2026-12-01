
const lista = document.getElementById("lista-produtos");
const contador = document.getElementById("contador-produtos");
const mensagemVazia = document.getElementById("mensagem-vazia");

async function carregarProdutos() {

  try {

    const resposta = await fetch("data/products.json");

    if (!resposta.ok) {
      throw new Error("Falha ao carregar produtos.");
    }

    const produtos = await resposta.json();

    lista.innerHTML = "";

    produtos.forEach((produto) => {

      const card = document.createElement("a");

      card.className = "produto";

      card.href = produto.link;

      card.target = "_blank";

      card.rel = "noopener noreferrer";

      if (produto.imagem) {

        const img = document.createElement("img");

        img.className = "produto-imagem";

        img.src = produto.imagem;

        img.alt = produto.nome;

        img.loading = "lazy";

        card.appendChild(img);

      }

      const nome = document.createElement("span");

      nome.className = "produto-nome";

      nome.textContent = produto.nome;

      card.appendChild(nome);

      lista.appendChild(card);

    });

    contador.textContent =
      `${produtos.length} produto(s)`;

    mensagemVazia.hidden = produtos.length > 0;

  } catch (erro) {

    console.error(erro);

    mensagemVazia.hidden = false;

    mensagemVazia.textContent =
      "Não foi possível carregar os produtos.";

  }

}

carregarProdutos();

// Preserve o código atual das redes sociais
// e do ano do rodapé.
