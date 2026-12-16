# Visuel « Offre 2 semaines » (1080 x 1350) sans navigateur : python3 -I reseaux/post-offre-2-semaines.py reseaux reseaux/eco-campus-post-offre-2-semaines.png
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = sys.argv[1]  # dossier reseaux/
OUT = sys.argv[2]
W, H = 1080, 1350
INTER = "/usr/share/fonts/opentype/inter/"
def f(name, size): return ImageFont.truetype(INTER + name, size)
SERIF = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", s)
OR = (251, 191, 36); NAVY = (10, 42, 92); BLANC = (255, 255, 255)

# fond dégradé 160° (#001433 -> #0A2A5C -> #13336b)
img = Image.new("RGB", (W, H))
px = img.load()
a, b, c = (0, 20, 51), (10, 42, 92), (19, 51, 107)
for y in range(H):
    for x in range(0, W):
        t = min(1, max(0, (0.34 * x + 0.94 * y) / (0.34 * W + 0.94 * H)))
        if t < .6: k = t / .6; col = tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
        else: k = (t - .6) / .4; col = tuple(int(b[i] + (c[i] - b[i]) * k) for i in range(3))
        px[x, y] = col
img = img.convert("RGBA")
# icône décorative
deco = Image.open(R + "/icone-transp.png").convert("RGBA").resize((640, 640))
alpha = deco.split()[3].point(lambda v: int(v * .07))
blanc = Image.new("RGBA", deco.size, (255, 255, 255, 0)); blanc.putalpha(alpha)
img.alpha_composite(blanc, (W - 500, 420))
d = ImageDraw.Draw(img)

logo = Image.open(R + "/logo-clair.png").convert("RGBA")
logo = logo.resize((int(logo.width * 78 / logo.height), 78))
img.alpha_composite(logo, (80, 72))
# pastille dates
txt = "DU 17 AU 31 DÉCEMBRE"; fo = f("Inter-ExtraBold.otf", 22)
tw = d.textlength(txt, font=fo); x1 = W - 80; x0 = x1 - tw - 44
d.rounded_rectangle((x0, 86, x1, 136), 25, fill=(42, 56, 70), outline=(128, 116, 66), width=2)
d.text((x0 + 22, 98), txt, font=fo, fill=OR)

y = 205
d.text((80, y), "OFFRE DE FIN D'ANNÉE", font=f("Inter-ExtraBold.otf", 25), fill=OR); y += 52
ft = SERIF(76)
d.text((80, y), "2 semaines d'accès", font=ft, fill=BLANC); y += 92
d.text((80, y), "complet, ", font=ft, fill=BLANC)
d.text((80 + d.textlength("complet, ", font=ft), y), "offertes", font=ft, fill=OR); y += 112
fs = f("Inter-Medium.otf", 30)
for l in ["Inscrivez-vous gratuitement avant le 31 décembre :", "tout Éco-Campus RDC s'ouvre pendant 14 jours.", "Déjà inscrit ? Vos 14 jours s'ouvrent aussi."]:
    d.text((80, y), l, font=fs, fill=(240, 243, 248)); y += 42
y += 30
cartes = [("16", "parcours : SYSCOHADA,", "fiscalité RDC, finance, banque…"),
          ("100+", "modules avec quiz, cas", "pratiques et examens finaux"),
          ("HD", "cours en voix à écouter", "partout, même en route"),
          ("NOUVEAU", "Recouvrement OHADA :", "injonction de payer, saisies")]
cw, ch = 452, 190
for i, (n, l1, l2) in enumerate(cartes):
    cx = 80 + (i % 2) * (cw + 16); cy = y + (i // 2) * (ch + 16)
    d.rounded_rectangle((cx, cy, cx + cw, cy + ch), 18, fill=(30, 58, 104), outline=(58, 84, 124), width=2)
    d.text((cx + 26, cy + 22), n, font=SERIF(52) if n != "NOUVEAU" else SERIF(44), fill=OR)
    d.text((cx + 26, cy + 98), l1, font=f("Inter-Medium.otf", 25), fill=(240, 243, 248))
    d.text((cx + 26, cy + 132), l2, font=f("Inter-Medium.otf", 25), fill=(240, 243, 248))
# bandeau CTA
cy0 = H - 84 - 118
d.rounded_rectangle((80, cy0, W - 80, H - 84), 24, fill=OR)
d.text((118, cy0 + 26), "Inscription gratuite", font=f("Inter-ExtraBold.otf", 30), fill=NAVY)
d.text((118, cy0 + 66), "Certificat à la fin de chaque parcours", font=f("Inter-Medium.otf", 22), fill=NAVY)
fb = f("Inter-ExtraBold.otf", 34); t = "ecocampus-rdc.com"
d.text((W - 118 - d.textlength(t, font=fb), cy0 + 38), t, font=fb, fill=NAVY)
# bande basse
for x in range(W):
    k = x / W
    col = (int(139 + (251 - 139) * k), int(10 + (191 - 10) * k), int(30 + (36 - 30) * k)) if k > .5 else (int(139 + (183 - 139) * k * 2), int(10 + (121 - 10) * k * 2), int(30 + (31 - 30) * k * 2))
    d.line([(x, H - 14), (x, H)], fill=col)
img.convert("RGB").save(OUT, optimize=True)
print("ok", OUT)
