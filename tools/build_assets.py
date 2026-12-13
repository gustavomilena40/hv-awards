"""Gera as tiras de sprite da Neco, o sprites.json e os mp3 a partir do Dossiê Neco-Arc.

uso: python tools/build_assets.py [pasta_do_dossie]
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

DOSSIE = Path(sys.argv[1] if len(sys.argv) > 1 else
              r"C:\Users\PC\Desktop\NecoRoguelike\neco-rogue\dados\arte_externa\neco_aacc")
SAIDA = Path(__file__).resolve().parent.parent / "public" / "assets" / "neco"

TIRAS = {"idle": 0, "walk": 10, "laser": 90, "phone": 410,
         "dive": 109, "hit": 23, "cats": 150, "entrance": 50,
         "caranguejo": 725, "lata": 445, "comer": 712, "ladra": 420, "brava": 706,
         # motor da Neco (cenas com portais)
         "pulo": 36, "giro": 80, "aviao": 705, "arremessada": 421, "aponta": 786,
         "danca": 419, "vitoria": 52, "surge": 122, "saltita": 390, "balanca": 707,
         # índice de golpes (motor/golpes.js): golpes e seus efeitos (efeito = tira própria)
         "cospe": 112, "chama": 113, "agarra": 100, "boom": 102, "patada": 172, "pata": 175,
         "soco": 2, "chute": 3, "princesa": 422, "pilar": 424, "gigante": 204,
         # (cogumelo 159/162, gato-jato 125/124 e pano 435 saíram: efeito vira ruído ou sem nada novo)
         # movimento e poses
         "dash": 58, "corre": 704, "esquiva": 56, "engatinha": 60, "continencia": 157,
         "luta": 708, "carrega": 771, "susto": 703,
         # só o voo de cobra do dash (quadros 2–7), pra tocar em loop sem decolar/pousar de novo
         "cobra": (58, 2, 8),
         # dano (tiro ao alvo)
         "apanha": 24, "apanhaar": 27, "cai": 29, "voa": 30, "esmagada": 709, "ko": 158}
# efeitos com brilho (mistura aditiva no original): o CSS usa mix-blend-mode: screen
EFEITOS = {"chama", "boom", "pata", "pilar"}
# teto por quadro das tiras do índice (as sequências originais seguram quadros por segundos)
TETO_GOLPES = 400
# quadros que ficam parados tempo demais na sequência original (ms máximo por quadro)
MAX_MS = {"aponta": 500, "vitoria": 300}

SONS = {
    "entrada": "Neco_B0AA00", "clique": "Neco_B0AA02", "laser": "Neco_B0AA22",
    "teleporte": "neco40", "vencedor": "Neco_B0AA59",
    "inutil": "Neco_B0AA33", "jornal": "Neco_B0AA34",
    "orelhas": "Neco_B0AA66", "summer": "Neco_B0AA39",
    # motor da Neco
    "nya": "Neco_B0AA06", "nyanya": "Neco_B0AA19", "nyanyanya": "Neco_B0AA01",
    "gope": "Neco_B0AA03", "hidebu": "Neco_B0AA04", "sim": "Neco_B0AA55",
    "vendo": "neco52", "multiplica": "Neco_B0AA27", "nyuiin": "Neco_B0AA43",
    "immelmann": "Neco_B2AA009", "love": "Neco_B0AA510", "toma": "Neco_B0AA62",
    # índice de golpes e tiro ao alvo
    "ufa": "Neco_B0AA65", "perdoa": "Neco_B0AA05", "oppuppa": "Neco_B0AA21", "shaa": "Neco_B0AA24",
    "servos": "Neco_B0AA64", "naoacerta": "Neco_B0AA32", "vinganca": "Neco_B0AA38", "dori": "Neco_B0AA46",
    "godcat": "Neco_B0AA47", "nhowa": "Neco_B0AA50", "suavez": "Neco_B0AA52", "gyafun": "Neco_B0AA56",
    "ko": "Neco_B0AA60", "panch": "Neco_B0AA12", "kick": "Neco_B0AA13", "fire": "Neco_B0AA14",
    "queime": "Neco_B0AA42", "bokaan": "Neco_B0AA44", "seria": "neco58", "tempura": "Neco_B0AA36",
    "formacao": "Neco_B0AA54", "acabou": "Neco_B0AA71",
}


def ffmpeg():
    f = shutil.which("ffmpeg")
    if f:
        return f
    achados = list(Path.home().glob("AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg*/*/bin/ffmpeg.exe"))
    if not achados:
        sys.exit("ffmpeg não encontrado")
    return str(achados[0])


def main():
    dados = json.loads((DOSSIE / "neco.json").read_text(encoding="utf-8"))
    folhas = [Image.open(DOSSIE / f).convert("RGBA") for f in dados["folhas"]]
    ax, ay = dados["ancora_pes"]
    SAIDA.mkdir(parents=True, exist_ok=True)

    def quadro(nome):
        f, x, y, w, h, ox, oy = dados["atlas"][nome]
        q = Image.new("RGBA", (256, 256))
        q.paste(folhas[f].crop((x, y, x + w, y + h)), (ox, oy))
        return q

    info = {}
    for tira, seq in TIRAS.items():
        corte = None
        if isinstance(seq, tuple):  # (seq, primeiro, fim): só esse trecho dos quadros
            seq, *corte = seq
        nomes, ms = [], []
        for qd in dados["sequencias"][str(seq)]["quadros"]:
            s = qd.get("sprite")
            if qd.get("ms") and s in dados["atlas"] and s not in nomes:
                nomes.append(s)
                ms.append(qd["ms"])
        if not nomes:  # sequência sem tempo por quadro: 100 ms cada
            for qd in dados["sequencias"][str(seq)]["quadros"]:
                s = qd.get("sprite")
                if s in dados["atlas"] and s not in nomes and quadro(s).getbbox():
                    nomes.append(s)
                    ms.append(100)
        if tira in MAX_MS:
            ms = [min(m, MAX_MS[tira]) for m in ms]
        elif list(TIRAS).index(tira) >= list(TIRAS).index("cospe"):
            ms = [min(m, TETO_GOLPES) for m in ms]
        if corte:
            nomes, ms = nomes[corte[0]:corte[1]], ms[corte[0]:corte[1]]
        if tira in EFEITOS and len(nomes) > 12:  # efeitos longos: 1 quadro a cada 2 (peso)
            ms = [sum(ms[i:i + 2]) for i in range(0, len(ms), 2)]
            nomes = nomes[::2]
        quadros = [quadro(n) for n in nomes]
        caixas = [q.getbbox() for q in quadros if q.getbbox()]
        x0 = min(c[0] for c in caixas); y0 = min(c[1] for c in caixas)
        x1 = max(c[2] for c in caixas); y1 = max(c[3] for c in caixas)
        w, h = x1 - x0, y1 - y0
        img = Image.new("RGBA", (w * len(quadros), h))
        for i, q in enumerate(quadros):
            img.paste(q.crop((x0, y0, x1, y1)), (i * w, 0))
        if tira in EFEITOS:  # paleta de 128 cores: os efeitos são gradientes enormes
            img = img.quantize(colors=128, method=Image.Quantize.FASTOCTREE)
        img.save(SAIDA / f"{tira}.png", optimize=True)
        info[tira] = {"w": w, "h": h, "n": len(quadros),
                      "pesX": ax - x0, "pesY": ay - y0, "ms": ms}
        if tira in EFEITOS:
            info[tira]["mistura"] = True
        print(f"{tira:9} {len(quadros):2} quadros {w}x{h}")

    # feixe real do laser (efeito .pat, seq 94), a meia escala, com o ponto de origem (olho)
    ep = dados["efeitos_pat"]
    pat = [Image.open(DOSSIE / f).convert("RGBA") for f in ep["folhas"]]
    nomes = []
    for qd in dados["sequencias"]["94"]["quadros"]:
        if qd.get("sprite") in ep["atlas"] and qd["sprite"] not in nomes:
            nomes.append(qd["sprite"])
    k = ep["escala"]
    partes = []
    for n in nomes:
        f, x, y, w, h, ox, oy = ep["atlas"][n]
        im = pat[f].crop((x, y, x + w, y + h))
        im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        partes.append((im, round(ox * k), round(oy * k)))
    x0 = min(p[1] for p in partes); y0 = min(p[2] for p in partes)
    w = max(p[1] + p[0].width for p in partes) - x0
    h = max(p[2] + p[0].height for p in partes) - y0
    tira = Image.new("RGBA", (w * len(partes), h))
    for i, (im, ox, oy) in enumerate(partes):
        tira.alpha_composite(im, (i * w + ox - x0, oy - y0))
    tira.save(SAIDA / "feixe.png", optimize=True)
    # olho da Neco no sprite do laser = pés + (10, -28) (params do efeito na seq 90)
    info["feixe"] = {"w": w, "h": h, "n": len(partes), "ms": [33] * len(partes),
                     "origX": -x0, "origY": -y0,
                     "olhoX": info["laser"]["pesX"] + 10, "olhoY": info["laser"]["pesY"] - 28}
    print(f"feixe    {len(partes):2} quadros {w}x{h}")

    # favicon: primeiro quadro do idle num quadrado, 2×
    idle = Image.open(SAIDA / "idle.png")
    w, h = info["idle"]["w"], info["idle"]["h"]
    lado = max(w, h)
    fav = Image.new("RGBA", (lado, lado))
    fav.paste(idle.crop((0, 0, w, h)), ((lado - w) // 2, lado - h))
    fav.resize((lado * 2, lado * 2), Image.NEAREST).save(SAIDA / "favicon.png", optimize=True)

    (SAIDA / "sprites.json").write_text(json.dumps(info, indent=1), encoding="utf-8")

    sons = SAIDA / "sons"
    sons.mkdir(exist_ok=True)
    ff = ffmpeg()
    for nome, wav in SONS.items():
        subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(DOSSIE / "sons" / f"{wav}.wav"),
                        "-ac", "1", "-b:a", "96k", str(sons / f"{nome}.mp3")], check=True)
    total = sum(p.stat().st_size for p in SAIDA.rglob("*") if p.is_file())
    print(f"pronto: {SAIDA} ({total // 1024} KB)")


if __name__ == "__main__":
    main()
