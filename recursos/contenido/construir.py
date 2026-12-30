# Convierte los .txt de esta carpeta en recursos/datos/datos.js
# Uso: python construir.py   (necesita el paquete piper-tts solo para la transcripción fonética)
import re,json,glob,os,sys,hashlib
A=os.path.dirname(os.path.abspath(__file__)); os.chdir(A)
try:
    from piper.phonemize_espeak import EspeakPhonemizer
    PH=EspeakPhonemizer()
except ImportError: sys.exit('Falta piper-tts: pip install piper-tts')
L=['it','ca','va','arn','arg'] # lenguas escritas en los .txt; el español (cas) sale de la columna es
LC=L+['cas']
# nombres españoles cuyo género no se deduce de la terminación
FEMX=set('leche carne nieve noche tarde calle llave gente mano fiebre fe ley mujer madre sal clase luz voz flor nube torre fuente suerte muerte sangre paz red vez raíz imagen hambre parte mente frase base crisis síntesis tesis hipótesis vacaciones tos razón lumbre nariz piel labor costumbre miel hacha sed foto serie especie superficie'.split())
MASX=set('día mapa problema poema clima tema sistema idioma planeta programa dilema fantasma'.split())
def genero(es):
    n=es.split()[0].split(',')[0]
    if n in FEMX: return 'f'
    if n in MASX: return 'm'
    return 'f' if re.search('(a|ión|dad|tad|tud|umbre|ez|eza)$',n) and not n in('pez','juez','avión','camión','ajedrez') else 'm'
def parte(c,k):
    c=c.strip()
    if '{' in c: return re.sub(r'\{([^{}~]*)~([^{}~]*)\}',lambda m:m[k+1],c)
    return c.split('~')[k] if '~' in c else c
def cols(r):
    p=r.split('|'); assert len(p)==5,r
    return dict(es=p[0].strip(),it=p[1].strip(),ca=parte(p[2],0),va=parte(p[2],1),arn=p[3].strip(),arg=p[4].strip())
