"""Cevap sesleri (assets/sounds): kısa, yumuşak, marimba benzeri tonlar. Yalnızca stdlib.

Kullanım: python scripts/make-answer-sounds.py assets/sounds
"""
import math, struct, sys, wave

RATE = 44100


def note(freq, start, dur, amp, decay, partials=((1, 1.0), (4.0, 0.18), (10.0, 0.04))):
    """Hızlı atak + üstel sönüm; yüksek kısmi sesler daha hızlı söner (marimba)."""
    out = {}
    n0 = int(start * RATE)
    for i in range(int(dur * RATE)):
        t = i / RATE
        attack = min(1.0, t / 0.004)
        v = 0.0
        for mult, a in partials:
            v += a * math.sin(2 * math.pi * freq * mult * t) * math.exp(-t * decay * (1 + (mult - 1) * 0.6))
        out[n0 + i] = amp * attack * v
    return out


def render(notes, total, peak, path):
    buf = [0.0] * int(total * RATE)
    for n in notes:
        for i, v in n.items():
            if i < len(buf):
                buf[i] += v
    m = max(abs(x) for x in buf) or 1
    # Son 30 ms'de yumuşak kapanış: tıklama olmasın
    fade = int(0.03 * RATE)
    for k in range(fade):
        buf[-fade + k] *= 1 - k / fade
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(x / m * peak * 32767)) for x in buf))


out = sys.argv[1]
# Doğru: G5 → C6, yükselen dörtlü; parlak ama yumuşak
render([note(783.99, 0.0, 0.45, 0.8, 9), note(1046.5, 0.085, 0.42, 1.0, 8)], 0.52, 0.70, out + '/correct.wav')
# Yanlış: E4 → C4, inen; daha kısa, daha kuru, daha sessiz
render([note(329.63, 0.0, 0.30, 1.0, 12, ((1, 1.0), (2.0, 0.25), (3.0, 0.08))),
        note(261.63, 0.11, 0.32, 1.0, 11, ((1, 1.0), (2.0, 0.25), (3.0, 0.08)))], 0.45, 0.55, out + '/wrong.wav')
print('ok')
