# podglad stron: python podglad.py plik.pdf katalog [numery]
import sys, pypdfium2 as P
d = P.PdfDocument(sys.argv[1]); print(len(d), 'stron')
for n in (map(int, sys.argv[3].split(',')) if len(sys.argv) > 3 else range(1, len(d) + 1)):
    d[n - 1].render(scale=1.15).to_pil().save('%s/p%02d.png' % (sys.argv[2], n))