V='aeiouàáèéìíòóùúïü'
SIN={'farmacia':'farmàcia','musica':'mùsica','maquina':'màquina','pagina':'pàgina','rapid':'ràpid','pèrder-se':'pèrder-se','libre':'libre','joen':'joèn_','rapida':'ràpida','examen':'exàmen','autobús':'autobús','origen':'orígen','deluns':'delúns','dimars':'dimàrs','dijaus':'dijàus','abans':'abàns','pantalons':'pantalóns'}
def arn(w,verbo):
    if ' ' in w: return ' '.join(arn(x,verbo) for x in w.split())
    if '-' in w: a,b=w.split('-',1); return arn(a,verbo)+' '+arn(b,False).replace('ˈ','')
    w=w.lower(); w=SIN.get(w,w); jo=w.endswith('_'); w=w.strip('_')
    if w=='joèn': w='joen'
    o=[];i=0;n=len(w)
    ac={'à':'a','á':'a','è':'ɛ','é':'e','í':'i','ò':'ɔ','ó':'u','ú':'y','ù':'y','ï':'i','ü':'y'}
    simple={'a':'a','e':'e','i':'i','o':'u','u':'y'}
    while i<n:
        r=w[i:]; c=w[i]; nx=w[i+1] if i+1<n else ''; pv=w[i-1] if i else ''
        def e(s,k=1):
            nonlocal i; o.append(s); i+=k
        if r[:3]=='ish': e('ʃ',3)
        elif r[:2]=='sh': e('ʃ',2)
        elif r[:2]=='lh': e('ʎ',2)
        elif r[:2]=='nh': e('ɲ',2)
        elif r[:2]=='ch': e('tʃ',2)
        elif r[:2]=='th': e('t',2)
        elif r[:2]=='tz': e('ts',2)
        elif r[:2] in('tg','tj'): e('dʒ',2)
        elif r[:2]=='ss': e('s',2)
        elif r[:2]=='rr': e('r',2)
        elif r[:2]=='qu': e('k' if r[2:3] in 'eèéií' and r[2:3] else 'kw',2)
        elif r[:2]=='gu' and r[2:3] and r[2:3] in 'eèéií': e('ɡ',2)
        elif r[:2]=='gu' and r[2:3] and r[2:3] in 'aàoò': e('ɡw',2)
        elif c=='c': e('s' if nx and nx in 'eèéií' else 'k')
        elif c=='ç': e('s')
        elif c=='g': e('ʒ' if nx and nx in 'eèéií' else 'ɡ')
        elif c=='j': e('ʒ')
        elif c=='s': e('z' if pv and pv in V and nx and nx in V else 's')
        elif c=='x': e('ɡz' if pv and pv in V and nx and nx in V else 'ks')
        elif c=='r': e('r' if i==0 else 'ɾ')
        elif c=='v': e('b' if i==0 or pv=='n' else 'β')
        elif c=='n' and i==n-1: e('n' if pv=='r' else 'ŋ')
        elif r=='ng': e('ŋ',2)
        elif c in 'dgb' and i==n-1: e({'d':'t','g':'k','b':'p'}[c])
        elif c=='u' and pv and pv in V: e('w')
        elif c=='u' and nx and nx in V: e('y' if w in('lua','ua') else 'w')
        elif c=='i' and pv and pv in V and w[max(0,i-2):i] not in('qu','gu'): e('j')
        elif c in ac: e(('ˈ' if c not in 'ïü' else '')+ac[c])
        elif c in simple: e(simple[c])
        elif c=='·' or c=="'": i+=1
        else: e(c)
    if verbo and w[-1]=='r' and o[-1]=='ɾ': o.pop()
    vs=[k for k,x in enumerate(o) if x.lstrip('ˈ') in('a','e','i','y','ɛ','ɔ','u')]
    if not any('ˈ' in x for x in o) and vs:
        fin=w[-1]; k=vs[-1] if (verbo and w[-1]=='r') or fin not in 'aeios' else (vs[-2] if len(vs)>1 else vs[-1])
        if fin=='s' and len(vs)>1: k=vs[-2]
        if fin in 'iu' and o[-1] in 'jw': k=vs[-1]
        o[k]='ˈ'+o[k]
    # la marca de intensidad va delante del ataque de la sílaba
    for k,x in enumerate(o):
        if x.startswith('ˈ') and len(vs)>1:
            j=k; VO=set('aeiyɛɔu')
            if j>0 and o[j-1][-1] not in VO:
                j-=1
                if o[j] in('ɾ','l','w','j') and j>0 and o[j-1] in('p','b','β','t','d','k','ɡ','f','h','ʃ'): j-=1
            o[k]=x[1:]; o[j]='ˈ'+o[j]; break
        elif x.startswith('ˈ'): o[k]=x[1:]
    return ''.join(o)
ESD={a.translate(str.maketrans('áéíóú','aeiou')):a for a in 'conóixer rápido médico teléfono páchina máquina mósica época exército'.split()}
FIJA={('arn','laguens'):'laˈɡwens',('arg','muit'):'ˈmujt',('arg','muito'):'ˈmujto'}
def ipa(w,c,v):
    if (c,w) in FIJA: return FIJA[c,w]
    if c=='arn': return arn(w,v)
    if c=='arg': w=ESD.get(w,w).replace('óix','óx')
    s=' '.join(''.join(x) for x in PH.phonemize({'it':'it','ca':'ca','va':'ca-va','arg':'an','cas':'es'}[c],w))
    s=s.replace('ʲ','').replace('ʰ','').strip()
    if c=='arg' and re.search('[eoóu]ix|óx',w): s=s.replace('ks','ʃ')
    if c=='it': s=re.sub('ʊˈɔ','wˈɔ',s).replace('ʊ','u').replace('ɪ','i').replace('ˌ','')
    s=re.sub(r'(.)ːˈ',r'\1\1ˈ',s)
    # ˈ delante del ataque
    s=re.sub(r"((?:[pbtdkɡɣβðf][rɾl])|dʒ|tʃ|ts|dz|[^\saeiouɐəɛɔʊɪˈˌː])?([wj]?)ˈ",lambda m:'ˈ'+(m[1] or '')+m[2],s)
    s=re.sub(r"((?:[pbtdkɡɣβðf][rɾl])|dʒ|tʃ|ts|dz|[^\saeiouɐəɛɔʊɪˈˌː])?([wj]?)ˌ",lambda m:'ˌ'+(m[1] or '')+m[2],s)
    s=re.sub(r'(^| )sˈ',r'\1ˈs',s)
    return s
