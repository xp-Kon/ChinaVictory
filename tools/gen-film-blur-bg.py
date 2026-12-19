#!/usr/bin/env python3
"""离线生成《百秒百年》低分辨率虚化底图。

播放时不再由浏览器实时模糊大图，CSS 只负责低分辨率小图的缩放与透明合成。
运行：python3 tools/gen-film-blur-bg.py
"""
import glob
import os
import subprocess


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "assets", "photos")
DST_DIR = os.path.join(ROOT, "assets", "film-bg")

FILTER = (
    "scale=256:144:force_original_aspect_ratio=increase,"
    "crop=256:144,"
    "boxblur=luma_radius=7:luma_power=2,"
    "colorchannelmixer=rr=0.42:gg=0.42:bb=0.42,"
    "eq=saturation=0.8"
)


def main():
    os.makedirs(DST_DIR, exist_ok=True)
    sources = sorted(
        glob.glob(os.path.join(SRC_DIR, "*.jpg"))
        + glob.glob(os.path.join(SRC_DIR, "*.jpeg"))
        + glob.glob(os.path.join(SRC_DIR, "*.png"))
    )
    failed = 0
    for src in sources:
        name = os.path.splitext(os.path.basename(src))[0] + ".webp"
        dst = os.path.join(DST_DIR, name)
        result = subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                src,
                "-vf",
                FILTER,
                "-frames:v",
                "1",
                "-c:v",
                "libwebp",
                "-quality",
                "72",
                "-compression_level",
                "6",
                "-y",
                dst,
            ],
            capture_output=True,
        )
        if result.returncode != 0 or not os.path.exists(dst):
            failed += 1
            print("FAIL", os.path.basename(src), result.stderr.decode()[:200])
    print("generated=%d failed=%d dir=%s" % (len(sources) - failed, failed, DST_DIR))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
