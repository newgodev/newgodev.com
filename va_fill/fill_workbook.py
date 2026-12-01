#!/usr/bin/env python3
"""Fill SHEK Yu Ho VA workbook pages 1-12 from his two drawings."""

from __future__ import annotations

from pathlib import Path

import pymupdf

ROOT = Path("/workspace/va_fill")
SRC = ROOT / "workbook_blank.pdf"
OUT = ROOT / "SHEK_Yu_Ho_My_Unique_Self_FILLED_pages1-12.pdf"
ART = ROOT / "art"
FONT = "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc"

WHITE = (1, 1, 0.92)
CREAM = (1, 0.98, 0.85)
DARK = (0.12, 0.12, 0.12)


def ensure_font(page):
    page.insert_font(fontname="cjk", fontfile=FONT)


def insert_text(page, point, text, fontsize=11, color=DARK):
    ensure_font(page)
    page.insert_text(point, text, fontsize=fontsize, fontname="cjk", color=color)


def insert_box(page, rect, text, fontsize=9, color=DARK, align=0):
    ensure_font(page)
    return page.insert_textbox(
        rect,
        text,
        fontsize=fontsize,
        fontname="cjk",
        color=color,
        align=align,
    )


def mark_tick(page, x, y, color=WHITE):
    """Draw a clear handwritten-style tick over a checkbox."""
    page.draw_line(pymupdf.Point(x, y + 6), pymupdf.Point(x + 5, y + 12), color=color, width=2)
    page.draw_line(pymupdf.Point(x + 5, y + 12), pymupdf.Point(x + 14, y), color=color, width=2)


def add_image(page, path, rect):
    page.insert_image(rect, filename=str(path), keep_proportion=True)


def fill_page2(page):
    insert_text(page, (112, 80), "SHEK Yu Ho  石宇浩", fontsize=11, color=DARK)
    insert_text(page, (275, 80), "26", fontsize=11, color=DARK)
    insert_text(page, (365, 80), "3G", fontsize=11, color=DARK)

    # Mark-weighted answers: Q1–Q4 = 2 marks each; Q5 = 4 marks (longest).
    # Place compact notes under each prompt in the yellow box, then fuller
    # Q5 block + face copy in the white area below.
    insert_box(
        page,
        pymupdf.Rect(288, 196, 575, 212),
        "1. The huge open mouth + shut eyes. Laugh and scream look the same — strong B/W contrast.",
        fontsize=6.5,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(288, 234, 575, 250),
        "2. Teens/adults under identity & mental pressure; Chinese contemporary-art viewers (not kids).",
        fontsize=6.5,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(288, 252, 575, 268),
        "3. Yes — modern mental overload; society forces a “normal/happy face” that hides real feeling.",
        fontsize=6.5,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(288, 290, 575, 318),
        "4. Links to my drawings 傷心/絕望/混亂: calm outside, chaos vortex inside (school stress).",
        fontsize=6.5,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(288, 340, 575, 365),
        "5. Exaggerated face = symbol of inner state; emotion pushed until almost abstract (mask).",
        fontsize=6.5,
        color=DARK,
    )
    # Fuller Q5 (4 marks) in white area left; copy face on the right
    insert_box(
        page,
        pymupdf.Rect(292, 372, 410, 492),
        "Q5 detail (4 marks):\n"
        "Core symbol = exaggerated facial expression as a mask of the inner mind. "
        "In Second State, the repeated laughing/screaming face is not a cute portrait; "
        "it shows conflict between outer performance and true feeling. "
        "Serial panels + high-contrast monochrome make the person become a symbol of "
        "emotional pressure / 混亂, matching my own 傷心–絕望 drawings.",
        fontsize=6.3,
        color=DARK,
    )
    add_image(page, ART / "p2_copy_face.jpg", pymupdf.Rect(412, 375, 535, 492))


def fill_page3(page):
    insert_text(
        page,
        (520, 212),
        "quiet, thoughtful, hide-then-open, much thoughts (INFP)",
        fontsize=13,
        color=WHITE,
    )
    insert_text(
        page,
        (360, 268),
        "honest emotion, creative, tech-curious, resilient under pressure",
        fontsize=13,
        color=WHITE,
    )
    insert_box(
        page,
        pymupdf.Rect(40, 370, 760, 520),
        "music · drawing · AI / computer · anime & Netflix · DJI / gadgets · resting on the sofa to forget stress",
        fontsize=16,
        color=WHITE,
    )


def fill_page4(page):
    insert_text(
        page,
        (550, 142),
        "lying on the sofa after school — one quiet moment when stress finally drops",
        fontsize=12,
        color=WHITE,
    )
    insert_text(page, (210, 315), "charcoal grey-blue", fontsize=14, color=WHITE)
    rc = insert_box(
        page,
        pymupdf.Rect(40, 420, 760, 540),
        "It matches my inner emotional drawings: 傷心, 絕望, 混亂. "
        "Dark grey-blue feels like heavy thoughts, but it is also the calm colour of night rest on the sofa — "
        "pressure and peace in one tone.",
        fontsize=14,
        color=WHITE,
    )
    print("page4 textbox leftover:", rc)


