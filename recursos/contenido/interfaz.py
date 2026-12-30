"""Construye recursos/idiomas/*.js a partir de recursos/contenido/interfaz.
es.txt: número y texto en castellano (la clave). 1.txt, 2.txt y 3.txt: número|it|arn|ca|arg|va
La columna va es opcional: si falta, sale del catalán con las equivalencias de la norma de la AVL."""
import re, json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'interfaz'); OUT = os.path.join(D, '..', '..', 'idiomas')
L = ['it', 'arn', 'ca', 'arg', 'va']
VA = dict(p.split('=') for p in '''avui=hui aquest=este aquesta=esta aquests=estos aquestes=estes meva=meua teva=teua seva=seua meves=meues teves=teues seves=seues aquí=ací
surt=ix sortir=eixir sortit=eixit veure=vore veuràs=voràs desar=guardar desa=guarda desat=guardat desada=guardada desen=guarden obre=obri tancar=tancar vuit=huit
perfecte=perfecte interès=interés anglès=anglés francès=francés aranès=aranés aragonès=aragonés després=després només=només mica=poc'''.split())
def va(s):
    s = s.replace("d'avui", "de hui")
    s = re.sub(r"(?<!\w)(\w+)", lambda m: (lambda w: (VA[w.lower()].capitalize() if w[0].isupper() else VA[w]) if w.lower() in VA else w)(m[1]), s)
    return s
es = {}
for l in open(os.path.join(D, 'es.txt'), encoding='utf8'):
    n, t = l.rstrip('\n').split(' ', 1); es[int(n)] = t.replace('\\n', '\n')
T = {u: {} for u in L}; vistos = set()
for f in ('1', '2', '3'):
    for l in open(os.path.join(D, f + '.txt'), encoding='utf8'):
        c = l.rstrip('\n').replace('\\n', '\n').split('|')
        if l.strip() and l[0] != '#': 
            n = int(c[0]); vistos.add(n); v = c[1:]; v += [va(v[2])] if len(v) == 4 else []
            for u, t in zip(L, v):
                if sorted(set(re.findall(r'\{\d\}', t))) != sorted(set(re.findall(r'\{\d\}', es[n]))): print('MARCAS', u, n, t)
                if re.search(r'[.:?]$', es[n]) and t[-1] != es[n][-1]: print('FINAL', u, n, t)
                T[u][es[n]] = t
# textos que no llevan número: la clave es la primera columna
for f in ('titulos.txt', 'textos.txt'):
    for l in open(os.path.join(D, f), encoding='utf8'):
        if not l.strip() or l[0] == '#': continue
        k, *v = l.rstrip('\n').split('|'); v += [va(v[2])] if len(v) == 4 else []; assert len(v) == 5, l
        for u, t in zip(L, v):
            if sorted(set(re.findall(r'\{\d\}', t))) != sorted(set(re.findall(r'\{\d\}', k))): print('MARCAS', u, t)
            if re.search(r'[.:?]$', k) and t[-1] != k[-1]: print('FINAL', u, t)
            T[u].setdefault(k, t)
print('faltan', sorted(set(es) - vistos), 'textos', len(es))
os.makedirs(OUT, exist_ok=True)
for u in L: open(os.path.join(OUT, u + '.js'), 'w', encoding='utf8', newline='\n').write(f"window.IDI.{u}=" + json.dumps(T[u], ensure_ascii=False, separators=(',', ':')) + ';\n')
