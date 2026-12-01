# BelyStore

Landing page responsiva feita com HTML, CSS e JavaScript.

## Arquivos
- `index.html`: estrutura da página.
- `style.css`: cores, aparência e responsividade.
- `script.js`: cadastro dos produtos e links das redes sociais.

## Como cadastrar produtos
Abra `script.js` e procure por `ÁREA DE CADASTRO`.
Adicione um bloco para cada produto:

```js
{
  nome: "Nome do produto",
  link: "https://link-do-produto.com"
}
```

Separe os blocos por vírgula. O link pode ser da Shopee, Mercado Livre, TikTok Shop ou outra plataforma.

## Como configurar as redes sociais
No mesmo arquivo `script.js`, procure por `ÁREA DAS REDES SOCIAIS` e substitua os exemplos pelos links reais dos seus perfis.
Para o WhatsApp, use o formato `https://wa.me/55DDDNUMERO`, com código do país, DDD e número, sem espaços ou símbolos.

## Como publicar gratuitamente no GitHub Pages
1. Envie `index.html`, `style.css`, `script.js` e `README.md` para a raiz do repositório.
2. No GitHub, abra o repositório e vá em **Settings**.
3. Entre em **Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
6. Aguarde a publicação. O GitHub mostrará o endereço público da página na seção Pages.

Sempre que alterar os produtos ou os links no `script.js`, envie a atualização ao GitHub para que o site publicado receba as mudanças.
