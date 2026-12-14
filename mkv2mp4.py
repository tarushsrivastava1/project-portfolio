#!/usr/bin/env python3
"""Convert MKV files to MP4 using ffmpeg.

Usage:
    python mkv2mp4.py movie.mkv
    python mkv2mp4.py /path/to/folder

Video is copied without re-encoding; audio is converted to AAC.
Existing MP4 files are never overwritten. Subtitles are not carried over.
"""
import shutil
import subprocess
import sys
from pathlib import Path


def convert(src: Path) -> bool:
    dst = src.with_suffix(".mp4")
    if dst.exists():
        print(f"Skipping {src.name}: {dst.name} already exists")
        return True

    base = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-stats", "-n",
            "-i", str(src), "-map", "0:V:0", "-map", "0:a?"]
    audio = ["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]

    print(f"Converting {src.name}")
    if subprocess.run(base + ["-c:v", "copy"] + audio + [str(dst)]).returncode == 0:
        return True

    # The video codec can't go into MP4 as-is, so re-encode it (slower).
    dst.unlink(missing_ok=True)
    print("Copy failed, re-encoding video...")
    encode = ["-c:v", "libx264", "-crf", "20", "-preset", "medium",
              "-pix_fmt", "yuv420p"]
    if subprocess.run(base + encode + audio + [str(dst)]).returncode == 0:
        return True

    dst.unlink(missing_ok=True)
    print(f"Failed: {src.name}")
    return False


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found. Install it and make sure it's on your PATH.")

    target = Path(sys.argv[1])
    if target.is_dir():
        files = sorted(p for p in target.iterdir() if p.suffix.lower() == ".mkv")
    elif target.is_file() and target.suffix.lower() == ".mkv":
        files = [target]
    else:
        sys.exit(f"Not an MKV file or folder: {target}")

    if not files:
        sys.exit("No MKV files found.")

    failed = sum(not convert(f) for f in files)
    print(f"Done: {len(files) - failed} ok, {failed} failed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()