def fill_page5(page):
    insert_text(page, (520, 520), "Confused / Chaos 混亂", fontsize=14, color=WHITE)
    add_image(page, ART / "p5_three_faces.jpg", pymupdf.Rect(80, 200, 720, 480))


def fill_page6(page):
    # Fill on the blank lines to the right of each Item label
    insert_text(page, (200, 252), "Sofa (rest / forgot all stress)", fontsize=12, color=WHITE)
    insert_text(page, (200, 302), "Chaos vortex (混亂 thoughts)", fontsize=12, color=WHITE)
    insert_text(page, (200, 352), "Glasses (quiet watching)", fontsize=12, color=WHITE)
    insert_text(page, (200, 402), "Music (inner soundtrack)", fontsize=12, color=WHITE)
    insert_text(page, (200, 452), "Hidden lock (camouflage self)", fontsize=12, color=WHITE)
    add_image(page, ART / "p6_symbols.jpg", pymupdf.Rect(420, 120, 760, 520))


def fill_page7(page):
    # Checkbox x~20; draw ticks slightly inside
    mark_tick(page, 22, 122, WHITE)  # Resilient & brave
    mark_tick(page, 22, 191, WHITE)  # Free & creative
    mark_tick(page, 22, 226, WHITE)  # Quiet & thoughtful
    rc = insert_box(
        page,
        pymupdf.Rect(60, 328, 760, 360),
        "Charcoal symbolic portrait: sofa + glasses head in front, chaos vortex in the chest, "
        "music notes and a lock as border — rest fighting heavy thoughts.",
        fontsize=11,
        color=WHITE,
    )
    print("page7 scene leftover:", rc)
    insert_text(page, (585, 485), "quiet honesty & resilience", fontsize=12, color=CREAM)


def fill_page8(page):
    add_image(page, ART / "p8_drafts.jpg", pymupdf.Rect(120, 100, 760, 330))
    insert_text(page, (330, 360), "2", fontsize=14, color=WHITE)
    insert_box(
        page,
        pymupdf.Rect(280, 410, 760, 460),
        "Draft 2 shows my real inner state best — the chaos vortex as a face, linked to 混亂 / 絕望, "
        "while still forming a portrait shape.",
        fontsize=11,
        color=WHITE,
    )


def fill_page9(page):
    insert_box(
        page,
        pymupdf.Rect(30, 100, 760, 160),
        "chaos vortex face + sofa + glasses  (core: heavy thoughts seeking rest)",
        fontsize=14,
        color=WHITE,
    )
    insert_box(
        page,
        pymupdf.Rect(30, 295, 760, 350),
        "charcoal grey, deep blue-grey, soft graphite black",
        fontsize=14,
        color=WHITE,
    )
    insert_box(
        page,
        pymupdf.Rect(30, 415, 760, 470),
        "pale cool grey / quiet night blue (sofa-rest atmosphere)",
        fontsize=14,
        color=WHITE,
    )
    insert_box(
        page,
        pymupdf.Rect(30, 530, 760, 575),
        "music-note border, tiny lock motif, faint word fragments (stress / relax) in the background only",
        fontsize=12,
        color=WHITE,
    )


def fill_page10(page):
    insert_box(
        page,
        pymupdf.Rect(40, 520, 760, 580),
        "Difficulty: turning messy emotions into clear symbols without a realistic face. "
        "Solution: keep Geng Jianyi-style exaggeration + my vortex/sofa symbols; use one colour family (charcoal grey-blue).",
        fontsize=12,
        color=WHITE,
    )


def fill_page11(page):
    for y in (122, 220, 318, 416):
        mark_tick(page, 30, y, DARK)


def fill_page12(page):
    page.draw_oval(pymupdf.Rect(15, 75, 250, 115), color=(0.85, 0.1, 0.1), width=2.5)
    page.draw_oval(pymupdf.Rect(350, 148, 510, 178), color=(0.85, 0.1, 0.1), width=2.5)
    insert_box(
        page,
        pymupdf.Rect(130, 260, 760, 310),
        "I showed my real inner emotions (sad / despair / chaos) through symbols, not a pretty fake smile.",
        fontsize=12,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(50, 365, 740, 410),
        "My unique self is quiet outside but heavy with thoughts — beauty is honesty, not perfection.",
        fontsize=12,
        color=DARK,
    )
    insert_box(
        page,
        pymupdf.Rect(30, 480, 760, 560),
        "Make the sofa-rest side brighter so the contrast with the chaos vortex is clearer; add a few music notes in the border.",
        fontsize=12,
        color=DARK,
    )


def main():
    doc = pymupdf.open(SRC)
    fillers = {
        1: fill_page2,
        2: fill_page3,
        3: fill_page4,
        4: fill_page5,
        5: fill_page6,
        6: fill_page7,
        7: fill_page8,
        8: fill_page9,
        9: fill_page10,
        10: fill_page11,
        11: fill_page12,
    }
    for idx, fn in fillers.items():
        fn(doc[idx])
    doc.save(OUT, garbage=4, deflate=True)
    print("wrote", OUT, "pages", doc.page_count)


if __name__ == "__main__":
    main()
