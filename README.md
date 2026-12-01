
# BelyStore Admin — painel local

## Requisitos

- Node.js 18 ou superior.
- Acesso de escrita ao repositório GitHub CaioGakura/projetos.

## Instalação

1. Abra esta pasta no VS Code.
2. No terminal, execute `npm install`.
3. Copie `.env.example` para um arquivo chamado `.env`.
4. Preencha o token do GitHub e crie uma senha administrativa forte no `.env`.
5. Execute `npm start`.
6. Abra `http://127.0.0.1:3000`.

## Token GitHub

Crie um Fine-grained Personal Access Token limitado ao repositório `projetos`, com permissão Contents: Read and write.

Guarde-o somente no `.env`.

Nunca envie o `.env` ao GitHub nem cole o token no HTML ou JavaScript do navegador.

O servidor escuta apenas em `127.0.0.1`.

## Publicação

O painel cria/atualiza `data/products.json` e salva as imagens em `imagens/produtos/` no branch `main`.

Cada ação cria commits no GitHub.

A vitrine pública precisa buscar o arquivo `data/products.json`.

Consulte `INTEGRACAO-SITE.md` para a alteração necessária no JavaScript e CSS público.
