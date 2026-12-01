
/*
==========================================================
ÁREA DE CADASTRO — PRODUTOS
==========================================================

Para adicionar um produto, copie um bloco e altere:

nome: nome que aparecerá na página
link: endereço completo do produto

Pode ser Shopee, Mercado Livre, TikTok Shop ou outra loja.
*/

const produtos = [

  {
    nome: "Exemplo de produto da Shopee",
    imagem: "imagens/bolsa.jpg",
    link: "https://www.shopee.com.br/"
  },

  {
    nome: "Exemplo de produto do Mercado Livre",
    imagem: "imagens/bolsa.jpg",
    link: "https://www.mercadolivre.com.br/"
  },

  {
    nome: "Exemplo de produto do TikTok Shop",
    imagem: "imagens/bolsa.jpg",
    link: "https://www.tiktok.com/shop"
  }

];


/*
==========================================================
ÁREA DAS REDES SOCIAIS
==========================================================

WhatsApp: https://wa.me/55DDDNUMERO

Instagram: link do seu perfil
TikTok: link do seu perfil
Facebook: link do seu perfil

Se não quiser mostrar alguma rede, deixe "".
*/

const redesSociais = {

  whatsapp: "https://wa.me/55SEUDDDSEUNUMERO",

  instagram: "https://www.instagram.com/SEU_PERFIL/",

  tiktok: "https://www.tiktok.com/@SEU_PERFIL",

  facebook: "https://www.facebook.com/SEU_PERFIL"

};


/*
==========================================================
FUNCIONAMENTO AUTOMÁTICO DA PÁGINA
NÃO PRECISA ALTERAR ESTA PARTE
==========================================================
*/

const lista = document.getElementById("lista-produtos");

const contador = document.getElementById("contador-produtos");

const mensagemVazia = document.getElementById("mensagem-vazia");


// MOSTRAR PRODUTOS

produtos.forEach((produto) => {

  if (!produto.nome || !produto.link) return;

  const link = document.createElement("a");

  link.className = "produto";

  link.href = produto.link;

  link.target = "_blank";

  link.rel = "noopener noreferrer";


  const nome = document.createElement("span");

  nome.className = "produto-nome";

  nome.textContent = produto.nome;


  const seta = document.createElement("span");

  seta.className = "produto-seta";

  seta.setAttribute("aria-hidden", "true");

  seta.textContent = "↗";


  link.append(nome, seta);

  lista.appendChild(link);

});


// CONTADOR DE PRODUTOS

contador.textContent = `${lista.children.length} produto(s)`;


// MENSAGEM CASO NÃO EXISTAM PRODUTOS

mensagemVazia.hidden = lista.children.length > 0;


// CONFIGURAR REDES SOCIAIS

document.querySelectorAll("[data-social]").forEach((botao) => {

  const rede = botao.dataset.social;

  const endereco = redesSociais[rede];

  if (
    !endereco ||
    endereco.includes("SEU_") ||
    endereco.includes("SEUDDD")
  ) {

    botao.hidden = true;

    return;

  }

  botao.href = endereco;

});


// ANO AUTOMÁTICO NO RODAPÉ

document.getElementById("ano").textContent =
  new Date().getFullYear();
