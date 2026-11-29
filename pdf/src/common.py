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


def render(html_text, pdf_name, show=True):
    src = OUT / 'src' / (pdf_name + '.html')
    io.open(src, 'w', encoding='utf8').write(html_text)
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
    pdf = OUT / (pdf_name + '.pdf')
    subprocess.run(base + ['--no-pdf-header-footer', '--print-to-pdf=' + str(pdf), url], capture_output=True)
    if show:
        print(pdf, os.path.getsize(pdf) // 1024, 'kB')
        for k, v in sorted(rep.items(), key=lambda t: float(t[1].rstrip('!')))[:14]:
            print('  ', v, k)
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
