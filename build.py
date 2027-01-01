#!/usr/bin/env python3
"""Gera as páginas do site da ASDUC.

Fonte do conteúdo:
  src/*.html      corpo de cada página
  noticias.js     notícias (uma por objeto)
Rode `python3 build.py` depois de mudar qualquer um deles. Precisa de Node.js
para ler o noticias.js.
"""
import hashlib, html, json, os, re, subprocess, unicodedata
from urllib.parse import quote

SITE = "https://www.asduc.com.br/"
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]
MENU = [("index.html", "Início"), ("quem-somos.html", "Quem somos"),
        ("direitos.html", "Nossos direitos"), ("servicos.html", "Serviços"),
        ("noticias.html", "Notícias"), ("contato.html", "Contato")]
FILIE = "https://docs.google.com/forms/d/10dglTHTAlUWdlvVDbRGPwRodSD9vvQQvrGPmCv8ETL0/viewform"
ASSINE = "abaixo-assinado.html"
WA = "https://wa.me/556299298646"
# Aplica a letra e o contraste escolhidos antes de a página aparecer. Os botões ficam em assets/app.js.
LEITURA = ("{const h=document.documentElement;h.classList.add('js');try{const l=JSON.parse(localStorage.getItem('asduc-leitura'))||{};"
           "if(l.letra>1)h.dataset.letra=l.letra;if(l.contraste)h.dataset.contraste=''}catch{}}")
ROOT = os.path.dirname(os.path.abspath(__file__))
e = html.escape


def versao(arq):
    """Endereço com a versão do arquivo, para o navegador não usar uma cópia antiga em cache."""
    with open(os.path.join(ROOT, arq), "rb") as f:
        return f"{arq}?v={hashlib.sha256(f.read()).hexdigest()[:8]}"


def slug(t):
    t = unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t if len(t) <= 70 else t[:70].rsplit("-", 1)[0]


def data_br(d):
    y, m, dd = map(int, d.split("-"))
    return f"{dd} de {MESES[m - 1]} de {y}"


def tabela(linhas):
    # Os role repetem o papel de cada parte porque, no celular, o CSS desmonta a tabela e o leitor de tela a perderia.
    cel = [[c.strip() for c in l.strip("| ").split("|")] for l in linhas]
    cab = "".join(f'<th scope="col" role="columnheader">{e(c)}</th>' for c in cel[0])
    corpo_t = "".join(
        f'<tr role="row"><th scope="row" role="rowheader">{e(r[0])}</th>'
        + "".join(f'<td role="cell" data-t="{e(t)}">{e(c)}</td>' for t, c in zip(cel[0][1:], r[1:])) + "</tr>"
        for r in cel[1:])
    return f'<table class="comp" role="table"><thead role="rowgroup"><tr role="row">{cab}</tr></thead><tbody role="rowgroup">{corpo_t}</tbody></table>'


def corpo(linhas):
    out, ul, tab = [], False, []
    for s in list(linhas) + [""]:
        if s.startswith("| "):
            if ul:
                out.append("</ul>"); ul = False
            tab.append(s)
            continue
        if tab:
            out.append(tabela(tab)); tab = []
        if not s:
            continue
        if s.startswith("- "):
            if not ul:
                out.append("<ul>"); ul = True
            out.append(f"<li>{e(s[2:])}</li>")
            continue
        if ul:
            out.append("</ul>"); ul = False
        out.append(f"<h2>{e(s[3:])}</h2>" if s.startswith("## ") else f"<p>{e(s)}</p>")
    if ul:
        out.append("</ul>")
    return "\n".join(out)


