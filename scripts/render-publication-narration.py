"""Render public Markdown to reusable MP3 files, outside the website build.

Uses Kokoro locally (CPU). No API key or visitor-time synthesis.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1] / "publications"
VOICE = "af_heart"
ENGINE = "Kokoro-82M · " + VOICE


def narration_blocks(markdown):
    """Retain document content, speak link labels rather than URLs, and flatten tables."""
    markdown = re.sub(r"\[([^\]]+)\]\(https?://[^)\s]+\)", r"\1", markdown)
    markdown = re.sub(r"(?m)^\s*---+\s*$", "\n", markdown)
    markdown = re.sub(r"(?m)^#{1,6}\s+", "", markdown)
    markdown = re.sub(r"(?m)^\s*>\s?", "", markdown)
    markdown = re.sub(r"(?m)^\s*[-*+]\s+", "", markdown)
    markdown = re.sub(r"(?m)^\|\s*[: -]+(?:\|\s*[: -]+)+\|\s*$", "", markdown)
    markdown = re.sub(r"(?m)^\|(.+)\|\s*$", lambda m: ". ".join(
        cell.strip() for cell in m[1].split("|")) + ".", markdown)
    markdown = re.sub(r"\*\*([^*]+)\*\*|\*([^*\n]+)\*|\x60([^\x60\n]+)\x60",
                      lambda m: next(g for g in m.groups() if g is not None), markdown)
    markdown = markdown.replace(" · ", ". ").replace(" > ", " over ")
    return [line.strip() for line in markdown.splitlines() if line.strip()]


def digest(data):
    return sha256(data).hexdigest()


def metadata_current(meta_path, source_hash):
    if not meta_path.exists():
        return False
    try:
        meta = json.loads(meta_path.read_text())
        audio_hash = meta["audioSha256"]
        audio = meta_path.with_name(meta_path.stem + "-" + audio_hash[:16] + ".mp3")
        return (meta["sourceSha256"] == source_hash
                and isinstance(meta["voice"], str) and bool(meta["voice"].strip())
                and math.isfinite(meta["durationSeconds"]) and meta["durationSeconds"] > 0
                and audio.is_file() and digest(audio.read_bytes()) == audio_hash)
    except (KeyError, OSError, ValueError, TypeError):
        return False


def synthesize(pipeline, markdown, wav_path):
    import numpy as np
    with wave.open(str(wav_path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(24000)
        for block in narration_blocks(markdown):
            wrote = False
            # Kokoro's English pipeline splits text at phoneme-safe boundaries.
            # Reject a failed chunk rather than silently skipping published text.
            for result in pipeline(block, voice=VOICE, speed=1.0):
                audio = result.audio
                if audio is None or len(audio) == 0:
                    raise RuntimeError("Empty synthesis result: " + block[:80])
                pcm = (np.clip(audio.cpu().numpy(), -1, 1) * 32767).astype("<i2")
                wav.writeframes(pcm.tobytes())
                wrote = True
            if not wrote:
                raise RuntimeError("No audio produced: " + block[:80])
            wav.writeframes(b"\x00\x00" * 7200)  # 300 ms between source blocks


def render(entry, version, pipeline, force):
    source = ROOT / entry["slug"] / version["source"]
    raw = source.read_bytes()
    source_hash = digest(raw)
    prefix = source.parent / (version["version"] + "-narration")
    meta_path = Path(str(prefix) + ".json")
    if not force and metadata_current(meta_path, source_hash):
        print("Cached:", entry["slug"], version["version"], flush=True)
        return
    print("Rendering:", entry["slug"], version["version"], flush=True)
    with tempfile.TemporaryDirectory() as folder:
        wav_path, mp3_path = Path(folder) / "speech.wav", Path(folder) / "speech.mp3"
        synthesize(pipeline, raw.decode("utf-8"), wav_path)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav_path),
                        "-codec:a", "libmp3lame", "-b:a", "48k", "-ac", "1",
                        "-metadata", "title=" + entry["title"],
                        "-metadata", "artist=Enormous Brain (synthetic narration)",
                        str(mp3_path)], check=True)
        duration = float(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(mp3_path)], text=True))
        if not math.isfinite(duration) or duration <= 0:
            raise RuntimeError("Invalid MP3 duration")
        data = mp3_path.read_bytes()
        audio_hash = digest(data)
        # Publish atomically, and retain any prior URL (an immutable static file).
        output = Path(str(prefix) + "-" + audio_hash[:16] + ".mp3")
        temp = output.with_suffix(".tmp")
        temp.write_bytes(data)
        temp.replace(output)
        metadata = dict(sourceSha256=source_hash, audioSha256=audio_hash,
                        durationSeconds=round(duration, 2), voice=ENGINE)
        temp = meta_path.with_suffix(".tmp")
        temp.write_text(json.dumps(metadata, indent=2) + "\n")
        temp.replace(meta_path)
        print(f"Saved {output.name}: {duration / 60:.1f} min, {len(data):,} bytes", flush=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--slug", help="Render just one publication")
    parser.add_argument("--force", action="store_true", help="Replace valid cached narration")
    args = parser.parse_args()
    catalog = json.loads((ROOT / "catalog.json").read_text())
    selected = [(entry, version) for entry in catalog
                if args.slug is None or entry["slug"] == args.slug for version in entry["versions"]]
    if not selected:
        parser.error("No matching publication")
    # Avoid even loading the model when all narrations are already cached.
    pending = []
    for entry, version in selected:
        source = ROOT / entry["slug"] / version["source"]
        meta_path = source.parent / (version["version"] + "-narration.json")
        if args.force or not metadata_current(meta_path, digest(source.read_bytes())):
            pending.append((entry, version))
        else:
            print("Cached:", entry["slug"], version["version"], flush=True)
    if not pending:
        return
    import torch
    from kokoro import KPipeline
    torch.set_num_threads(2)
    pipeline = KPipeline(lang_code="a", device="cpu")
    for entry, version in pending:
        render(entry, version, pipeline, args.force)


if __name__ == "__main__":
    main()
