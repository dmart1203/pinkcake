#!/usr/bin/env python3
"""Arma index.html de Rosa Pastel a partir de datos y plantillas.

Uso: python3 build.py   (escribe index.html al lado de este archivo)
"""
import math, os, re
from html import escape
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
WA_NUM = "51906526464"


def wa(text):
    return f"https://wa.me/{WA_NUM}?text={quote(text)}"


def e(s):
    return escape(s, quote=True)


# ---------------------------------------------------------------- ciclo
PHASES = [
    dict(id="menstruacion", name="Menstruación", short="Menstruación", days=(1, 5),
         ring="#b5223f", soft="#f3c0c8", ink="#fff6f6",
         what="Con el sangrado se pierde hierro, y es común sentir cansancio, frío y cólicos.",
         helps="Hierro, vitamina C para absorberlo mejor, cacao y bebidas calientes.",
         nutrients=[("Hierro", "i-espinaca"), ("Cacao", "i-cacao"), ("Frutos secos", "i-avellana")],
         products=[
             ("p-brownie", "Brownie para la menstruación",
              "Con hierro hemínico, chocolate sin azúcar, alulosa, kiwicha y linaza.", "S/ 15.90"),
             ("p-emoliente", "Emoliente para la menstruación",
              "Cola de caballo, cedrón, muña, linaza y propóleo. Calientito.", None),
         ]),
    dict(id="folicular", name="Fase folicular", short="Folicular", days=(6, 13),
         ring="#f2a7b5", soft="#fbe3d6", ink="#4a1f24",
         what="Después de la regla sube el estrógeno y la energía vuelve poco a poco.",
         helps="Comida fresca y ligera: proteína, fibra, verduras verdes y fermentados.",
         nutrients=[("Fibra", "i-avena"), ("Matcha", "i-matcha"), ("Jengibre", "i-jengibre")],
         products=[
             ("p-matcha", "Matcha latte", "Matcha con leche, en vaso de 12 oz.", "S/ 14.90"),
             ("p-jugo", "Jugo verde", "Pepino, apio, manzana, jengibre y espinaca, prensado en frío.", None),
             ("p-wrap", "Wrap saludable", "Nuestro twister para el almuerzo al paso.", None),
         ]),
    dict(id="ovulacion", name="Ovulación", short="Ovulación", days=(14, 16),
         ring="#d9577a", soft="#fde7c4", ink="#fff6f6",
         what="Es el pico de energía y de ánimo del ciclo.",
         helps="Antioxidantes de frutos rojos y flores, vitamina C y mucha hidratación.",
         nutrients=[("Frutos rojos", "i-berries"), ("Flor azul", "i-butterfly"), ("Vitamina C", "i-mango")],
         products=[
             ("p-butterfly", "Butterfly latte", "Flor de clitoria con compota de frutos rojos y alulosa.", "S/ 17.90"),
             ("p-blueberry", "Blueberry matcha", "Matcha con compota de arándanos y alulosa.", "S/ 16.90"),
             ("p-mango", "Mango matcha", "Matcha con compota de mango y alulosa.", "S/ 15.90"),
         ]),
    dict(id="lutea", name="Fase lútea", short="Lútea", days=(17, 28),
         ring="#9c5a8c", soft="#ead7ee", ink="#fff6f6",
         what="Baja la energía y suben los antojos de dulce. Es la fase del síndrome premenstrual.",
         helps="Magnesio del cacao y las nueces, avena y carbohidratos complejos, sin picos de azúcar.",
         nutrients=[("Magnesio", "i-pecan"), ("Cacao", "i-cacao"), ("Pistacho", "i-pistacho")],
         products=[
             ("p-chocopecana", "Galleta Chocopecana", "Chocolate y pecanas tostadas.", "S/ 13.90"),
             ("p-avena", "Avena cowboy", "La galleta de avena para el antojo de media tarde.", "S/ 10.90"),
             ("p-raffaello", "Galleta Raffaello", "Coco y chocolate blanco.", "S/ 16.90"),
         ]),
]


def polar(r, deg):
    a = math.radians(deg - 90)  # 0 grados = arriba, sentido horario
    return r * math.cos(a), r * math.sin(a)


def arc_path(r1, r2, a1, a2):
    large = 1 if (a2 - a1) > 180 else 0
    x1, y1 = polar(r2, a1); x2, y2 = polar(r2, a2)
    x3, y3 = polar(r1, a2); x4, y4 = polar(r1, a1)
    return (f"M{x1:.2f},{y1:.2f} A{r2},{r2} 0 {large} 1 {x2:.2f},{y2:.2f} "
            f"L{x3:.2f},{y3:.2f} A{r1},{r1} 0 {large} 0 {x4:.2f},{y4:.2f} Z")


