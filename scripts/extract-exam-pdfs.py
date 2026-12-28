"""Local-only verification aid; never downloads exam material."""
from pathlib import Path
import pymupdf

target = Path(".data/authoring/english/pdf")
target.mkdir(parents=True, exist_ok=True)
for file in Path("english/exams").glob("*.pdf"):
    doc = pymupdf.open(file)
    (target / (file.stem + ".txt")).write_text(
        "\n\n".join(f"PAGE {i + 1}\n{page.get_text()}" for i, page in enumerate(doc)),
        encoding="utf-8",
    )
    print(file.name, len(doc), "pages")
