#!/usr/bin/env python3
"""Turns film/script.txt into src/data.json, film/narration.txt and out/chapters.txt.

  python3 scripts/build.py narration                  write film/narration.txt for the voice
  python3 scripts/build.py estimate                   guess the timing, to preview without audio
  <venv>/bin/python scripts/build.py audio FILE.mp3   real timing from the finished voice
                                                      (needs faster-whisper, which the voice kit installs)
"""
import difflib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda *p: os.path.join(ROOT, *p)
FPS = 30
errors, warnings = [], []

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split()

def number(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + number(n % 100))
    for size, name in ((10**9, "billion"), (10**6, "million"), (1000, "thousand")):
        if n >= size: return number(n // size) + " " + name + ("" if n % size == 0 else " " + number(n % size))

def words(text):
    text = re.sub(r"(?<=\d),(?=\d)", "", text.lower().replace("\u2019", "'"))
    text = re.sub(r"\d+", lambda m: " " + number(int(m[0][:12])) + " ", text)
    return [w for w in re.findall(r"[a-z']+", text) if w != "and"]

# Never end a line on these: they belong with the next word.
GLUE = re.compile(r"(?i)[$\u00a3]?[\d,.]*\d|a|an|the|day|of|to|your|about|and|but|or|in|on|at")

def balance(text):
    if " / " in text: return text.replace(" / ", "\n")
    if len(text) <= 38: return text
    w = text.split(" ")
    cuts = [(" ".join(w[:i]), " ".join(w[i:])) for i in range(2, len(w) - 1) if not GLUE.fullmatch(w[i - 1])]
    return "\n".join(min(cuts, key=lambda c: abs(len(c[0]) - len(c[1])))) if cuts else text

def parse():
    caps, days, scenes, stage = [], [], [], 0
    for n, raw in enumerate(open(at("film", "script.txt"), encoding="utf-8"), 1):
        s = raw.strip()
        if s.startswith("#"): continue
        if not s:
            if caps and caps[-1]["stage"] == stage: stage += 1
        elif s.startswith("@day"):
            head, _, title = s[4:].partition("|")
            m = re.fullmatch(r"\s*([A-Za-z]+ )?\s*(-?\d+)\s*", head)
            if not m: errors.append(f"line {n}: write '@day 12 | Title'"); continue
            days.append(dict(word=(m[1] or "Day").strip(), day=int(m[2]), title=title.strip(), cap=len(caps)))
        elif s.startswith("@scene"):
            try: spec = json.loads(s[6:])
            except ValueError as e: errors.append(f"line {n}: scene is not valid JSON ({e})"); continue
            if spec.pop("same", False) and scenes: spec = {**scenes[-1]["spec"], **spec}
            scenes.append(dict(spec=spec, cap=len(caps), line=n))
        elif s.startswith("@"): errors.append(f"line {n}: unknown command")
        else:
            show, _, say = s.partition(" || ")
            text = balance(show.strip()); lines = text.split("\n")
            if len(lines) > 2: errors.append(f"line {n}: more than 2 lines")
            for l in lines:
                if len(l) > 42: errors.append(f"line {n}: '{l}' is {len(l)} characters; split the caption")
                elif len(l) > 38: warnings.append(f"line {n}: '{l}' is {len(l)} characters (aim for 38)")
            if len(lines) == 2 and any(" " not in l for l in lines): warnings.append(f"line {n}: one word alone on a line")
            if len(show.split()) > 13: warnings.append(f"line {n}: {len(show.split())} words (aim for 12)")
            if not say and re.search(r"\d", show): warnings.append(f"line {n}: has a numeral but no ' || ' spoken version")
            caps.append(dict(text=text, say=(say or show.replace(" / ", " ")).strip(), stage=stage))
    if not caps: errors.append("no captions")
    if not scenes or scenes[0]["cap"] != 0: errors.append("the first caption needs an @scene line before it")
    if not days or days[0]["cap"] != 0: errors.append("the first caption needs an @day line before it")
    for what in (days, scenes):
        for x in what:
            if x["cap"] >= len(caps): errors.append("an @day or @scene line at the end has no caption after it")
    return caps, days, scenes

def narration(caps):
    out, last = [], 0
    for c in caps:
        if c["stage"] != last: out.append("\n\n"); last = c["stage"]
        elif out: out.append(" ")
        out.append(c["say"])
    return "".join(out) + "\n"

def estimate(caps):
    t, last = 0.4, 0
    for c in caps:
        if c["stage"] != last: t += 0.9; last = c["stage"]
        c["t0"] = t; t += max(0.7, len(c["say"]) / 14.5); c["t1"] = t
        t += 0.3 if c["say"][-1] in ".?!" else 0.08
    return t + 1

def align(caps, mp3):
    import numpy as np
    from faster_whisper import WhisperModel
    # Decoded with ffmpeg, because faster-whisper's own decoder breaks with newer PyAV versions.
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    segs, _ = WhisperModel("base.en", compute_type="int8").transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=1, condition_on_previous_text=False)
    heard = []
    for seg in segs:
        for w in seg.words:
            parts = words(w.word)
            for i, p in enumerate(parts):
                step = (w.end - w.start) / len(parts)
                heard.append((p, w.start + i * step, w.start + (i + 1) * step))
    want = [(w, i) for i, c in enumerate(caps) for w in words(c["say"])]
    length = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
    times = [None] * len(want)
    for b in difflib.SequenceMatcher(None, [w for w, _ in want], [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for j in range(b.size): times[b.a + j] = heard[b.b + j][1:]
    hit = sum(t is not None for t in times)
    print(f"matched {hit} of {len(want)} spoken words")
    if hit < 0.9 * len(want): errors.append("under 90% of the words matched: check that the audio and script.txt are the same narration")
    i = 0
    while i < len(times):  # words misheard: share the gap between their neighbours
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None: j += 1
            a = times[i - 1][1] if i else 0.0
            b = times[j][0] if j < len(times) else length
            step = max(0.0, b - a) / (j - i)
            for n in range(i, j): times[n] = (a + (n - i) * step, a + (n - i + 1) * step)
            i = j
        else: i += 1
    for n, c in enumerate(caps):
        mine = [t for t, (_, k) in zip(times, want) if k == n]
        if not mine: errors.append(f"no spoken words in caption: {c['text']}"); continue
        c["t0"], c["t1"] = mine[0][0], mine[-1][1]
    return length + 1

def finish(mode, caps, days, scenes, seconds, audio):
    fr = lambda t: round(t * FPS)
    total = fr(seconds)
    captions = [dict(text=c["text"], start=fr(c["t0"]), end=max(fr(c["t0"]) + 1, fr(c["t1"]))) for c in caps]
    for a, b in zip(captions, captions[1:]):
        if b["start"] < a["end"]: a["end"] = max(a["start"] + 1, b["start"])
        if b["start"] <= a["start"]: errors.append(f"captions out of order near: {b['text']}")
    first = lambda x: 0 if x["cap"] == 0 else captions[x["cap"]]["start"]
    cuts = [first(s) for s in scenes] + [total]
    data = dict(duration=total, audio=audio, captions=captions,
                days=[dict(word=d["word"], day=d["day"], start=first(d)) for d in days],
                scenes=[dict(s["spec"], start=cuts[i], end=cuts[i + 1]) for i, s in enumerate(scenes)])
    for s, d in zip(scenes, data["scenes"]):
        n = (d["end"] - d["start"]) / FPS
        if n > 9: warnings.append(f"line {s['line']}: scene lasts {n:.1f}s; add a cut (calm shots hold 4 to 8 seconds)")
        if n < 0.5: warnings.append(f"line {s['line']}: scene lasts only {n:.1f}s")
    clock = lambda f: f"{f // FPS // 60}:{f // FPS % 60:02d}"
    lines = ["0:00 Cold open"] + [f"{clock(first(d))} {d['word']} {d['day']} \u00b7 {d['title']}" for d in days if d["title"] and d["cap"]]
    os.makedirs(at("out"), exist_ok=True)
    open(at("out", "chapters.txt"), "w", encoding="utf-8").write(("ESTIMATED\n" if mode == "estimate" else "") + "\n".join(lines) + "\n")
    json.dump(data, open(at("src", "data.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{len(captions)} captions, {len(scenes)} scenes, {clock(total)} long")

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode not in ("narration", "estimate", "audio") or (mode == "audio" and len(sys.argv) < 3): sys.exit(__doc__)
    caps, days, scenes = parse()
    if not errors:
        text = narration(caps)
        open(at("film", "narration.txt"), "w", encoding="utf-8").write(text)
        print(f"{len(text.split())} words, about {len(text.split()) / 140:.1f} minutes")
        if mode == "estimate": finish(mode, caps, days, scenes, estimate(caps), None)
        if mode == "audio":
            os.makedirs(at("public"), exist_ok=True)
            if os.path.abspath(sys.argv[2]) != at("public", "narration.mp3"): shutil.copy(sys.argv[2], at("public", "narration.mp3"))
            seconds = align(caps, at("public", "narration.mp3"))
            if not errors: finish(mode, caps, days, scenes, seconds, "narration.mp3")
    for w in warnings: print("WARNING", w)
    for e in errors: print("ERROR", e)
    sys.exit(1 if errors else 0)

main()
