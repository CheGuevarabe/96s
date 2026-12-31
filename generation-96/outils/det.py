import onnxruntime as ort,numpy as np
from PIL import Image
try: import pillow_avif
except: pass
Image.MAX_IMAGE_PIXELS=None
S={}
def masque(im,m='isnet'):
    if m not in S:
        so=ort.SessionOptions(); so.intra_op_num_threads=8
        S[m]=ort.InferenceSession('mod/isnet-general-use.onnx' if m=='isnet' else 'mod/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx',so,providers=['CPUExecutionProvider'])
    a=np.asarray(im.convert('RGB').resize((1024,1024),3),np.float32)/255
    a=(a-.5) if m=='isnet' else (a-[.485,.456,.406])/[.229,.224,.225]
    o=S[m].run(None,{S[m].get_inputs()[0].name:a.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    if m!='isnet': o=1/(1+np.exp(-o))
    else: o=(o-o.min())/(o.max()-o.min()+1e-6)
    return Image.fromarray((o*255).clip(0,255).astype('uint8')).resize(im.size,3)
