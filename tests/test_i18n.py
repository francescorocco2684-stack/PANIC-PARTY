"""Le lingue: ogni voce le ha tutte, con gli stessi segnaposto, e copre tutto il catalogo."""
import json
import re
import shutil
import subprocess
import unicodedata
from pathlib import Path

import pytest

import config
from server import settings

WEB = Path(__file__).resolve().parents[1] / "web" / "js"


@pytest.fixture(scope="module")
def i18n():
    node = shutil.which("node")
    if not node:
        pytest.skip("serve Node")
    script = f"const m = await import({json.dumps((WEB / 'i18n.js').as_uri())}); console.log(JSON.stringify([m.LANGS, m.TEXTS]))"
    return json.loads(subprocess.run([node, "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout)


def test_every_text_has_all_languages_with_the_same_placeholders(i18n):
    langs, texts = i18n
    assert tuple(langs) == config.LANGS
    for key, values in texts.items():
        assert len(values) == len(langs) and all(values), key
        assert len({tuple(sorted(re.findall(r"\{\d\}", v))) for v in values}) == 1, key


def test_every_key_used_and_every_catalog_name_is_there(i18n):
    texts = i18n[1]
    used = {k for f in WEB.rglob("*.js") for k in re.findall(r"\btr\('([\w.]+)'[,)]", f.read_text(encoding="utf-8"))}
    catalog = settings.catalog()
    used |= {f"mg.{m['id']}" for m in catalog["minigames"]} | {f"item.{i['id']}" for i in catalog["items"]}
    used |= {f"map.{m['id']}" for m in catalog["maps"]}
    for theme in catalog["themes"]:
        used |= {f"theme.{theme['id']}", f"label.{theme['id']}", f"special.{theme['id']}"}
    used |= {reason[0] for reason in (settings.blocked(settings.defaults(), 1), settings.blocked(settings.apply(settings.defaults(), {"minigames": []}), 2))}
    assert used - set(texts) == set()
    assert settings.apply(settings.defaults(), {"tvLang": "de"})["tvLang"] == "de"
    assert settings.apply(settings.defaults(), {"tvLang": "xx"})["tvLang"] == "it"


def test_italian_is_what_the_server_already_says(i18n):
    """In italiano il gioco resta quello di prima: la colonna italiana ripete le frasi del server."""
    italian = lambda key, *args: re.sub(r"\{(\d)\}", lambda m: str(args[int(m[1])]), i18n[1][key][0])
    catalog = settings.catalog()
    for prefix, rows in (("mg", catalog["minigames"]), ("item", catalog["items"]), ("map", catalog["maps"]), ("theme", catalog["themes"])):
        for row in rows:
            assert italian(f"{prefix}.{row['id']}") == row["name"]
    for theme in catalog["themes"]:
        for key, part in [(theme["id"], theme)] + ([(theme["extra"]["square"], theme["extra"])] if "extra" in theme else []):
            assert italian(f"label.{key}") == part["label"]
            assert italian(f"special.{key}", *part.get("args", [])) == part["special"]
    for key, number, sentence in (settings.blocked(settings.defaults(), 1), settings.blocked(settings.apply(settings.defaults(), {"minigames": []}), 2)):
        assert italian(key, number) == sentence
    room = (WEB.parents[1] / "server" / "room.py").read_text(encoding="utf-8")
    for sentence, key in re.findall(r'"m": "([^"]+)", "k": "(\w+)"', room):
        assert italian(key) == sentence


def test_every_italian_sentence_has_its_translations():
    node = shutil.which("node")
    if not node:
        pytest.skip("serve Node")
    script = f"const m = await import({json.dumps((WEB / 'frasi.js').as_uri())}); console.log(JSON.stringify(m.FRASI))"
    frasi = json.loads(subprocess.run([node, "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout)
    for italian, others in frasi.items():
        assert len(others) == 3 + 1 and all(others), italian
        assert all(set(re.findall(r"\{\d\}", o)) == set(re.findall(r"\{\d\}", italian)) for o in others), italian
    # ogni frase passata a T(...), anche dentro un «se … allora» (nelle scene in pixel si chiamano str() e mark())
    used = set()
    for f in WEB.rglob("*.js"):
        for call in re.findall(r"\b(?:[TN]|str|mark)\(([^()]*(?:\([^()]*\)[^()]*)*)\)", f.read_text(encoding="utf-8")):
            first = re.split(r",(?=(?:[^']*'[^']*')*[^']*$)", call)[0]
            first = re.sub(r"[=!]==\s*'[^']*'", "", first)      # i confronti non sono frasi
            used |= {m.replace("\\'", "'") for m in re.findall(r"(?:^|[?:]\s*)'((?:[^'\\]|\\.)*)'", first)}
    assert used - set(frasi) == set()


def server_sentences():
    """Le frasi che il server manda alle pagine: nomi e regole dei giochi, oggetti, caselle, punteggi, errori."""
    from game.items import ITEMS
    from game.themes import THEMES, legend
    from minigames import REGISTRY
    from minigames.duels import DUELS
    out = set()
    for cls in [*REGISTRY.values(), *(DUELS.values() if isinstance(DUELS, dict) else DUELS)]:
        out |= {getattr(x, "template", x) for x in (cls.name, cls.summary, *cls.rules)}
    out |= {getattr(v["desc"], "template", v["desc"]) for v in ITEMS.values()}
    out |= {getattr(row[k], "template", row[k]) for theme in THEMES for row in legend(theme) for k in ("name", "desc")}
    root = WEB.parents[1]
    for f in [*(root / "game").glob("*.py"), *(root / "minigames").glob("*.py")]:
        code = f.read_text(encoding="utf-8")
        out |= set(re.findall(r'(?:Msg|GameError)\("((?:[^"\\]|\\.)*)"', code))
        for body in re.findall(r"def score_text\(self, pid\):\n((?:        .*\n)+)", code):
            out |= set(re.findall(r'"((?:[^"\\\n]|\\.)*)"', body))
    return {s for s in out - {"", "out", "o", "i"} if not re.search(r"\{[a-z]", s)}       # «out» è una chiave, non una frase


def test_every_server_sentence_has_its_translations(i18n):
    node = shutil.which("node")
    script = f"const m = await import({json.dumps((WEB / 'frasi.js').as_uri())}); console.log(JSON.stringify(Object.keys(m.FRASI)))"
    known = set(json.loads(subprocess.run([node, "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout))
    known |= {values[0] for values in i18n[1].values()}
    assert server_sentences() - known == set()


def test_the_pixel_font_draws_every_translated_character():
    node = shutil.which("node")
    if not node:
        pytest.skip("serve Node")
    src = (WEB / "western.js").read_text(encoding="utf-8")
    font = set(re.findall(r"(?:'(.)'|\b([A-Z0-9])):", src[src.index("const FONT"):src.index("const MARKS")]))
    font = {a or b for a, b in font} | {'"', "'"}     # le due chiavi scritte fra virgolette diverse
    scenes = "".join((WEB / f"{name}.js").read_text(encoding="utf-8") for name in
                     ["western", "fencing", "pixelgames", "newgames", "dragon", "escape", "mg/duel_western", "mg/duel_fencing", "mg/impostor"])
    script = f"const m = await import({json.dumps((WEB / 'frasi.js').as_uri())}); console.log(JSON.stringify(m.FRASI))"
    frasi = json.loads(subprocess.run([node, "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout)
    for italian, others in frasi.items():
        if italian.replace("'", "\\'") not in scenes:
            continue
        for text in [italian, *others]:
            text = re.sub(r"\{\d\}", "", text).replace("…", "...").replace("’", "'").upper()
            missing = {ch for ch in text if ch not in font and unicodedata.normalize("NFD", ch)[0] not in font}
            assert not missing, (text, missing)
