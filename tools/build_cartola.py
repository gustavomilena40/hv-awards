"""Neco apresentadora: cola uma cartola pixel na cabeça de cada quadro das tiras da Neco.

Gera public/assets/neco/<anim>-cartola.png e acrescenta "<anim>-cartola" ao sprites.json
(mesmo formato, com "pad": pixels a mais em cima pra caber a cartola). Também grava cartola.png
(a cartola sozinha, pra animação dela caindo na cabeça).
Se outro agente fizer sprites próprios de apresentadora, basta trocar essas tiras com os mesmos nomes.

uso: python tools/build_cartola.py
"""
import json
from pathlib import Path

from PIL import Image

NECO = Path(__file__).resolve().parent.parent / "public" / "assets" / "neco"
ANIMS = ["idle", "walk", "entrance", "hit", "cats", "phone", "laser", "dive"]

# cartola 18 x 13: . vazio, P preto, C brilho, D dourado, O contorno
CARTOLA = [
    "....OOOOOOOOOO....",
    "....OCPPPPPPPO....",
    "....OCPPPPPPPO....",
    "....OCPPPPPPPO....",
    "....OCPPPPPPPO....",
    "....OPPPPPPPPO....",
    "....ODDDDDDDDO....",
    "....ODDDDDDDDO....",
    "....OPPPPPPPPO....",
    "..OOPPPPPPPPPPOO..",
    "OOPPPPPPPPPPPPPPOO",
    "OPPPPPPPPPPPPPPPPO",
    ".OOOOOOOOOOOOOOOO.",
]
# contorno claro (O): a cartola não some no fundo escuro do palco
CORES = {"P": (40, 28, 46, 255), "C": (112, 94, 124, 255), "D": (248, 212, 110, 255), "O": (176, 156, 186, 255)}
PAD = 10  # quanto a cartola passa acima do topo do quadro


def cartola():
    h, w = len(CARTOLA), len(CARTOLA[0])
    img = Image.new("RGBA", (w, h))
    for y, linha in enumerate(CARTOLA):
        for x, c in enumerate(linha):
            if c in CORES:
                img.putpixel((x, y), CORES[c])
    return img


def cabeca(quadro):
    """(x do centro da cabeça, y do topo) pelos pixels opacos das 8 linhas de cima."""
    a = quadro.getchannel("A")
    w, h = quadro.size
    topo = next((y for y in range(h) if any(a.getpixel((x, y)) > 40 for x in range(w))), 0)
    xs = [x for y in range(topo, min(h, topo + 8)) for x in range(w) if a.getpixel((x, y)) > 40]
    return (sum(xs) / len(xs) if xs else w / 2), topo


def main():
    info = json.loads((NECO / "sprites.json").read_text(encoding="utf-8"))
    chapeu = cartola()
    chapeu.resize((chapeu.width * 4, chapeu.height * 4), Image.NEAREST).save(NECO / "cartola.png")
    for anim in ANIMS:
        s = info[anim]
        tira = Image.open(NECO / f"{anim}.png").convert("RGBA")
        nova = Image.new("RGBA", (s["w"] * s["n"], s["h"] + PAD))
        for i in range(s["n"]):
            q = tira.crop((i * s["w"], 0, (i + 1) * s["w"], s["h"]))
            cx, topo = cabeca(q)
            alto = s["h"] - topo
            base = Image.new("RGBA", (s["w"], s["h"] + PAD))
            base.alpha_composite(q, (0, PAD))
            # a aba fica 4 px abaixo do topo da cabeça (afunda no cabelo); recorta o que sair do quadro
            x = round(cx - chapeu.width / 2)
            y = PAD + topo + 4 - chapeu.height
            # quadro em que a Neco quase sumiu (mergulho, entrada): sem cartola
            if alto >= s["h"] * 0.6:
                camada = Image.new("RGBA", base.size)
                camada.paste(chapeu, (x, y))
                base.alpha_composite(camada)
            nova.paste(base, (i * s["w"], 0))
        nova.save(NECO / f"{anim}-cartola.png", optimize=True)
        info[f"{anim}-cartola"] = {**s, "h": s["h"] + PAD, "pad": PAD, **({"pesY": s["pesY"] + PAD} if "pesY" in s else {})}
    (NECO / "sprites.json").write_text(json.dumps(info, indent=1), encoding="utf-8")
    print("tiras com cartola:", ", ".join(ANIMS))


if __name__ == "__main__":
    main()
