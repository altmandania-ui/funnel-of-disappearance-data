"""
Builds web/public/data/gsi2023.json from the official Global Slavery Index 2023 dataset.

The workbook is Walk Free's own file (data/sources/2023-Global-Slavery-Index-Data.zip), downloaded
from https://www.walkfree.org/global-slavery-index/downloads/ under the Global Slavery Index Data
Licence. Nothing is estimated or filled in here: each row is copied from the sheet
"GSI 2023 summary data" (country, population, region, prevalence per 1,000, estimated number).
Countries the index gives no prevalence for keep null.

    python3 -I scripts/gsi2023.py
"""
import io, json, re, zipfile, datetime, os
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "data", "sources", "2023-Global-Slavery-Index-Data.zip")
OUT = os.path.join(HERE, "..", "web", "public", "data", "gsi2023.json")
COUNTRIES = os.path.join(HERE, "..", "src", "countries.ts")
M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

def sheet(book, name):
    strings = ["".join(t.text or "" for t in si.iter(M + "t")) for si in ET.fromstring(book.read("xl/sharedStrings.xml")).findall(M + "si")]
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(book.read("xl/_rels/workbook.xml.rels"))}
    for s in ET.fromstring(book.read("xl/workbook.xml")).find(M + "sheets"):
        if s.get("name") != name: continue
        rows = []
        for row in ET.fromstring(book.read("xl/" + rels[s.get(R + "id")].lstrip("/").replace("xl/", ""))).iter(M + "row"):
            cells = {}
            for c in row.findall(M + "c"):
                n = 0
                for ch in re.match(r"[A-Z]+", c.get("r")).group(): n = n * 26 + ord(ch) - 64
                v = c.find(M + "v")
                cells[n - 1] = None if v is None else strings[int(v.text)] if c.get("t") == "s" else v.text
            rows.append([cells.get(i) for i in range(max(cells) + 1)] if cells else [])
        return rows
    raise SystemExit(f"sheet {name!r} not found")

# the names the index uses, where they differ from the project's country table (src/countries.ts)
ALIAS = {
    "China": "CHN", "Côte d'Ivoire": "CIV", "Czechia": "CZE", "Gambia": "GMB", "Iran": "IRN", "Lao PDR": "LAO", "Moldova": "MDA",
    "North Macedonia": "MKD", "Russia": "RUS", "Syria": "SYR", "Taiwan": "TWN", "Tanzania": "TZA", "Viet Nam": "VNM",
}

def main():
    outer = zipfile.ZipFile(SRC)
    book = zipfile.ZipFile(io.BytesIO(outer.read(outer.namelist()[0])))
    rows = sheet(book, "GSI 2023 summary data")
    head = next(i for i, r in enumerate(rows) if r and r[0] == "Country")
    assert rows[head][:5] == ["Country", "Population", "Region", "Estimated prevalence of modern slavery per 1,000 population", "Estimated number of people in modern slavery"], rows[head][:5]
    table = {name.lower(): iso for iso, name in re.findall(r'\[\s*\d+\s*,\s*"([A-Z]{3})"\s*,\s*"([^"]+)"\s*\]', open(COUNTRIES, encoding="utf-8").read())}
    out, missing = [], []
    for r in rows[head + 1:]:
        if not r or not r[0]: continue
        name = r[0].strip()
        iso = ALIAS.get(name) or table.get(name.lower())
        if not iso: missing.append(name)
        out.append({
            "country": name, "iso3": iso, "region": r[2],
            "population": (int(float(r[1])) or None) if r[1] else None,  # the sheet has 0 where it gives no population
            "prevalencePer1000": float(r[3]) if r[3] is not None else None,
            "estimatedPeople": int(float(r[4])) if r[4] is not None else None,
        })
    if missing: raise SystemExit("no ISO code for: " + ", ".join(missing) + "\nadd them to ALIAS")
    doc = {
        "source": {
            "name": "Walk Free — Global Slavery Index 2023 Dataset",
            "credit": "Global Slavery Index 2023 Dataset, Minderoo Foundation, available from: www.globalslaveryindex.org",
            "citation": "Walk Free 2023, The Global Slavery Index 2023, Minderoo Foundation. Available from: https://www.walkfree.org/global-slavery-index/downloads/",
            "url": "https://www.walkfree.org/global-slavery-index/downloads/",
            "file": "2023-Global-Slavery-Index-Data.xlsx, sheet \"GSI 2023 summary data\"",
            "licence": "Global Slavery Index Data Licence (Minderoo Foundation). Provided without warranty; no connection with or endorsement by Minderoo Foundation is implied.",
            "downloaded": "2026-12-03",
            "year": 2023, "referenceYear": 2021,
            "populationSource": "United Nations, World Population Prospects 2019, rounded to the nearest thousand (as given in the dataset)",
        },
        "method": "Copied from the dataset by scripts/gsi2023.py. Nothing is estimated: countries without a prevalence estimate in the index keep null.",
        "built": datetime.date.today().isoformat(),
        "countries": out,
    }
    json.dump(doc, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(out), "countries,", sum(1 for c in out if c["prevalencePer1000"] is not None), "with a prevalence estimate ->", os.path.relpath(OUT))

main()
