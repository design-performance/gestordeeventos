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
    open(caminho, 'w', encoding='utf-8').write(html)
    print(f'{pub}: ok ({len(html)//1024} KB)')


if __name__ == '__main__':
    for p in PAGINAS:
        montar(*p)
