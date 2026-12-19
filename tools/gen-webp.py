#!/usr/bin/env python3
"""离线素材优化：把 assets 下照片批量转为 WebP（最长边≤1280px，质量 80），
同步生成 480px 图集缩略图，并生成 js/webp-map.js 映射表供前端按需替换。
运行：python3 tools/gen-webp.py"""
import os, glob, json, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAXDIM = 1280
THUMB_DIM = 480
QUALITY = 80

targets = sorted(glob.glob(os.path.join(ROOT, 'assets/photos', '*.jpg')) +
                 glob.glob(os.path.join(ROOT, 'assets/photos', '*.png')) +
                 glob.glob(os.path.join(ROOT, 'assets/media', '*-poster.jpg')))

mapping = {}
saved_total = 0
skipped = []
for src in targets:
    rel = os.path.relpath(src, ROOT).replace(os.sep, '/')
    dst_rel = rel.rsplit('.', 1)[0] + '.webp'
    dst = os.path.join(ROOT, dst_rel)
    vf = "scale='min(%d,iw)':'min(%d,ih)':force_original_aspect_ratio=decrease" % (MAXDIM, MAXDIM)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', vf,
                        '-c:v', 'libwebp', '-quality', str(QUALITY), dst, '-y'],
                       capture_output=True)
    if r.returncode != 0 or not os.path.exists(dst):
        print('FAIL', rel, r.stderr.decode()[:200]); continue
    so, sn = os.path.getsize(src), os.path.getsize(dst)
    if sn < so * 0.92:  # 至少省 8% 才值得替换
        mapping[rel] = dst_rel
        saved_total += so - sn
        print('OK  %-46s %8d -> %8d' % (rel, so, sn))
    else:
        os.remove(dst)
        skipped.append(rel)
    if rel.startswith('assets/photos/'):
        thumb_dir = os.path.join(ROOT, 'assets/photos/thumbs')
        os.makedirs(thumb_dir, exist_ok=True)
        stem = os.path.splitext(os.path.basename(src))[0]
        tvf = "scale='min(%d,iw)':'min(%d,ih)':force_original_aspect_ratio=decrease" % (THUMB_DIM, THUMB_DIM)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', tvf,
                        '-c:v', 'libwebp', '-quality', '78', '-y',
                        os.path.join(thumb_dir, stem + '.webp')], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', tvf,
                        '-q:v', '4', '-y', os.path.join(thumb_dir, stem + '.jpg')], check=True)

js = ('/* 由 tools/gen-webp.py 离线生成：浏览器支持 WebP 时，把下列素材替换为更小的 WebP 版本 */\n'
      'window.CV_WEBP_MAP = ' + json.dumps(mapping, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
with open(os.path.join(ROOT, 'js/webp-map.js'), 'w') as f:
    f.write(js)

print('\nconverted=%d skipped=%d saved=%.1fMB' % (len(mapping), len(skipped), saved_total / 1048576))
