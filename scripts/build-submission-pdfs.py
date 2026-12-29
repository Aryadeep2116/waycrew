"""Generate submission PDFs from the reviewed Markdown notes (release-only tooling)."""
from pathlib import Path
import re
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / "Aryadeep Biswas"
PREVIEWS = ROOT / "tmp" / "pdfs"
OUT.mkdir(parents=True, exist_ok=True)
PREVIEWS.mkdir(parents=True, exist_ok=True)
INK = colors.HexColor("#102018")
MUTED = colors.HexColor("#4B5B51")
ACCENT = colors.HexColor("#B7FF00")

def inline(text):
    text = escape(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    return re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)

def footer(canvas, doc):
    w, h = A4
    canvas.setStrokeColor(colors.HexColor("#D5DED7"))
    canvas.line(44, 35, w - 44, 35)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(44, 23, "WAYCREW / Aryadeep Biswas / Round 2")
    canvas.drawRightString(w - 44, 23, str(doc.page))

def generate(source, filename, compact=False):
    target = OUT / filename
    body = ParagraphStyle("body", fontName="Helvetica", fontSize=9.6 if compact else 10.5,
                          leading=13.1 if compact else 15, textColor=INK, spaceAfter=8 if compact else 10)
    title = ParagraphStyle("title", parent=body, fontName="Helvetica-Bold", fontSize=24,
                           leading=28, spaceAfter=15)
    subtitle = ParagraphStyle("sub", parent=body, fontName="Helvetica-Bold", fontSize=12,
                              leading=16, spaceBefore=8, spaceAfter=6)
    doc = SimpleDocTemplate(str(target), pagesize=A4, rightMargin=44, leftMargin=44,
                            topMargin=39, bottomMargin=47,
                            title=filename.replace("_", " ").removesuffix(".pdf"), author="WAYCREW / prepared with Codex assistance")
    flow = []
    for block in (ROOT / source).read_text(encoding="utf-8").strip().split("\n\n"):
        if block.startswith("# "):
            flow.append(Paragraph(inline(block[2:]), title))
            flow.append(Paragraph("SKG INTERNSHIP CHALLENGE / PRODUCT BUILD", ParagraphStyle("eyebrow", parent=body, fontSize=8, textColor=MUTED, spaceAfter=14)))
        elif block.startswith("## "):
            flow.append(Paragraph(inline(block[3:]), subtitle))
        else:
            flow.append(Paragraph(inline(block.replace("\n", " ")), body))
    doc.build(flow, onFirstPage=footer, onLaterPages=footer)
    pdf = pymupdf.open(target)
    if compact and len(pdf) != 1:
        raise RuntimeError(f"Product note must be one page, got {len(pdf)}")
    for i, page in enumerate(pdf):
        page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5)).save(PREVIEWS / f"{target.stem}-{i + 1}.png")
        for block in page.get_text("blocks"):
            if block[1] < 0 or block[3] > page.rect.height:
                raise RuntimeError(f"Text outside page: {target.name} page {i + 1}")
    print(f"{target.name}: {len(pdf)} page(s), {target.stat().st_size} bytes; rendered previews in {PREVIEWS}")

if __name__ == "__main__":
    generate("docs/PRODUCT_NOTE.md", "04_Product_Note.pdf", compact=True)
    generate("docs/AI_DEVELOPMENT_NOTES.md", "05_AI_Development_Notes.pdf")
