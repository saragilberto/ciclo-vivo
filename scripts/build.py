"""Monta as saídas a partir das fontes.
- www/index.html: injeta src/engine.js entre os marcadores (versão PWA/app, fontes locais)
- [opcional] gera uma versão de página única para hospedar fora (fontes via CDN, sem PWA)
Uso: python3 scripts/build.py [saida_pagina_unica.html]
"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
eng = (root / 'src/engine.js').read_text(encoding='utf-8').rstrip()
page = root / 'www/index.html'
s = page.read_text(encoding='utf-8')
s = re.sub(r'/\*ENGINE-START\*/.*?/\*ENGINE-END\*/', lambda m: '/*ENGINE-START*/\n' + eng + '\n/*ENGINE-END*/', s, flags=re.S)
page.write_text(s, encoding='utf-8')
print('www/index.html atualizado')
if len(sys.argv) > 1:
    out = s
    out = re.sub(r'@font-face\{[^}]*\}\n', '', out)
    out = out.replace('<style>\n', '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/fredoka@5/600.css">\n'
                      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/nunito@5/400.css">\n'
                      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/nunito@5/700.css">\n<style>\n', 1)
    out = re.sub(r'<meta name="(mobile-web-app-capable|apple-mobile-web-app-[a-z-]+)"[^>]*>\n', '', out)
    out = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n', '', out)
    out = re.sub(r"\nif \('serviceWorker' in navigator.*?\n\}", '', out, flags=re.S)
    out = out.replace(', viewport-fit=cover', '')
    out = out.replace('<meta name="theme-color" content="#12291f">', '<meta name="theme-color" content="#12291f">\n<meta name="claude:search" content="Jogo educativo de programação em blocos em que um personagem (capivara, arara, onça ou robô) planta e rega mudas para restaurar um ecossistema. São 16 fases com sequências, repetições, condicionais e funções, montadas arrastando blocos, para formar mata ciliar e criar aceiros contra incêndios. Parecido com puzzles do tipo Lightbot.">')
    pathlib.Path(sys.argv[1]).write_text(out, encoding='utf-8')
    print('página única:', sys.argv[1])
