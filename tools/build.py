#!/usr/bin/env python3
"""Monta os HTMLs publicados a partir de src/.

Cada página publicada é um pacote do Claude Design: um HTML com
  <script type="__bundler/manifest">  (runtime, React, design system, fontes — não muda)
  <script type="__bundler/template">  (o HTML da página, como texto JSON)
Este script só troca o template: pega src/<pagina>.template.html, injeta a lógica
(src/<pagina>.logic.js) no lugar de /*@@LOGIC@@*/ e grava de volta no pacote.

Uso:  python3 tools/build.py            (monta todas as páginas)
"""
import json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RAIZ, 'src')

URL = 'https://design-performance.github.io/gestordeeventos/'
DESC = 'Agenda, valor fechado e gastos de cada evento, checklist, Modo Dia D e painel financeiro. Grátis, sem cartão, e os dados ficam no seu aparelho.'

# Título e descrição por página (vão no <head> estático: é o que WhatsApp, Instagram e Google leem)
SEO = {
    'index.html': ('Gestor de Eventos · agenda e custos para quem produz eventos', DESC),
    'app.html': ('Gestor de Eventos', DESC),
    'termos.html': ('Termos de uso · Gestor de Eventos', 'Termos de uso do Gestor de Eventos.'),
    'privacidade.html': ('Política de privacidade · Gestor de Eventos', 'Como o Gestor de Eventos trata os seus dados.'),
}


def cabecalho(pub):
    titulo, desc = SEO[pub]
    url = URL + ('' if pub == 'index.html' else pub)
    img = URL + 'og-gestor.png'
    return f'''<!--seo-->
  <title>{titulo}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#0e0d0c">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Gestor de Eventos">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{titulo}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:secure_url" content="{img}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Gestor de Eventos: seu evento organizado, seus números sob controle.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{titulo}">
  <meta name="twitter:description" content="{desc}">
  <meta name="twitter:image" content="{img}">
  <!--/seo-->'''


PAGINAS = [
    # (arquivo publicado, template, lógica)
    ('app.html', 'app.template.html', 'app.logic.js'),
    ('index.html', 'landing.template.html', 'landing.logic.js'),
    ('termos.html', 'termos.template.html', 'legal.logic.js'),
    ('privacidade.html', 'privacidade.template.html', 'legal.logic.js'),
]


def montar(pub, tpl, logic):
    caminho = os.path.join(RAIZ, pub)
    html = open(caminho, encoding='utf-8').read()
    t = open(os.path.join(SRC, tpl), encoding='utf-8').read()
    lg = open(os.path.join(SRC, logic), encoding='utf-8').read()
    if '</script' in lg.lower() or '</script' in open(os.path.join(SRC, 'legal.data.js')).read().lower():
        sys.exit(f'{logic}: a lógica não pode conter "</script" (quebra o HTML).')
    if '/*@@LOGIC@@*/' not in t:
        sys.exit(f'{tpl}: marcador /*@@LOGIC@@*/ não encontrado.')
    lg = lg.replace('/*@@LEGAL@@*/', open(os.path.join(SRC, 'legal.data.js'), encoding='utf-8').read())
    t = t.replace('/*@@LOGIC@@*/', lg)
    js = json.dumps(t, ensure_ascii=False).replace('</', '<\\u002F')
    padrao = re.compile(r'(<script type="__bundler/template">\s*)(.*?)(\s*</script>)', re.S)
    if not padrao.search(html):
        sys.exit(f'{pub}: bloco __bundler/template não encontrado.')
    html = padrao.sub(lambda m: m.group(1) + js + m.group(3), html, count=1)
    # <head> estático (título, ícone da aba, cartão de compartilhamento)
    html = re.sub(r'\s*<!--seo-->.*?<!--/seo-->', '', html, flags=re.S)
    html = re.sub(r'\s*<title>.*?</title>', '', html, count=1, flags=re.S)
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + cabecalho(pub), 1)
    open(caminho, 'w', encoding='utf-8').write(html)
    print(f'{pub}: ok ({len(html)//1024} KB)')


if __name__ == '__main__':
    for p in PAGINAS:
        montar(*p)
