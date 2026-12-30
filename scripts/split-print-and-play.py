"""Cuts the game's print files into one PDF per hero, rules first.

    python3 scripts/split-print-and-play.py 6_Heroes.pdf Cass_Cade.pdf

Muscle Memories prints six heroes in one file: two pages of rules, then five
pages each. Cass has a file of their own, rules included. Needs pypdf. Writes
public/print-and-play. Then update PRINT_VERSION in src/data/game.ts.
"""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter

OUT = Path(__file__).parent.parent / "public/print-and-play"
RULES, SHEETS = 2, 5
HEROES = {
    "Drew Blood": "drew-blood",
    "Anne Kerr": "anne-kerr",
    "Art Tillery": "art-tillery",
    "Arielle Salt": "arielle-salt",
    "Brie Auche": "brie-auche",
    "Paul Ariety": "paul-ariety",
    "Cass Cade": "cass-cade",
}

many, cass = (PdfReader(path) for path in sys.argv[1:3])
assert len(many.pages) == RULES + SHEETS * 6
assert len(cass.pages) == RULES + SHEETS

for i, (name, slug) in enumerate(HEROES.items()):
    book, start = (cass, RULES) if name == "Cass Cade" else (many, RULES + SHEETS * i)
    # A hero's sheets open on their hero card.
    assert name in book.pages[start].extract_text(), name
    writer = PdfWriter()
    for n in [*range(RULES), *range(start, start + SHEETS)]:
        writer.add_page(book.pages[n])
    writer.add_metadata({"/Title": f"Muscle Memories: {name}"})
    writer.compress_identical_objects()
    writer.write(OUT / f"muscle-memories-{slug}.pdf")
    print(slug, len(writer.pages), (OUT / f"muscle-memories-{slug}.pdf").stat().st_size)
