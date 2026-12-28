# Site da ASDUC

Site da Associação dos Educadores Sociais de Goiânia (www.asduc.com.br), hospedado no GitHub Pages.

## Como o site é montado

As páginas `.html` da raiz e da pasta `noticias/` são **geradas** pelo `build.py`. Não edite esses arquivos à mão.

- `src/*.html`: o conteúdo de cada página (Início, Quem somos, Nossos direitos, Serviços, Notícias, Contato).
- `noticias.js`: as notícias (o campo `cor` não é mais usado). Cada notícia vira uma página própria em `noticias/`, e as 3 mais recentes aparecem no Início.
- `assets/style.css` e `assets/app.js`: visual e comportamento, compartilhados por todas as páginas.
- `assets/fonts/`: as fontes Anton e Archivo, servidas pelo próprio site.
- `sitemap.xml` e `robots.txt`: gerados junto, para o Google encontrar todas as páginas.
- `img/`: selo, favicon e QR code do WhatsApp.

Depois de mudar `src/` ou `noticias.js`, rode:

```
python3 build.py
```

e faça o commit dos arquivos gerados junto. Precisa de Python 3 e Node.js.

Para publicar uma notícia nova, copie um bloco em `noticias.js` e troque data, título, resumo e texto. Parágrafo que começa com `## ` vira subtítulo; com `- ` vira item de lista. Linhas seguidas que começam com `| ` viram tabela (a primeira é o cabeçalho, colunas separadas por `|`).

As tabelas de vencimentos ficam em `src/direitos.html`. O simulador de adicionais lê os valores dessa tabela (`#t30`): ao atualizar a tabela, ele se atualiza sozinho. Os percentuais e regras do simulador ficam em `assets/app.js`.

## Acessibilidade

O topo de todas as páginas tem os botões Letra menor, Letra maior e Alto contraste (`#l-*` em `assets/app.js`, estilos no fim do `style.css`). Ao mudar o site: tamanhos de letra em `rem`, não em `px`, para a ampliação funcionar; imagem com conteúdo precisa de `alt`; documento em PDF que a pessoa precisa ler deve ter o texto também na página.

`COMO-PUBLICAR.md` tem o passo a passo do GitHub Pages e do domínio.
