"""PNG sketches to WebP, cropped to their ink. Run after thumbs.mjs."""
import glob, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = here + '/../../c8/map-beta/thumbs'; os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/*.webp'): os.remove(f)
n = 0
for f in sorted(glob.glob(here + '/png/*.png')):
    im = Image.open(f).convert('RGBA'); box = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    if not box: continue
    im = im.crop(box); s = min(1, 640 / im.width, 520 / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(f'{out}/{os.path.basename(f)[:-4]}.webp', quality=72, method=6); n += 1
print(n, 'thumbs,', sum(os.path.getsize(f) for f in glob.glob(out + '/*.webp')) // 1024, 'KB')
