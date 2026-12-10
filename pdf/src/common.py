# wspolne: tekst gry (.txt) -> HTML, dopasowanie czcionki do strony, druk Chrome
import io, os, re, html, subprocess, sys, tempfile, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
GRY = ROOT / 'gry' / 'wybrane'
SPEC = ROOT / 'gry' / 'spec-coop-klimat'  # zbior spec: gry coop-klimat-*
OUT = ROOT / 'pdf'
CHROME = next((p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'] if os.path.exists(p)), 'chrome')


def read(name):
    f = GRY / (name + '.txt')
    if not f.exists(): f = SPEC / (name + '.txt')
    return io.open(f, encoding='utf8').read().replace('\r\n', '\n')


def esc(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'([♣♦♥♠])', lambda m: '<i class="s%d">%s</i>' % ('♣♦♥♠'.index(m[1]), m[1] + '\ufe0e'), s)
    return s


def split_stats(body):
    """odcina sekcje 'Skad te liczby' (zawsze ostatnia)"""
    m = re.search(r'\n(Skąd te liczby|=+\n\d+\. SKĄD TE LICZBY)', body)
    if not m:
        return body, ''
    st = body[m.start():].strip('\n')
    st = re.sub(r'^=+\n\d+\. SKĄD TE LICZBY\n=+\n', 'Skąd te liczby\n', st)
    return body[:m.start()].rstrip('\n'), st


def to_html(body, lead=False):
    """lead: pogrubia 'Haslo:' na poczatku punktu"""
    L = body.split('\n')
    out, i, ul = [], 0, False
    def b(s):
        t = esc(s.strip())
        if lead:
            t = re.sub(r'^((?:[^:.(<]|\([^)]{1,30}\)){2,40}):', r'<b>\1:</b>', t)
        return t
    def close():
        nonlocal ul
        if ul:
            out.append('</ul>'); ul = False
    n = len(L)
    while i < n:
        l = L[i]
        if not l.strip():
            i += 1; continue
        if re.match(r'^=+$', l):
            if i + 2 < n and re.match(r'^=+$', L[i + 2]):
                close(); out.append('<h2>%s</h2>' % esc(L[i + 1])); i += 3; continue
            i += 1; continue
        if re.match(r'^\* \* \*$', l.strip()):
            i += 1; continue
        m = re.match(r'^ +\* (.*)$', l)
        if m or (l.startswith('* ') and (m := re.match(r'^\* (.*)$', l))):
            if not ul: out.append('<ul>'); ul = True
            out.append('<li>%s</li>' % b(m[1])); i += 1; continue
        m = re.match(r'^ {0,2}(\d+)\. (.*)$', l) if l.startswith(' ') else None
        if m:
            if not ul: out.append('<ul>'); ul = True
            out.append('<li class="n"><b class="nr">%s.</b> %s</li>' % (m[1], b(m[2]))); i += 1; continue
        if l.startswith('  '):
            if ul and out[-1].endswith('</li>'):
                out[-1] = out[-1][:-5] + '<div class="sub">%s</div></li>' % b(l)
            else:
                out.append('<p class="sub">%s</p>' % b(l))
            i += 1; continue
        # kolumna 0
        j = i + 1
        while j < n and not L[j].strip(): j += 1
        nxt = L[j] if j < n else ''
        prevblank = i == 0 or not L[i - 1].strip()
        s = l.strip()
        head = prevblank and not s.endswith(('.', ':', ';', ',', '?', '!')) and (nxt.startswith((' ', '*')) or (j > i + 1 and len(s) < 70)) and len(s) < 150 and not s.startswith('W skrócie')
        close()
        if head:
            m = re.match(r'^([^(]+?)( ?\(.*\))?$', s) or re.match(r'^(.*)()$', s)
            out.append('<h3>%s%s</h3>' % (esc(m[1]), '<span%s>%s</span>' % (' class="long"' if len(m[2]) > 44 else '', esc(m[2])) if m[2] else ''))
        elif s.startswith('W skrócie'):
            out.append('<p class="skrot">%s</p>' % esc(s[11].upper() + s[12:] if lead else s))
        else:
            out.append('<p>%s</p>' % b(s))
        i += 1
    close()
    return '\n'.join(out)


FIT_JS = """
<script>
document.fonts.ready.then(function(){
 var rep=[];
 document.querySelectorAll('.fit').forEach(function(e){
  var max=parseFloat(e.dataset.max||11),min=parseFloat(e.dataset.min||6.5),f=max;
  function over(){return e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1}
  e.style.columnFill='auto';
  for(;f>min;f-=0.1){e.style.fontSize=f+'pt';if(!over())break}
  e.style.fontSize=f.toFixed(1)+'pt';
  if(e.dataset.bal!=='0'){e.style.columnFill='balance';if(over())e.style.columnFill='auto'}
  rep.push((e.dataset.name||'?')+'='+f.toFixed(1)+(over()?'!':''));
 });
 var p=document.createElement('pre');p.id='rep';p.style.display='none';p.textContent=rep.join(';');document.body.appendChild(p);
});
</script>"""


# test ucietej tresci: kazdy kawalek tekstu i kazdy obrazek musi lezec wewnatrz wszystkich przodkow, ktore przycinaja (overflow != visible)
CLIP_JS = """<script>
document.fonts.ready.then(function(){setTimeout(function(){
 var out=[],seen={};
 // okienka imposition (.slot, .sl, .sheet, .in, .noclip) zaslaniaja z zalozenia, nie licza sie
 function clips(el){var r=[];for(var a=el.parentElement;a&&a!==document.body;a=a.parentElement){if(a.matches('.slot,.sl,.sheet,.in,.noclip'))continue;var cs=getComputedStyle(a);if(cs.overflow!=='visible'||cs.overflowX!=='visible'||cs.overflowY!=='visible')r.push(a)}return r}
 function where(el){var pg=el.closest('.page,.sheet,section');var id=pg?(pg.id||pg.className):'?';var i=pg?Array.prototype.indexOf.call(document.querySelectorAll('.page'),pg):-1;return id+'#'+(i+1)}
 // UCIETE: wiersz albo jego polowa poza przycinajacym pudelkiem; BRZEG: wystaje tylko kawalek (np. wysokie litery ozdobnej czcionki)
 function test(el,rects,what){var cl=clips(el);for(var k=0;k<rects.length;k++){var b=rects[k];if(b.width<0.5||b.height<0.5)continue;for(var j=0;j<cl.length;j++){var c=cl[j].getBoundingClientRect();
   var o=Math.max(b.bottom-c.bottom,b.right-c.right,c.top-b.top,c.left-b.left);
   if(o>1.5){var kind=o>Math.min(b.height,b.width)*0.4?'UCIETE':'BRZEG';var key=kind+' '+where(el)+' '+o.toFixed(0)+'px|'+what.slice(0,40);var k2=kind+where(el)+what.slice(0,40);if(!seen[k2]){seen[k2]=1;out.push(key)}return}}}}
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null);var n;
 while(n=w.nextNode()){var t=n.textContent.trim();if(!t)continue;var pe=n.parentElement;if(!pe||pe.closest('svg,script,style,#rep,#clip'))continue;if(getComputedStyle(pe).visibility==='hidden')continue;var r=document.createRange();r.selectNodeContents(n);test(pe,r.getClientRects(),t)}
 document.querySelectorAll('img').forEach(function(im){test(im,[im.getBoundingClientRect()],'[img] '+(im.alt||im.src.slice(-30)))});
 var p=document.createElement('pre');p.id='clip';p.style.display='none';p.textContent=out.join(' ;; ');document.body.appendChild(p);
},0)});
</script>"""


def render(html_text, pdf_name, show=True):
    src = OUT / 'src' / (pdf_name + '.html')
    io.open(src, 'w', encoding='utf8').write(html_text.replace('</body>', CLIP_JS + '</body>') if '</body>' in html_text else html_text + CLIP_JS)
    url = src.as_uri()
    prof = tempfile.mkdtemp()
    base = [CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + prof, '--virtual-time-budget=20000']
    dom = subprocess.run(base + ['--dump-dom', url], capture_output=True).stdout.decode('utf8', 'replace')
    m = re.search(r'id="rep"[^>]*>([^<]*)<', dom)
    rep = {}
    if m:
        for x in html.unescape(m[1]).split(';'):
            k, _, v = x.rpartition('=')
            rep[k] = v
    m = re.search(r'id="clip"[^>]*>([^<]*)<', dom)
    clip = [x for x in html.unescape(m[1]).split(' ;; ') if x] if m else ['(test ucietej tresci sie nie wykonal)']
    pdf = OUT / (pdf_name + '.pdf')
    subprocess.run(base + ['--no-pdf-header-footer', '--print-to-pdf=' + str(pdf), url], capture_output=True)
    if show:
        print(pdf, os.path.getsize(pdf) // 1024, 'kB')
        for k, v in sorted(rep.items(), key=lambda t: float(t[1].rstrip('!')))[:14]:
            print('  ', v, k)
    # BRZEG = 2-3 px nad kolumna u naglowkow wysoka czcionka; sprawdzone na podgladzie: litery i ogonki cale, wiec tylko liczba
    hard = [x for x in clip if not x.startswith('BRZEG')]
    if 'probe' not in pdf_name:  # w probie ksiazki strony za dlugie z zalozenia
        print('   test ucietej tresci (%s): %s, brzegow %d' % (pdf_name, 'UCIETYCH %d' % len(hard) if hard else 'nic nie uciete', len(clip) - len(hard)))
        for x in hard[:40]:
            try: print('     ', x)
            except UnicodeEncodeError: print('     ', x.encode('ascii', 'replace').decode())
    return rep


def impose_a5(src_pdf, out_pdf):
    """strony A5 (kolejno 1..L) -> arkusze A4 poziomo do druku dwustronnego (odwracanie po krotkiej krawedzi), zgiac na pol.
    Arkusz i: przod L-2i | 1+2i, tyl 2+2i | L-1-2i. Brakujace strony na koncu zostaja puste."""
    import pypdfium2 as pdfium
    src = pdfium.PdfDocument(str(src_pdf))
    n = len(src)
    L = (n + 3) // 4 * 4
    dst = pdfium.PdfDocument.new()
    W, H = 841.89, 595.28
    for i in range(L // 4):
        for a, b in ((L - 2 * i, 1 + 2 * i), (2 + 2 * i, L - 1 - 2 * i)):
            pg = dst.new_page(W, H)
            for k, x in ((a, 0), (b, W / 2)):
                if k > n: continue
                po = src.page_as_xobject(k - 1, dst)
                o = po.as_pageobject()
                o.transform(pdfium.PdfMatrix().translate(x, 0))
                pg.insert_obj(o)
            pg.gen_content()
    dst.save(str(out_pdf))
    return n, L


# ksiazeczka A6 z jednej kartki A4: zlozyc dwa razy na krzyz, rozciac gorne zgiecie. 8 stron: 1 i 8 okladki, 2-7 ciagly tekst.
# Strona A: gora (do gory nogami) 5 | 4, dol 8 | 1. Strona B: gora (do gory nogami) 7 | 2, dol 6 | 3.
# Druk dwustronny, odwracanie po KROTKIEJ krawedzi, jak pozostale ksiazeczki (przy dlugiej wychodzi 1, 6-7, 4-5, 2-3, 8).
PW, PH = 105.0, 148.4
CSS4 = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;line-height:1.22;color:#000}
.page{width:210mm;height:296.8mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column}.half{height:148.4mm;display:flex}.rot{transform:rotate(180deg)}
.p6{width:105mm;padding:7mm 7mm;display:flex;min-height:0}.wide{width:210mm;padding:7mm 7mm;display:flex}.wide .fit{column-gap:14mm}.full{flex:1;padding:8mm 8mm 4mm;display:flex;min-height:0}.full .fit{column-gap:5mm;column-rule:.3pt solid #bbb}
.fit{flex:1;min-width:0;min-height:0;overflow:hidden}.ins{font-size:7pt;color:#444;padding:0 8mm 4mm;margin:0}
h1{font-size:2.4em;margin:0}.sub{font-size:1.2em;font-style:italic;margin:0}.sub2{margin:0 0 .5em}.big{font-size:1.4em;margin:.1em 0}h2{font-size:1.15em;margin:0 0 .3em;border-bottom:.6pt solid #000}h3{font-size:1em;margin:.55em 0 .1em;break-after:avoid}h3 span{font-weight:400}p{margin:.18em 0}ul{margin:.1em 0;padding-left:1.15em}li{margin:.1em 0}li .sub{font-size:1em;font-style:normal;margin-left:.5em}table{border-collapse:collapse;width:100%}td,th{border:.4pt solid #777;padding:.1em .35em;text-align:left;vertical-align:top}i{font-style:normal}'''

CSS8 = CSS4 + '''.sl{width:%smm;height:%smm;overflow:hidden;position:relative}.sl>.in{position:absolute;top:0;height:%smm;display:flex}
.pg{width:%smm;height:%smm;padding:8mm 6.5mm 6mm;display:flex}.flow{width:%smm;height:%smm;padding:8mm 6.5mm 6mm;display:flex}.flow .fit{column-gap:13mm}
.pn{position:absolute;bottom:2.2mm;width:100%%;text-align:center;font-size:7pt;font-weight:700}''' % (PW, PH, PH, PW, PH, 6 * PW, PH)
DRUK8 = '<p class="ins">Druk: dwustronnie, odwracanie po krótkiej krawędzi. Strona z okładką do siebie, okładka w prawym dolnym rogu. Górną połowę zegnij do tyłu, potem lewą połowę do tyłu. Rozetnij górne zgięcie.</p>'


def ksiazka8(name, front, flow, back, css='', mx=(13, 12, 10)):
    flow += DRUK8
    def flowpage(k):
        return '<div class="sl"><div class="in" style="left:-%smm"><div class="flow"><div class="fit" style="column-count:6" data-max="%s" data-min="5" data-bal="0" data-name="opis">%s</div></div></div><div class="pn">%d</div></div>' % (k * PW, mx[1], flow, k + 2)
    def onepage(n, h, m):
        return '<div class="sl"><div class="pg"><div class="fit" data-max="%s" data-min="5" data-bal="0" data-name="%s">%s</div></div></div>' % (m, n, h)
    P8 = {1: onepage('okładka', front, mx[0]), 8: onepage('tył', back, mx[2])}
    for k in range(6): P8[k + 2] = flowpage(k)
    def row(l, r, rot): return '<div class="half%s">%s%s</div>' % (' rot' if rot else '', P8[l], P8[r])
    render('<!doctype html><html lang="pl"><head><meta charset="utf-8"><style>%s%s</style></head><body><section class="page noclip">%s%s</section><section class="page noclip">%s%s</section>%s</body></html>' % (
        CSS8, css, row(4, 5, 1), row(8, 1, 0), row(2, 7, 1), row(6, 3, 0), FIT_JS), name)
