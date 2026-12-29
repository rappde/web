"""Packs out/*.png into public/n20_mini. One loop is one file: 48 WebP pictures
back to back, each says its own length in the RIFF header. `s` is cut for phones."""
import io
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
out = here / 'out'
to = here / '../../public/n20_mini'
FRAMES = 48


def picture(name):
    im = Image.open(out / f'{name}.png').convert('RGB')
    # dark: the light on the floor has to end in pure black before the edge
    return im.point(lambda v: max(0, v - 10) * 255 // 245) if '-dark' in name else im


def webp(im, q):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, method=5)
    return b.getvalue()


def loop(job):
    view, theme, size = job
    data = []
    for i in range(FRAMES):
        im = picture(f'{view}-{theme}-{i:02}')
        if size == 's':  # square around the robot
            im = im.crop((270, 0, 1170, 900)).resize((800, 800), Image.LANCZOS)
        data.append(webp(im, 72 if size == 'l' else 66))
    (to / f'{view}-{theme}-{size}.bin').write_bytes(b''.join(data))
    # the last print picture is the full bed, the best one to wait with
    (to / f'{view}-{theme}-{size}.webp').write_bytes(data[-1 if view == 'print' else 0])
    return f'{view}-{theme}-{size}', sum(map(len, data)) // 1024


jobs = [(v, t, s) for v in ('robot', 'motor', 'print') for t in ('light', 'dark') for s in 'ls']
with ThreadPoolExecutor(8) as pool:
    for name, kb in pool.map(loop, jobs):
        print(name, kb, 'KB')
for theme in ('light', 'dark'):
    for name in ['drawing'] + [f'step{i}' for i in range(1, 7)]:
        b = webp(picture(f'{name}-{theme}'), 82)
        (to / f'{name}-{theme}.webp').write_bytes(b)
        print(name, theme, len(b) // 1024, 'KB')
