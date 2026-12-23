# Site da ASDUC

Site da Associação dos Educadores Sociais de Goiânia (www.asduc.com.br), hospedado no GitHub Pages.

## Como o site é montado

As páginas `.html` da raiz e da pasta `noticias/` são **geradas** pelo `build.py`. Não edite esses arquivos à mão.

- `src/*.html`: o conteúdo de cada página (Início, Quem somos, Nossos direitos, Serviços, Notícias, Contato).
- `noticias.js`: as notícias. Cada notícia vira uma página própria em `noticias/`, e as 3 mais recentes aparecem no Início.
- `assets/style.css` e `assets/app.js`: visual e comportamento, compartilhados por todas as páginas.
- `img/`: selo, favicon e QR code do WhatsApp.

Depois de mudar `src/` ou `noticias.js`, rode:

```
python3 build.py
```

e faça o commit dos arquivos gerados junto. Precisa de Python 3 e Node.js.

Para publicar uma notícia nova, copie um bloco em `noticias.js` e troque data, cor, título, resumo e texto. Parágrafo que começa com `## ` vira subtítulo; com `- ` vira item de lista. Linhas seguidas que começam com `| ` viram tabela (a primeira é o cabeçalho, colunas separadas por `|`).

`COMO-PUBLICAR.md` tem o passo a passo do GitHub Pages e do domínio.
