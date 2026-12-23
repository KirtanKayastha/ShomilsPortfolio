"""Optional maintenance: make the included licensed sample edits.

Requires requests, Pillow, and imageio-ffmpeg. Downloads source media only into
the supplied cache directory, never the deployed website. See CREDITS.md.
Usage: python scripts/prepare-films.py --cache C:/path/to/media-cache
"""
import argparse
import json
import shutil
import subprocess
from pathlib import Path

import imageio_ffmpeg
import requests
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / 'scripts/film-sources.json').read_text())
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--cache', type=Path, required=True)
args = parser.parse_args()
args.cache.mkdir(parents=True, exist_ok=True)
output = ROOT / 'assets/films'
output.mkdir(parents=True, exist_ok=True)
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()


def download(url, name):
    target = args.cache / name
    if not target.exists():
        with requests.get(url, timeout=120, stream=True) as response:
            response.raise_for_status()
            with target.open('wb') as file:
                for chunk in response.iter_content(1024 * 256):
                    file.write(chunk)
    return target


# A local font makes the burned-in sample label independent of FFmpeg defaults.
font = Path('C:/Windows/Fonts/arial.ttf')
if not font.exists():
    raise SystemExit('Set the font path in this script to an available TTF font.')
shutil.copyfile(font, args.cache / 'label.ttf')
for film in DATA['films']:
    source = download(film['download'], film['id'] + '-source.mp4')
    track = DATA['music'][film['music']]
    music = download(track['download'], film['music'] + '-source.mp3')
    duration = film['duration']
    credit = f"Sample film. Footage: {film['artist']} (Mixkit Free License). Music: '{track['title']}' by {track['artist']} (incompetech.com), CC-BY 4.0 https://creativecommons.org/licenses/by/4.0/. Trimmed, faded and synchronized."
    filters = f"setpts=PTS/{film['speed']},scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,fps=24,eq=saturation=0.90,fade=t=in:d=0.5,fade=t=out:st={duration-1}:d=1,drawtext=fontfile=label.ttf:text='SAMPLE FILM / LICENSED FOOTAGE':x=32:y=30:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.35:boxborderw=9"
    subprocess.run([ffmpeg, '-y', '-i', str(source.resolve()), '-ss', str(film['musicStart']), '-i', str(music.resolve()), '-t', str(duration), '-map', '0:v:0', '-map', '1:a:0', '-vf', filters, '-af', f'volume=0.65,afade=t=in:d=1,afade=t=out:st={duration-2}:d=2', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-map_metadata', '-1', '-metadata', f'comment={credit}', str(output / (film['id'] + '.mp4'))], cwd=args.cache, check=True, capture_output=True)
    poster = args.cache / (film['id'] + '-poster.png')
    subprocess.run([ffmpeg, '-y', '-ss', str(film.get('posterTime', 3)), '-i', str(output / (film['id'] + '.mp4')), '-frames:v', '1', str(poster)], check=True, capture_output=True)
    with Image.open(poster) as image:
        image.convert('RGB').save(output / (film['id'] + '.webp'), quality=84, method=6)
    (output / (film['id'] + '.vtt')).write_text(f'WEBVTT\n\n00:00.000 --> 00:{duration:02d}.000\n[Instrumental piano music. No speech.]\n', encoding='utf8')
    print(f"Prepared {film['id']}: {(output / (film['id'] + '.mp4')).stat().st_size / 1024**2:.2f} MiB")
