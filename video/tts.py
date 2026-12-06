"""Voice-over for the videos, made with Kokoro (an open text-to-speech model that runs offline, free).

    python tts.py lines.json out_dir

lines.json is a list of {"id": "...", "text": "..."}. Writes out_dir/<id>.wav for each line and
prints {"<id>": seconds, ...} as JSON. The model files come from the kokoro-onnx releases
(the workflow downloads them into video/models/).
"""
import json
import os
import sys

import soundfile as sf
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
models = os.environ.get("KOKORO_DIR", os.path.join(here, "models"))
voice = os.environ.get("VOICE", "am_michael")
speed = float(os.environ.get("VOICE_SPEED", "1.08"))

lines = json.load(open(sys.argv[1]))
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
kokoro = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
lengths = {}
for line in lines:
    audio, rate = kokoro.create(line["text"], voice=voice, speed=speed, lang="en-us")
    sf.write(os.path.join(out, line["id"] + ".wav"), audio, rate)
    lengths[line["id"]] = round(len(audio) / rate, 3)
print(json.dumps(lengths))