D=dict(u=[],g={},l=[])
for f in sorted(glob.glob('u?.txt')):
    for ln in open(f,encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln: continue
        k,r=ln[0],ln[2:]
        if k=='#':
            n,niv,t,tema,_=r.split('|'); U=dict(n=int(n),nivel=niv,t=t,tema=tema,w=[],d=[]); D['u'].append(U)
        elif k=='W':
            c=cols(r); es,cat=c['es'].rsplit(':',1); w=dict(es=es,cat=cat)
            for l in L:
                p=(c[l]+'::').split(':'); w[l]=[p[0],p[1],ipa(p[0],l,cat=='v')]+([p[2]] if p[2] and l=='it' else [])
            w['cas']=[es,genero(es) if cat=='n' else '',ipa(es,'cas',cat=='v')]; w['cas'][1]='' if es in('artista','poeta') else w['cas'][1]; U['w'].append(w)
        elif k=='E': U['w'][-1]['e']=cols(r)
        elif k=='D': U['d'].append(cols(r))
# las frases de la gramática que ya están en el curso no repiten su traducción
FR={l:{} for l in LC}
for u in D['u']:
    for o in [w['e'] for w in u['w']]+u['d']:
        for l in L: FR[l][o[l]]=o['es']
        FR['cas'][o['es']]=o['es']
for ln in open('l.txt',encoding='utf8'):
    if ln[0]=='E':
        o=cols(ln[2:].rstrip('\n')); FR['cas'][o['es']]=o['es']
        for l in L: FR[l][o[l]]=o['es']
AVI=[]
def busca(l,s,n):
    if s not in FR[l]: AVI.append((l,n,s))
    return FR[l].get(s,'')
for l in LC:
    k=1 if l=='va' else 0; T=[]
    for ln in open(f"g_{ {'va':'ca','cas':'es'}.get(l,l) }.txt",encoding='utf8'):
        ln=re.sub(r'^(.*?) ¦ .*$',r'\1',ln.rstrip('\n')) # detrás de ¦ van las traducciones, que lee gramatica.js
        ln=re.sub(r'\{([^{}~]*)~([^{}~]*)\}',lambda m:m[k+1].strip(),ln.rstrip('\n'))
        if not ln: continue
        if ln[:2]=='##':
            n,t=ln[3:].split('|'); G=dict(n=int(n),t=t,T=[],R=[],B=[],E=[],C=[],X=[],Q=[]); T.append(G); continue
        c=ln[0]; r=ln[2:]
        if ln[1] in 'cv':
            if (ln[1]=='v')!=(l=='va'): continue
            r=ln[3:]
        if c in 'TRCX': G[c].append(r.strip())
        elif c=='B': G['B'].append(r.split(';'))
        elif c=='E': a,_,b=r.partition(' = '); G['E'].append([a,b or busca(l,a,G['n'])])
        elif c=='Q':
            q=r.split('|')
            if len(q)==2: q.insert(1,busca(l,re.sub(r'\[([^/\]]+)[^\]]*\]',r'\1',q[0]),G['n']))
            G['Q'].append(['q']+q)
        elif c=='M': G['Q'].append(['m']+r.split('|'))
    assert len(T)==24,(l,len(T))
    for g in T:
        assert len(g['Q'])==6,(l,g['n'],len(g['Q'])); w={len(b) for b in g['B']}; assert len(w)==1,(l,g['n'],g['B'])
    D['g'][l]=T
if AVI: print('SIN FRASE',len(AVI),*AVI,sep='\n')
for ln in open('l.txt',encoding='utf8'):
    ln=ln.rstrip('\n'); 
    if not ln: continue
    k,r=ln[0],ln[2:]
    if k=='#': n,niv,t=r.split('|'); X=dict(n=int(n),nivel=niv,t=t,s=[],p=[]); D['l'].append(X)
    elif k=='E': X['s'].append(cols(r))
    elif k=='P': X['p'].append(r.split('|'))
# básicos: palabras y frases sueltas, en paquetes
D['b']=[]
for ln in open('b.txt',encoding='utf8'):
    ln=ln.rstrip('\n')
    if not ln: continue
    if ln[0]=='#':
        h=ln[2:].split('|'); X=dict(id=h[0],t=h[1],ic=h[2],f=len(h)>3,w=[]); D['b'].append(X); continue
    c=cols(ln); assert all(c.values()),ln
    X['w'].append({k:v for k,v in c.items() if v!='-'})
# palabras cultas: W tipo|registro|lengua y étimo, c la palabra, e la frase con [culta/corriente], m el significado
D['k']=[]
for ln in open('cultas.txt',encoding='utf8'):
    k,r=ln[0],ln[2:].rstrip('\n')
    if k=='#': a,b,t=r.split('|'); KT=dict(id=a,ic=b,t=t,w=[]); D['k'].append(KT)
    elif k=='W': a,b,o=r.split('|'); KW=dict(t=a,r=b,o=o); KT['w'].append(KW)
    elif k=='c':
        for l,x in cols(r).items():
            if x!='-':
                p=(x+'::').split('::'); KW['cas' if l=='es' else l]=[p[0],'',ipa(p[0],'cas' if l=='es' else l,KW['t']=='v')]+([p[1]] if p[1] else [])
    elif k=='e':
        KW['e']={('cas' if l=='es' else l):x for l,x in cols(r).items() if x!='-'}
        for l,x in KW['e'].items(): assert re.fullmatch(r'[^\[\]]*\[[^\[\]/]+/[^\[\]/]+\][^\[\]]*',x),(l,x)
        assert set(KW['e'])=={l for l in LC if l in KW},ln
    elif k=='m': KW['m']=cols(r)
for l in LC: assert len({w[l][0] for T_ in D['k'] for w in T_['w'] if l in w})==sum(l in w for T_ in D['k'] for w in T_['w']),l
D['p']=json.load(open('pron.json',encoding='utf8'))
FON={}
for X in D['b']:
    if not X['f']:
        for w in X['w']: w['f']={l:ipa(w[l],l,X['id']=='verb') for l in L if l in w}|{'cas':ipa(w['es'],'cas',False)}
VOC={l:{w[l][0]:w[l][2] for u in D['u'] for w in u['w']}|{w[l]:w['f'][l] for X in D['b'] if not X['f'] for w in X['w'] if l in w} for l in L}
VOC['cas']={w['es']:w['cas'][2] for u in D['u'] for w in u['w']}|{w['es']:w['f']['cas'] for X in D['b'] if not X['f'] for w in X['w']}
for l in LC:
    for r in D['p'][l]:
        for e in r[3]: assert e in VOC[l],(l,e)
        r[3]=[[e,VOC[l][e]] for e in r[3]]
D['v']=json.load(open('variedades.json',encoding='utf8')); D['c']=json.load(open('cultura.json',encoding='utf8'))
# comprobaciones de estructura
assert len(D['u'])==24
for u in D['u']:
    assert len(u['w'])==16 and len(u['d'])==5,(u['n'],len(u['w']),len(u['d']))
    for w in u['w']:
        for l in L:
            assert w[l][0] and w['e'][l] and not re.search('[{}~|:]',w[l][0]+w['e'][l]),(w['es'],l)
dup={}
for u in D['u']:
    for w in u['w']: dup.setdefault(w['es'],[]).append(u['n'])
print('duplicados:',{k:v for k,v in dup.items() if len(v)>1})
s=json.dumps(D,ensure_ascii=False,separators=(',',':'))
open('../datos/datos.js','w',encoding='utf8').write('window.LV='+s+';\n')
# lista de frases con voz
aud={}
for l in ('it','ca','va','cas'):
    es='es' if l=='cas' else l
    S=[]
    for u in D['u']:
        for w in u['w']: S+=[w[l][0],w['e'][es]]
        S+=[d[es] for d in u['d']]
    for g in D['g'][l]: S+=[e[0] for e in g['E']]
    for x in D['l']: S+=[d[es] for d in x['s']]
    for X in D['b']: S+=[w[es] for w in X['w'] if es in w]
    S+=[x for T_ in D['k'] for w in T_['w'] if l in w for x in (w[l][0],re.sub(r'\[([^/]+)/[^\]]+\]',r'\1',w['e'][l]))]
    aud[l]={hashlib.md5(x.encode()).hexdigest()[:8]:x for x in S}
if len(sys.argv)>1: json.dump(aud,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False)
print(len(s)//1024,'KB',{l:len(v) for l,v in aud.items()})
if len(sys.argv)>2:
    for l in L: print(l,' '.join(w[l][0]+'/'+w[l][2]+'/' for u in D['u'] for w in u['w'])[:int(sys.argv[2])])
