# teorie do druku, bez ozdob: polbrydz-teoria(.pdf, -ksiazka.pdf) z info/_teoria-polbrydz.txt i brydz-solo-teoria z info/_teoria-brydz-solo.txt.
# Wersja A4 i ksiazeczka A5 (arkusze A4 poziomo, druk dwustronny po krotkiej krawedzi, zgiac na pol, zszyc). python teoria.py
import io, re
from common import *

CSS = '''@page{size:A4;margin:16mm 17mm 16mm 19mm}body{font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:10.3pt;line-height:1.35;color:#000}
h1{font-size:18pt;margin:0}.st{color:#444;margin:.2em 0 1em}h2{font-size:13pt;margin:1.4em 0 .4em;border-bottom:.8pt solid #000;break-after:avoid}h3{font-size:10.8pt;margin:1em 0 .2em;break-after:avoid}
p{margin:.3em 0}ul{margin:.2em 0;padding-left:1.3em}li{margin:.18em 0}li.n{list-style:none;margin-left:-1.2em}.sub{margin-left:1em}.hand{font-family:Consolas,"Courier New",monospace;font-size:9.6pt;margin-left:2.2em;white-space:pre}
i{font-style:normal}i.s1,i.s2{color:#c00}b.nr{display:inline-block;min-width:1.4em}'''
CSS5 = CSS.replace('@page{size:A4;margin:16mm 17mm 16mm 19mm}', '''@page{size:A5;margin:11mm 9mm 12mm 9mm;@bottom-center{content:counter(page);font:700 8pt "Segoe UI",Arial,sans-serif}}
@page :right{margin-left:13mm}@page :left{margin-right:13mm}@page :first{@bottom-center{content:none}}''').replace('font-size:10.3pt', 'font-size:9pt').replace('font-size:9.6pt;margin-left:2.2em', 'font-size:8.3pt;margin-left:1.2em')


def build(src, title_tag):
    s = io.open(ROOT / 'info' / src, encoding='utf8').read().replace('\r\n', '\n')
    L = s.split('\n')
    title, sub = L[0], L[1]
    body = '\n'.join(L[2:])
    # rece (wiersze "R: ...", "Ty: ..." itd.) osobno, z zachowaniem odstepow
    HANDS = []
    def mark(m):
        HANDS.append(m[2]); return m[1] + 'HANDX%dX' % (len(HANDS) - 1)
    body = re.sub(r'(?m)^( *)((?:R|O|Ty|Automa|N|S|E|W): .*)$', mark, body)
    # odnosniki do repo w podtytule nie sa potrzebne w druku
    sub = ' '.join(x for x in re.split(r'(?<=\.) ', sub) if '.txt' not in x and 'pdf/' not in x)
    body = re.sub(r'tt-polbrydz\.txt', 'zasady półbrydża', body)
    body = re.sub(r'tt-[\w-]+\.txt', 'zasady gry', body)
    h = to_html(body, True)
    h = re.sub(r'<(p|div)( class="sub")?>(?:<b>)?HANDX(\d+)X(?:</b>)?</(?:p|div)>', lambda m: '<div class="hand">%s</div>' % esc(HANDS[int(m[3])]), h)
    h = re.sub(r'HANDX(\d+)X', lambda m: '<span class="hand">%s</span>' % esc(HANDS[int(m[1])]), h)
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body><h1>%s</h1><p class="st">%s</p>%s</body></html>' % (title_tag, CSS, esc(title), esc(sub), h)


def both(src, name, title_tag):
    doc = build(src, title_tag)
    render(doc, name)
    render(doc.replace(CSS, CSS5), name + '-a5', show=False)
    n, L = impose_a5(OUT / (name + '-a5.pdf'), OUT / (name + '-ksiazka.pdf'))
    os.remove(OUT / (name + '-a5.pdf'))
    print(name + '-ksiazka: stron A5', n, '->', L, 'arkuszy', L // 4)


if __name__ == '__main__':
    both('_teoria-polbrydz.txt', 'polbrydz-teoria', 'Półbrydż: teoria')
    # brydz solo (talia znaczona) odrzucony ze zbioru: teoria zostaje w info/, bez PDF
