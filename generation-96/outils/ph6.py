import sys; from tirage import *; from det import masque
I=lambda n:Image.open(f'im6/{n}.png').convert('RGB')
def cr(n,b): i=I(n); w,h=i.size; return i.crop([int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)])
def up(i,k=1.5): return i.resize((int(i.width*k),int(i.height*k)),3)
J={
 'kitano-face':lambda:decoupe('kitano-face',I('film23'),seed=201,px=1150,sat=1.1),
 'kitano-sourire':lambda:decoupe('kitano-sourire',I('film1'),seed=202,px=1100,sat=1.1),
 'kitano-camera':lambda:decoupe('kitano-camera',I('film42'),seed=203,px=1250,sat=1.2),
 'kitano-arri':lambda:decoupe('kitano-arri',I('film37'),seed=204,px=1200,sat=1.2),
 'kitano-lunettes':lambda:decoupe('kitano-lunettes',I('film64'),seed=205,px=1250,sat=1.15),
 'kitano-couronne':lambda:arrache('kitano-couronne',I('film62'),seed=206,px=1250,sat=1.3),
 'kitano-feu':lambda:arrache('kitano-feu',I('seq10'),seed=207,px=1200,sat=1.15),
 'kitano-revolver':lambda:arrache('kitano-revolver',I('film31'),seed=208,px=1150,sat=1.15),
 'kitano-cerf':lambda:decoupe('kitano-cerf',I('film60'),seed=209,px=1200,sat=1.25),
 'kitano-tournage':lambda:arrache('kitano-tournage',I('film56'),seed=210,px=1150,sat=1.2),
 'turrell':lambda:decoupe('turrell',I('fame39'),seed=211,px=1150,mono=True,virage=.25),
 'canonne':lambda:decoupe('canonne',I('racine116'),seed=212,px=1200,mono=True,virage=.25),
 'chable':lambda:decoupe('chable',cr('racine103',(.5,0,1,.95)),seed=213,px=1100,mono=True,virage=.25),
 'brac':lambda:decoupe('brac',I('racine47'),seed=214,px=1150,sat=1.15),
 'wangbing':lambda:decoupe('wangbing',I('film34'),seed=215,px=1150,sat=1.15),
 'depardon-mamiya':lambda:decoupe('depardon-mamiya',I('film66'),seed=216,px=1150,sat=1.1),
 'depardon-tournage':lambda:arrache('depardon-tournage',I('film33'),seed=217,px=1100,sat=1.1),
 'parkyeol':lambda:arrache('parkyeol',I('racine83'),seed=218,px=1100,sat=.8),
 'taxi':lambda:arrache('taxi',I('film24'),seed=219,px=1100,sat=1.25),
 'ile':lambda:arrache('ile',I('racine106'),seed=220,px=1200,sat=1.25),
 'ile2':lambda:arrache('ile2',I('racine48'),seed=221,px=1200,sat=1.15),
 'abordage':lambda:arrache('abordage',I('brac0'),seed=222,px=1250,sat=1.2),
 'oldboy':lambda:arrache('oldboy',I('film78'),seed=223,px=1000,sat=1.1),
 'mode':lambda:arrache('mode',I('film94'),seed=224,px=1100,sat=1.1),
 'paysan':lambda:arrache('paysan',I('film90'),seed=225,px=1050,sat=1.1),
 'vagabond':lambda:decoupe('vagabond',I('manga0'),seed=226,px=1100,mono=True,virage=0),
 'standing':lambda:arrache('standing',I('sport39'),seed=227,px=1250,sat=1.1),
 'kam31':lambda:decoupe('kam31',I('sport8'),seed=228,px=1250,sat=1.25),
 'shermantip':lambda:decoupe('shermantip',I('sport35'),seed=229,px=1250,sat=1.2),
 'walkman':lambda:None,
}
if __name__=='__main__':
    for n in sys.argv[1:]:
        try: J[n]()
        except Exception as e: print('ERR',n,repr(e),flush=True)
