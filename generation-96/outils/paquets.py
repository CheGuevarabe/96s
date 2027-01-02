# Prépare l'aperçu : python3 paquets.py <dossier pub> <ordre.json>. Regroupe les images, dans l'ordre où elles apparaissent.
import base64, json, os, shutil, sys
P, O = sys.argv[1].rstrip('/') + '/', json.load(open(sys.argv[2])); vu, n, ou = set(), 0, {}
shutil.rmtree(P + 'paquets', ignore_errors=True); os.makedirs(P + 'paquets')
def pose(l):
    global n
    open(f'{P}paquets/p{n}.js', 'w').write('export default {\n' + ',\n'.join(f"{k}:'data:image/webp;base64,{base64.b64encode(open(P + f, 'rb').read()).decode()}'" for k, f in l) + '\n}\n')
    for k, _ in l: ou[k] = f'p{n}'
    n += 1
for salles in O.values():
    for s in salles:
        lot, poids = [], 0
        for f in s:
            k = os.path.basename(f)[:-5]
            if k in vu or not f.startswith(('affiches', 'livres', 'manga', 'pochettes', 'scenes', 'herbier', 'turrell/fame')): continue
            vu.add(k); lot.append((k, f)); poids += os.path.getsize(P + f)
            if len(lot) == 8 or poids > 420000: pose(lot); lot, poids = [], 0
        if lot: pose(lot)
t = open(P + 'js/images.js').read(); a = t.index('export const PAQUETS'); open(P + 'js/images.js', 'w').write(t[:a] + 'export const PAQUETS = ' + json.dumps(ou, separators=(',', ':')) + '\n')
print(n, 'paquets', len(ou), 'images', max(os.path.getsize(f'{P}paquets/p{i}.js') for i in range(n)) // 1024, 'Ko au plus')
