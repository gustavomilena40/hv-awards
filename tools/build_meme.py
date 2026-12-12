"""Gera public/assets/neco/meme-padrao.png: o 1º quadro do idle da Neco, ampliado sem borrar, num quadrado.

Foto das opções meme (MEMES em core/config.js) que não têm foto própria.
uso: python tools/build_meme.py
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
NECO = RAIZ / "public" / "assets" / "neco"
LADO = 256


def main():
    info = json.loads((NECO / "sprites.json").read_text(encoding="utf-8"))["idle"]
    tira = Image.open(NECO / "idle.png").convert("RGBA")
    quadro = tira.crop((0, 0, info["w"], info["h"]))
    esc = int(LADO * 0.8 // max(info["w"], info["h"]))
    quadro = quadro.resize((info["w"] * esc, info["h"] * esc), Image.NEAREST)
    fundo = Image.new("RGBA", (LADO, LADO), (87, 47, 85, 255))  # --roxo
    # brilho dourado atrás, como um holofote
    luz = Image.new("RGBA", (LADO, LADO), (0, 0, 0, 0))
    d = ImageDraw.Draw(luz)
    for r in range(LADO // 2, 0, -6):
        a = int(70 * (1 - r / (LADO / 2)))
        d.ellipse((LADO // 2 - r, LADO // 2 - r, LADO // 2 + r, LADO // 2 + r), fill=(248, 212, 110, a))
    fundo = Image.alpha_composite(fundo, luz)
    x = (LADO - quadro.width) // 2
    y = LADO - quadro.height - 8
    fundo.alpha_composite(quadro, (x, y))
    fundo.convert("RGB").save(NECO / "meme-padrao.png", optimize=True)
    print(f"meme-padrao.png: {(NECO / 'meme-padrao.png').stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