def wheel_svg():
    step = 360 / 28
    out = ['<svg class="wheel-svg" viewBox="-300 -300 600 600" aria-hidden="true" focusable="false">',
           '<defs>']
    # caminos para el texto curvo de cada fase (en el anillo interior)
    for p in PHASES:
        a1 = (p["days"][0] - 1) * step
        a2 = p["days"][1] * step
        r = 196
        x1, y1 = polar(r, a1 + 1); x2, y2 = polar(r, a2 - 1)
        large = 1 if (a2 - a1) > 180 else 0
        out.append(f'<path id="arc-{p["id"]}" d="M{x1:.2f},{y1:.2f} A{r},{r} 0 {large} 1 {x2:.2f},{y2:.2f}"/>')
    out.append('</defs><g class="wheel-rot">')
    out.append('<circle r="292" class="wheel-halo"/>')
    for d in range(1, 29):
        p = next(x for x in PHASES if x["days"][0] <= d <= x["days"][1])
        a1, a2 = (d - 1) * step + 0.6, d * step - 0.6
        out.append(f'<path class="seg seg-{p["id"]}" data-day="{d}" d="{arc_path(232, 284, a1, a2)}" fill="{p["ring"]}"/>')
        tx, ty = polar(258, (d - 0.5) * step)
        rot = (d - 0.5) * step
        out.append(f'<text class="day" data-a="{rot:.2f}" x="{tx:.2f}" y="{ty:.2f}" transform="rotate({rot + 90:.2f} {tx:.2f} {ty:.2f})" '
                   f'fill="{p["ink"]}">{d}</text>')
    for p in PHASES:
        a1 = (p["days"][0] - 1) * step + 0.6
        a2 = p["days"][1] * step - 0.6
        out.append(f'<path class="phase-arc arc-{p["id"]}" d="{arc_path(172, 226, a1, a2)}" fill="{p["soft"]}"/>')
        out.append(f'<text class="phase-label"><textPath href="#arc-{p["id"]}" startOffset="50%" text-anchor="middle">{e(p["short"])}</textPath></text>')
    out.append('<circle r="166" class="wheel-core"/>')
    out.append('<circle r="150" class="wheel-core-line"/>')
    out.append('</g></svg>')
    return "".join(out)


def product_card(img, name, desc, price, tag=None):
    btn = wa(f"Hola Rosa Pastel, quiero pedir: {name}")
    price_html = f'<span class="price">{e(price)}</span>' if price else '<span class="price price-ask">Pregunta el precio</span>'
    return f'''<article class="pcard">
  <img src="assets/img/{img}.webp" alt="{e(name)}" loading="lazy" decoding="async" class="pcard-img">
  <div class="pcard-body">
    <h4>{e(name)}</h4>
    <p>{e(desc)}</p>
    <div class="pcard-foot">{price_html}<a class="link-wa" href="{btn}" target="_blank" rel="noopener">Pedir<svg class="ico"><use href="#i-arrow"/></svg></a></div>
  </div>
</article>'''


def phases_html():
    parts = []
    for i, p in enumerate(PHASES):
        d1, d2 = p["days"]
        days = f"Días {d1} a {d2}"
        nut = "".join(
            f'<li><img src="assets/img/{img}.webp" alt="" loading="lazy" decoding="async"><span>{e(n)}</span></li>'
            for n, img in p["nutrients"])
        prods = "".join(product_card(*x) for x in p["products"])
        parts.append(f'''<article class="phase" id="fase-{p["id"]}" data-phase="{p["id"]}" data-d1="{d1}" data-d2="{d2}" style="--ph:{p["ring"]};--ph-soft:{p["soft"]}">
  <header class="phase-head">
    <span class="phase-days">{days}</span>
    <h3>{e(p["name"])}</h3>
  </header>
  <p class="phase-what">{e(p["what"])}</p>
  <div class="phase-helps">
    <p><strong>Qué te ayuda:</strong> {e(p["helps"])}</p>
    <ul class="nutrients">{nut}</ul>
  </div>
  <div class="phase-products">{prods}</div>
</article>''')
    return "\n".join(parts)


