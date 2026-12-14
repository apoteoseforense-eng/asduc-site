# Como colocar o site novo no ar em www.asduc.com.br

O site novo é um único arquivo (`index.html`) e pode ficar hospedado de graça no GitHub Pages.

## 1. Hospedagem (GitHub Pages)
1. Criar um repositório no GitHub (ex.: `asduc-site`) e enviar o `index.html`. Posso fazer isso por você se pedir.
2. No repositório: Settings > Pages > Source: branch `main`, pasta `/ (root)`.
3. Em "Custom domain", digitar `www.asduc.com.br` e marcar "Enforce HTTPS" quando liberar.

## 2. Domínio (no Registro.br ou onde o domínio foi comprado)
Na zona DNS de asduc.com.br:
- Trocar o registro **CNAME `www`** (hoje aponta para `ghs.google.com`, do Blogger) para `<usuario-do-github>.github.io`.
- Para o domínio sem www, criar 4 registros **A** para `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153.

A troca leva de alguns minutos a algumas horas.

## 3. Antes de trocar o domínio
- Envie a pasta inteira: `index.html`, `noticias.js` e a pasta `img/`.
- As 8 notícias do blog já estão dentro do site (arquivo `noticias.js`), então nada se perde quando o Blogger sair do domínio.
- WhatsApp já atualizado para (62) 9929-8646, com QR code novo.
- Dados que ainda faltam no site atual: diretoria, CNPJ e endereço. Incluir se quiserem.
- Galeria: o site antigo tem o item vazio. Enviar fotos para criar a seção.
- Para publicar uma notícia nova: copie um bloco em `noticias.js` e troque data, título, resumo e texto.
