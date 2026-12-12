import soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kmodel/kokoro.onnx", "kmodel/voices.bin")
lines = {
 "l1": "Most coffee tastes like... nothing.",
 "l2": "Meet the fire.",
 "l3": "Small-batch beans, roasted over open flame.",
 "l4": "Bold.", "l5": "Smoky.", "l6": "Smooth.",
 "l7": "Blaze.", "l8": "Light up your morning.",
}
for v in ["am_michael", "am_fenrir"]:
    for key, txt in lines.items():
        a, sr = k.create(txt, voice=v, speed=1.05, lang="en-us")
        sf.write(f"vo/{v}_{key}.wav", a, sr)
        print(v, key, round(len(a)/sr, 2))