def layout(arquivo, titulo, desc, conteudo, root="", ativo=None, scripts=True):
    ativo = ativo or arquivo
    nav = "\n".join(
        f'   <a href="{root}{h}"{" aria-current=\"page\"" if h == ativo else ""}>{t}</a>'
        for h, t in MENU)
    url = SITE + ("" if arquivo == "index.html" else arquivo)
    tt = "ASDUC Goiânia" if arquivo == "index.html" else f"{titulo} | ASDUC Goiânia"
    # Na campanha, todas as páginas chamam para o abaixo-assinado; o Início já abre com ele.
    faixa = "" if arquivo in ("index.html", ASSINE) else (
        f'<aside aria-label="Campanha"><a class="faixa" href="{root}{ASSINE}"><span>Abaixo-assinado: assine pela <b>mudança de enquadramento</b></span>'
        '<span class="ir">Assinar</span></a></aside>\n')
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(tt)}</title>
<meta name="claude:search" content="Site de uma associação de educadores sociais, em português, com cara de cartaz: títulos condensados em preto, selo da associação e seis cores. Páginas de início, quem somos, direitos e remuneração, serviços com requerimentos e documentos, notícias e contato.">
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="{"article" if "/" in arquivo else "website"}">
<meta property="og:site_name" content="ASDUC Goiânia">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}img/{"compartilhar-abaixo-assinado.jpg" if arquivo == ASSINE else "selo-asduc.png"}">
<meta property="og:url" content="{url}">
<link rel="canonical" href="{url}">
<link rel="icon" href="{root}img/favicon.png">
<link rel="preload" href="{root}assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{root}assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}{versao("assets/style.css")}">
<script>{LEITURA}</script>
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<div class="six" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
<div class="leitura" role="region" aria-label="Acessibilidade">
 <button type="button" id="l-menor">Letra menor</button><button type="button" id="l-maior">Letra maior</button><button type="button" id="l-contraste" aria-pressed="false">Alto contraste</button>
 <span class="oculto" id="l-status" role="status"></span>
</div>
<header>
 <div class="bar">
  <a class="brand" href="{root}index.html"><img src="{root}img/selo-180.png" alt="" width="52" height="52"><span><b>ASDUC</b><small>Educadores Sociais de Goiânia</small></span></a>
  <button id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="top" id="nav" aria-label="Principal">
{nav}
   <a class="btn assine" href="{root}{ASSINE}#assinar">Assine</a>
   <a class="btn dark" href="{FILIE}">Filie-se</a>
  </nav>
 </div>
</header>
{faixa}<main id="conteudo" tabindex="-1">
{conteudo}
</main>
<footer class="band">
 <div class="wrap">
  <div class="chamada">
   <p class="grito">Juntos, podemos fazer a diferença</p>
   <a class="btn claro" href="{FILIE}">Quero me filiar</a>
  </div>
  <div class="base">
   <img src="{root}img/selo-180.png" alt="" width="88" height="88">
   <p><b>ASDUC, Associação dos Educadores Sociais de Goiânia</b><br><a href="mailto:asducgo@gmail.com">asducgo@gmail.com</a><br><a href="{WA}">WhatsApp (62) 9929-8646</a></p>
   <nav aria-label="Rodapé">
{nav}
   <a href="{root}{ASSINE}">Abaixo-assinado</a>
   </nav>
  </div>
 </div>
