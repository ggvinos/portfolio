"""
Gera public/textures/grain.png: granulado de filme, 256x256, que repete sem emenda.

Ruído de média zero: onde é positivo vira ponto BRANCO translúcido, onde é negativo
vira ponto PRETO translúcido. Assim a mesma textura funciona nos dois temas (no
escuro só os brancos aparecem, no claro só os pretos) sem clarear nem escurecer a
página em média. Quantizado em 7 níveis de opacidade por cor e salvo como PNG
indexado (cerca de 30 KB).

Uso: python3 -I scripts/gen-grain.py
"""
import numpy as np
from PIL import Image

SIZE = 256
LEVELS = 7        # níveis de opacidade por cor
A_MAX = 0.30      # opacidade máxima de um ponto (a camada ainda é atenuada por --grain-opacity)
K = 0.085         # opacidade por desvio-padrão do ruído

rng = np.random.default_rng(20261210)
n = rng.standard_normal((SIZE, SIZE))
# um pouco de agrupamento entre vizinhos (repete nas bordas, então o tile não tem emenda)
n = 0.78 * n + 0.22 * (np.roll(n, 1, 0) + np.roll(n, -1, 0) + np.roll(n, 1, 1) + np.roll(n, -1, 1)) / 4
n = n / n.std()

a = np.clip(np.abs(n) * K, 0, A_MAX)
lvl = np.round(a / A_MAX * LEVELS).astype(int)          # 0..LEVELS
idx = np.where(lvl == 0, 0, np.where(n > 0, lvl, LEVELS + lvl))   # 0 = transparente, 1..7 branco, 8..14 preto

palette = [0, 0, 0] * 15
trans = [0] * 15
for i in range(1, LEVELS + 1):
    op = round(255 * A_MAX * i / LEVELS)
    palette[i * 3:i * 3 + 3] = [255, 255, 255]
    trans[i] = op
    palette[(LEVELS + i) * 3:(LEVELS + i) * 3 + 3] = [0, 0, 0]
    trans[LEVELS + i] = op

img = Image.fromarray(idx.astype(np.uint8), "P")
img.putpalette(palette + [0] * (768 - len(palette)))
img.info["transparency"] = bytes(trans)
img.save("public/textures/grain.png", optimize=True, transparency=bytes(trans))
print("ok", img.size)
