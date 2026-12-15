# Publication narration

Each publication revision can have an optional static, downloadable mono MP3.
The site never calls a speech API and does not generate audio in the Vercel build or browser.
The recording is labeled as AI narration. Source Markdown remains the authoritative text.

## Generate or replace
The GitHub Actions **Render publication narration** workflow generates missing or changed recordings when a publication's Markdown or catalog changes. It can also be run manually.
It uses the open-weight [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) model (Apache 2.0), voice `af_heart`, and FFmpeg on CPU. Each cached recording is checked against the source and audio hashes.

To render locally, install Python 3.11, espeak-ng and FFmpeg, then use a virtual environment:

```sh
python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
python -m pip install kokoro==0.9.4
python scripts/render-publication-narration.py
# or, regenerate one publication:
python scripts/render-publication-narration.py --slug semantic-accents --force
```

Review and commit generated files. The publishing workflow uses a normal non-force push;
if the branch has moved, rerun against the new head rather than overwriting newer changes.

## Narration contract
For `publications/<slug>/<version>.md`, add `<version>-narration.json` with these fields:
- `sourceSha256`: SHA-256 of the published Markdown bytes
- `audioSha256`: SHA-256 of the MP3 bytes
- `durationSeconds`: validated positive audio duration
- `voice`: generator/voice description

Save the recording as `<version>-narration-<first 16 hex characters of audioSha256>.mp3`.
An alternate provider (ElevenLabs, a human recording, or Organism) can generate the same file contract.
If the Markdown changes without a matching recording, the player and index listen link disappear
until the recording is regenerated. Corrupt or missing recordings with valid-source manifests fail the build.
