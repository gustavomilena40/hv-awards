"""Recorta as fotos de membros/ em quadrados leves e imprime a lista MEMBROS pro config.js.

uso: python tools/build_fotos.py [pasta_origem] [subpasta_saida]
  ex.: python tools/build_fotos.py ../membros membros
       python tools/build_fotos.py ../Pulchaverso pulchaverso
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = Path(sys.argv[1] if len(sys.argv) > 1 else RAIZ.parent / "membros")
SUB = sys.argv[2] if len(sys.argv) > 2 else "membros"
SAIDA = RAIZ / "public" / "assets" / SUB
LADO = 256

# nome do arquivo -> nome exibido, quando o arquivo tem erro de digitação
NOMES = {"gus necoa rc": "Gus Neco-Arc"}


def slug(texto):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:40]


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    membros = []
    for arq in sorted(ORIGEM.iterdir(), key=lambda p: slug(p.stem)):
        if arq.suffix.lower() not in (".jfif", ".jpg", ".jpeg", ".png", ".webp"):
            continue
        id_ = slug(arq.stem)
        nome = NOMES.get(arq.stem, arq.stem[:1].upper() + arq.stem[1:])
        img = ImageOps.exif_transpose(Image.open(arq)).convert("RGB")
        # quadrado centrado na horizontal e puxado pro alto (rosto costuma ficar em cima)
        w, h = img.size
        lado = min(w, h)
        x = (w - lado) // 2
        y = int((h - lado) * 0.25)
        img = img.crop((x, y, x + lado, y + lado)).resize((LADO, LADO), Image.LANCZOS)
        img.save(SAIDA / f"{id_}.jpg", quality=82, optimize=True, progressive=True)
        membros.append({"id": id_, "nome": nome, "foto": f"assets/{SUB}/{id_}.jpg"})
    total = sum(p.stat().st_size for p in SAIDA.glob("*.jpg"))
    print(f"// {len(membros)} itens, {total // 1024} KB de fotos")
    for m in membros:
        print(f"  {json.dumps(m, ensure_ascii=False)},")


if __name__ == "__main__":
    main()
