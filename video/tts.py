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
# A voice name, or a blend such as "af_bella:0.6+af_heart:0.4" (weights of the voices' styles).
voice = os.environ.get("VOICE", "af_bella:0.6+af_heart:0.4")
speed = float(os.environ.get("VOICE_SPEED", "1.22"))

lines = json.load(open(sys.argv[1]))
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
kokoro = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
if "+" in voice or ":" in voice:
    parts = [p.split(":") for p in voice.split("+")]
    style = sum(kokoro.get_voice_style(q[0]) * (float(q[1]) if len(q) > 1 else 1.0) for q in parts)
    voice = style / sum(float(q[1]) if len(q) > 1 else 1.0 for q in parts)
lengths = {}
for line in lines:
    audio, rate = kokoro.create(line["text"], voice=voice, speed=speed, lang="en-us")
    sf.write(os.path.join(out, line["id"] + ".wav"), audio, rate)
    lengths[line["id"]] = round(len(audio) / rate, 3)
print(json.dumps(lengths))
