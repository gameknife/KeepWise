"""
Build the bundled poster serif: src/assets/fonts/keepwise-serif.woff2

A subset of Noto Serif SC (SIL OFL 1.1) used only to draw the 知衡 share posters, so they
look the same on every machine without relying on system CJK serifs (SimSun etc.).

  - Glyphs: printable ASCII, common CJK punctuation, GB2312 level-1 hanzi (3755 most
    common characters) and every CJK character that appears in src/.
    Anything a user types outside that set falls back to the next font in the stack.
  - Weight: the variable wght axis limited to 300-600 (poster numerals use 300).

Usage: python scripts/build_poster_font.py [path/to/NotoSerifSC-VF.ttf]
Requires: fontTools, brotli
"""

import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Windows\Fonts\NotoSerifSC-VF.ttf")
OUTPUT = ROOT / "src" / "assets" / "fonts" / "keepwise-serif.woff2"


def charset() -> set[str]:
    chars = {chr(c) for c in range(0x20, 0x7F)}
    chars |= set("·—–‘’“”…、。，：；！？（）《》〈〉「」『』【】～￥％＋－×÷°′″℃•→←↑↓")
    for hi in range(0xB0, 0xD8):  # GB2312 level-1 hanzi
        for lo in range(0xA1, 0xFF):
            try:
                chars.add(bytes([hi, lo]).decode("gb2312"))
            except UnicodeDecodeError:
                pass
    for folder in ("src",):
        for f in (ROOT / folder).rglob("*"):
            if f.suffix in (".ts", ".tsx", ".js", ".mjs") and f.is_file():
                text = f.read_text(encoding="utf-8", errors="ignore")
                chars |= set(re.findall(r"[\u3000-\u9fff\uff00-\uffef]", text))
    return chars


def main() -> None:
    chars = charset()
    font = TTFont(SOURCE)
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]  # keep copyright + OFL license metadata
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[ord(c) for c in chars])
    subsetter.subset(font)
    font = instancer.instantiateVariableFont(font, {"wght": (300, 600)})
    font.flavor = "woff2"
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    font.save(OUTPUT)
    print(f"{OUTPUT.relative_to(ROOT)}: {len(chars)} characters, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