# ---------------------------------------------------------------- carta
WORLDS = [
    dict(id="galletas", title="Galletas gigantes", word="Galletas",
         lede="Gruesas, crocantes por fuera y suaves por dentro. Van empacadas, listas para regalar o mandar a provincia.",
         items=[
             ("p-dubai", "Chocolate Dubai", "Crema de pistacho y kataifi crocante. La más vendida.", "S/ 17.90"),
             ("p-chocopecana", "Chocopecana", "Chocolate y pecanas tostadas.", "S/ 13.90"),
             ("p-raffaello", "Raffaello", "Coco y chocolate blanco.", "S/ 16.90"),
             ("p-avena", "Avena cowboy", "La de avena, para todos los días.", "S/ 10.90"),
         ],
         also="También: Ferrero Rocher, Cookies n' cream, Coffee Nitro, Apple pie, Snicker saludable y Pistacho con chocolate blanco.",
         floats=["i-pistacho", "i-pecan", "i-avellana", "i-cacao"]),
    dict(id="bebidas", title="Matchas y lattes", word="Matcha",
         lede="Vaso de 12 oz. Los sabores de fruta llevan compota casera endulzada con alulosa. Agranda desde S/ 3.50.",
         items=[
             ("p-matcha", "Matcha latte", "El clásico, con leche y hielo.", "S/ 14.90"),
             ("p-blueberry", "Blueberry matcha", "Con compota de arándanos.", "S/ 16.90"),
             ("p-mango", "Mango matcha", "Con compota de mango.", "S/ 15.90"),
             ("p-butterfly", "Butterfly latte", "Flor de clitoria y frutos rojos.", "S/ 17.90"),
         ],
         also="También: Berry matcha, Caramel macchiato, Mango latte e Iced latte.",
         floats=["i-matcha", "i-berries", "i-mango", "i-butterfly"]),
    dict(id="panetones", title="Panetones de masa madre", word="Navidad",
         lede="Mantequilla de verdad, yemas, vainilla amazónica y naranja confitada en casa. Sin mejoradores ni conservantes.",
         items=[
             ("p-pistacchione", "Pistacchione", "600 g. El más pedido del año pasado.", "S/ 74.90"),
             ("p-cioccolatto", "Al cioccolatto", "520 g. Masa de chocolate.", "S/ 57.90"),
             ("p-clasico", "Clásico", "500 g. Pasas, arándanos y naranja confitada.", "S/ 45.90"),
         ],
         also="También: Praliné de pecanas (S/ 48.90) y Tiramisú (S/ 74.90).",
         floats=["i-naranja", "i-pistacho", "i-cacao"]),
]


def world_html(w):
    first = w["items"][0]
    pills = []
    for idx, (img, name, desc, price) in enumerate(w["items"]):
        pills.append(
            f'<button class="pill" type="button" role="tab" aria-selected="{"true" if idx == 0 else "false"}" '
            f'data-img="assets/img/{img}.webp" data-name="{e(name)}" data-desc="{e(desc)}" data-price="{e(price)}" '
            f'data-wa="{e(wa("Hola Rosa Pastel, quiero pedir: " + name))}">'
            f'<img src="assets/img/{img}.webp" alt="" loading="lazy" decoding="async"><span>{e(name)}</span></button>')
    floats = "".join(
        f'<img class="float f{i + 1}" src="assets/img/{f}.webp" alt="" loading="lazy" decoding="async" data-speed="{[0.5, -0.4, 0.8, -0.6][i % 4]}">'
        for i, f in enumerate(w["floats"]))
    return f'''<section class="world world-{w["id"]}" id="{w["id"]}" data-world="{w["id"]}">
  <div class="world-word" aria-hidden="true">{e(w["word"])}</div>
  <div class="wrap world-grid">
    <div class="world-copy">
      <h3 class="world-title">{e(w["title"])}</h3>
      <p class="world-lede">{e(w["lede"])}</p>
      <div class="world-pick" aria-live="polite">
        <p class="pick-name">{e(first[1])}</p>
        <p class="pick-desc">{e(first[2])}</p>
        <div class="pick-foot"><span class="pick-price">{e(first[3])}</span>
          <a class="btn btn-ink pick-wa" href="{wa("Hola Rosa Pastel, quiero pedir: " + first[1])}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-wa"/></svg>Pedir este</a></div>
      </div>
      <div class="pills" role="tablist" aria-label="Sabores de {e(w["title"])}">{"".join(pills)}</div>
      <p class="world-also">{e(w["also"])}</p>
    </div>
    <div class="world-stage">
      <div class="plate"></div>
      <img class="hero-prod" src="assets/img/{first[0]}.webp" alt="{e(first[1])}" loading="lazy" decoding="async">
      {floats}
    </div>
  </div>
</section>'''


def worlds_html():
    return "\n".join(world_html(w) for w in WORLDS)


# ---------------------------------------------------------------- armado
def main():
    tpl = open(os.path.join(HERE, "index.src.html"), encoding="utf-8").read()
    sprite = open(os.path.join(HERE, "assets/img/sprite.svg"), encoding="utf-8").read()
    logo = open(os.path.join(HERE, "assets/img/logo.svg"), encoding="utf-8").read()
    logo_inner = re.sub(r'^<svg ', '<svg class="logo-svg" ', logo)
    html = (tpl.replace("{{SPRITE}}", sprite)
               .replace("{{LOGO}}", logo_inner)
               .replace("{{WHEEL}}", wheel_svg())
               .replace("{{PHASES}}", phases_html())
               .replace("{{WORLDS}}", worlds_html()))
    html = re.sub(r"\{\{WA:([^}]*)\}\}", lambda m: wa(m.group(1)), html)
    left = re.findall(r"\{\{[A-Z]+\}\}", html)
    assert not left, left
    open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(html)
    print("index.html", len(html))


if __name__ == "__main__":
    main()