</footer>
<nav class="mbar" aria-label="Atalhos"><a class="btn assine" href="{root}{ASSINE}#assinar">Assinar</a><a class="btn wa" href="{WA}">WhatsApp</a><a class="btn dark" href="{FILIE}">Filie-se</a></nav>
<script src="{root}{versao("assets/app.js")}"></script>
</body>
</html>
"""


def cartao(n, root="", tag="h3"):
    # Só o título é link (o CSS estende a área de clique): o leitor de tela não lê o resumo inteiro como nome do link.
    return (f'<div class="post"><time datetime="{e(n["data"])}">{data_br(n["data"])}</time>'
            f'<{tag}><a href="{root}noticias/{n["slug"]}.html">{e(n["titulo"])}</a></{tag}><p>{e(n["resumo"])}</p></div>')


def por_ano(noticias):
    """Todas as notícias, agrupadas por ano, da mais nova para a mais antiga."""
    out = []
    for i, ano in enumerate(sorted({n["data"][:4] for n in noticias}, reverse=True)):
        itens = "\n".join(f"<li>{cartao(n)}</li>" for n in noticias if n["data"][:4] == ano)
        out.append(f'<section class="band ano{" cinza" if i % 2 else ""}">\n <div class="wrap lado">\n  <h2>{ano}</h2>\n'
                   f'  <ul role="list" class="lista busc">\n{itens}\n  </ul>\n </div>\n</section>')
    return "\n".join(out)


def main():
    os.chdir(ROOT)
    js = "global.window={};" + open("noticias.js", encoding="utf-8").read() + ";process.stdout.write(JSON.stringify(window.NOTICIAS))"
    noticias = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
    noticias.sort(key=lambda n: n["data"], reverse=True)
    for n in noticias:
        n["slug"] = slug(n["titulo"])

    paginas = {
        "index.html": ("ASDUC, Associação dos Educadores Sociais de Goiânia",
                       "Representação, informação e apoio aos Educadores Sociais de Goiânia. Filie-se."),
        "quem-somos.html": ("Quem somos", "Missão, valores, objetivos e Conselho Fiscal da ASDUC."),
        "direitos.html": ("Nossos direitos", "Tabelas de vencimentos de 30h e 40h, simulador de adicionais, Adicional de Titulação e Adicional de Incentivo à Profissionalização."),
        "servicos.html": ("Serviços", "Requerimentos e documentos para os Educadores Sociais da SEMASDH."),
        "noticias.html": ("Notícias", "Orientações, comunicados e notícias da ASDUC."),
        "abaixo-assinado.html": ("Abaixo-assinado pela mudança de enquadramento", "Educadores Sociais, familiares e amigos: assinem o pedido pela mudança de enquadramento."),
        "contato.html": ("Contato", "WhatsApp, e-mail, redes sociais e calendário de aniversariantes da ASDUC."),
    }
    for arq, (tit, desc) in paginas.items():
        c = open(f"src/{arq}", encoding="utf-8").read()
        c = c.replace("{{ULTIMAS}}", "\n".join(cartao(n) for n in noticias[:3]))
        c = c.replace("{{TODAS}}", por_ano(noticias))
        open(arq, "w", encoding="utf-8").write(layout(arq, tit, desc, c))

    os.makedirs("noticias", exist_ok=True)
    validos = set()
    for i, n in enumerate(noticias):
        arq = f'noticias/{n["slug"]}.html'
        validos.add(arq)
        url = SITE + arq
        extra = f'<a class="btn dark" href="{e(n["link"][1])}">{e(n["link"][0])}</a>' if n.get("link") else ""
        outras = [m for m in noticias if m is not n][:2]
        c = f"""<article class="band artigo">
 <div class="wrap">
  <p class="voltar"><a href="../noticias.html">Todas as notícias</a></p>
  <time datetime="{e(n["data"])}">{data_br(n["data"])}</time>
  <h1>{e(n["titulo"])}</h1>
  <p class="lead">{e(n["resumo"])}</p>
  <div class="texto">
{corpo(n["texto"])}
  </div>
  <div class="acoes">{extra}<a class="btn wa" href="https://wa.me/?text={quote(n["titulo"] + " " + url)}">Compartilhar no WhatsApp</a></div>
 </div>
</article>
<section class="band cinza">
 <div class="wrap lado">
  <h2>Leia também</h2>
  <ul role="list" class="lista">{"".join(f"<li>{cartao(m, '../')}</li>" for m in outras)}</ul>
 </div>
</section>"""
        open(arq, "w", encoding="utf-8").write(layout(arq, n["titulo"], n["resumo"], c, root="../", ativo="noticias.html"))
    for f in os.listdir("noticias"):
        if f"noticias/{f}" not in validos:
            os.remove(f"noticias/{f}")
    mapa = {"/p/institucional.html": "/quem-somos.html", "/p/conselho-fiscal.html": "/quem-somos.html#conselho",
            "/p/procedimentos-administrativos.html": "/servicos.html", "/p/documentacao.html": "/servicos.html#documentos",
            "/p/inscricao.html": FILIE, "/p/contato.html": "/contato.html", "/p/aniversarios.html": "/contato.html#aniversarios"}
    c404 = f"""<section class="pagehead red">
 <div class="wrap"><div>
  <h1>Página não encontrada</h1>
  <p class="lead">O site da ASDUC mudou de endereço interno. Use o menu acima ou volte para a <a href="/index.html">página inicial</a>.</p>
 </div></div>
</section>
<script>{{const m={json.dumps(mapa)},p=location.pathname;if(m[p])location.replace(m[p]);else if(/^\\/20\\d\\d\\//.test(p))location.replace('/noticias.html')}}</script>"""
    open("404.html", "w", encoding="utf-8").write(layout("404.html", "Página não encontrada", "Página não encontrada no site da ASDUC.", c404, root="/"))
    urls = "".join(f"<url><loc>{SITE}{'' if a == 'index.html' else a}</loc></url>" for a in [*paginas, *sorted(validos)])
    open("sitemap.xml", "w", encoding="utf-8").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n")
    print(f"ok: {len(paginas)} páginas e {len(noticias)} notícias")


if __name__ == "__main__":
    main()
