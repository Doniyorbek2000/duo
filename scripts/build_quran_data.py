#!/usr/bin/env python3
"""Build bundled Quran data for the Duo app.

Downloads the Uthmani (Hafs) Arabic text and the Uzbek translation by
Shayx Muhammad Sodiq Muhammad Yusuf (with his explanatory notes) from the
open fawazahmed0/quran-api dataset (Tanzil-derived), normalises it and writes:

  src/data/quran/sNNN.json     one file per surah: [[arabic, uzbek_cyrillic], ...]
  src/data/quran/index.ts      lazy loaders for each surah
  src/data/surahs.generated.ts surah metadata (names, ayah counts, juz, page)

Usage:
  python3 scripts/build_quran_data.py [--cache DIR]
"""
from __future__ import annotations

import argparse
import json
import logging
import re
import sys
import urllib.request
from dataclasses import dataclass
from pathlib import Path

LOG = logging.getLogger("build_quran_data")
BASE_URL = "https://raw.githubusercontent.com/fawazahmed0/quran-api/1"
ARABIC_EDITION = "ara-quranuthmanihaf"
UZBEK_EDITION = "uzb-muhammadsodikmu"
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "src" / "data" / "quran"
META_FILE = ROOT / "src" / "data" / "surahs.generated.ts"

# Uzbek (Latin) surah names and meanings, index = surah number - 1.
SURAH_UZ: list[tuple[str, str]] = [
    ("Fotiha", "Ochuvchi"), ("Baqara", "Sigir"), ("Oli Imron", "Imron oilasi"),
    ("Niso", "Ayollar"), ("Moida", "Dasturxon"), ("An'om", "Chorva"),
    ("A'rof", "A'rof"), ("Anfol", "O'ljalar"), ("Tavba", "Tavba"),
    ("Yunus", "Yunus alayhissalom"), ("Hud", "Hud alayhissalom"),
    ("Yusuf", "Yusuf alayhissalom"), ("Ra'd", "Momaqaldiroq"),
    ("Ibrohim", "Ibrohim alayhissalom"), ("Hijr", "Hijr"), ("Nahl", "Asalari"),
    ("Isro", "Tungi sayr"), ("Kahf", "G'or"), ("Maryam", "Maryam"),
    ("Toha", "Toha"), ("Anbiyo", "Payg'ambarlar"), ("Haj", "Haj"),
    ("Mu'minun", "Mo'minlar"), ("Nur", "Nur"), ("Furqon", "Ajratuvchi"),
    ("Shuaro", "Shoirlar"), ("Naml", "Chumolilar"), ("Qasas", "Qissalar"),
    ("Ankabut", "O'rgimchak"), ("Rum", "Rum"), ("Luqmon", "Luqmon"),
    ("Sajda", "Sajda"), ("Ahzob", "Firqalar"), ("Saba'", "Saba'"),
    ("Fotir", "Yaratuvchi"), ("Yosin", "Yosin"), ("Soffot", "Saf tortganlar"),
    ("Sod", "Sod"), ("Zumar", "Guruhlar"), ("G'ofir", "Kechiruvchi"),
    ("Fussilat", "Batafsil bayon qilingan"), ("Shuro", "Maslahat"),
    ("Zuxruf", "Zeb-ziynat"), ("Duxon", "Tutun"), ("Josiya", "Tiz cho'kuvchi"),
    ("Ahqof", "Qum tepaliklari"), ("Muhammad", "Muhammad s.a.v."),
    ("Fath", "G'alaba"), ("Hujurot", "Hujralar"), ("Qof", "Qof"),
    ("Zoriyot", "Sochuvchilar"), ("Tur", "Tur tog'i"), ("Najm", "Yulduz"),
    ("Qamar", "Oy"), ("Rahmon", "Mehribon"), ("Voqi'a", "Voqea"),
    ("Hadid", "Temir"), ("Mujodala", "Mujodala"), ("Hashr", "To'planish"),
    ("Mumtahana", "Imtihon qilinuvchi"), ("Sof", "Saf"), ("Jum'a", "Juma"),
    ("Munofiqun", "Munofiqlar"), ("Tag'obun", "Aldanish"), ("Taloq", "Taloq"),
    ("Tahrim", "Harom qilish"), ("Mulk", "Mulk"), ("Qalam", "Qalam"),
    ("Hoqqa", "Haqiqat"), ("Ma'orij", "Yuksalish yo'llari"), ("Nuh", "Nuh alayhissalom"),
    ("Jin", "Jinlar"), ("Muzzammil", "O'ralib olgan"), ("Muddassir", "Burkanib olgan"),
    ("Qiyomat", "Qiyomat"), ("Inson", "Inson"), ("Mursalot", "Yuborilganlar"),
    ("Naba'", "Xabar"), ("Nozi'ot", "Sug'urib oluvchilar"), ("Abasa", "Qovoq soldi"),
    ("Takvir", "O'rash"), ("Infitor", "Yorilish"), ("Mutoffifin", "Kam o'lchovchilar"),
    ("Inshiqoq", "Yorilish"), ("Buruj", "Burjlar"), ("Toriq", "Tunda keluvchi"),
    ("A'lo", "Oliy"), ("G'oshiya", "O'rab oluvchi"), ("Fajr", "Tong"),
    ("Balad", "Shahar"), ("Shams", "Quyosh"), ("Layl", "Kecha"),
    ("Zuho", "Choshgoh"), ("Sharh", "Kengaytirish"), ("Tin", "Anjir"),
    ("Alaq", "Laxta qon"), ("Qadr", "Qadr"), ("Bayyina", "Ochiq hujjat"),
    ("Zalzala", "Zilzila"), ("Odiyot", "Chopuvchilar"), ("Qori'a", "Qoqiluvchi"),
    ("Takosur", "Ko'paytirish"), ("Asr", "Asr"), ("Humaza", "G'iybatchi"),
    ("Fil", "Fil"), ("Quraysh", "Quraysh"), ("Mo'un", "Ozgina yordam"),
    ("Kavsar", "Kavsar"), ("Kofirun", "Kofirlar"), ("Nasr", "Yordam"),
    ("Masad", "Pishiq arqon"), ("Ixlos", "Ixlos"), ("Falaq", "Tong"),
    ("Nos", "Odamlar"),
]

# Latin look-alike characters found inside Cyrillic words in the source.
LOOKALIKE_FIXES = str.maketrans({"C": "С", "c": "с", "X": "Ҳ", "x": "ҳ", "K": "Қ", "¬": ""})
WHITESPACE = re.compile(r"\s+")


@dataclass(frozen=True)
class SurahMeta:
    number: int
    name_uz: str
    meaning_uz: str
    name_ar: str
    revelation: str
    ayah_count: int
    juz: int
    page: int


def fetch_json(name: str, cache_dir: Path | None) -> dict:
    if cache_dir is not None:
        cached = cache_dir / name
        if cached.exists():
            LOG.info("using cached %s", cached)
            return json.loads(cached.read_text(encoding="utf-8"))
    url = f"{BASE_URL}/{name}"
    LOG.info("downloading %s", url)
    with urllib.request.urlopen(url, timeout=120) as response:
        raw = response.read().decode("utf-8")
    if cache_dir is not None:
        cache_dir.mkdir(parents=True, exist_ok=True)
        (cache_dir / name).write_text(raw, encoding="utf-8")
    return json.loads(raw)


def clean_translation(text: str) -> str:
    return WHITESPACE.sub(" ", text.translate(LOOKALIKE_FIXES)).strip()


def clean_arabic(text: str) -> str:
    return WHITESPACE.sub(" ", text).strip()


def group_by_surah(verses: list[dict]) -> dict[int, list[str]]:
    grouped: dict[int, list[str]] = {}
    for verse in verses:
        chapter = int(verse["chapter"])
        number = int(verse["verse"])
        bucket = grouped.setdefault(chapter, [])
        if number != len(bucket) + 1:
            raise ValueError(f"unexpected verse order at {chapter}:{number}")
        bucket.append(verse["text"])
    return grouped


def build(cache_dir: Path | None) -> None:
    arabic = group_by_surah(fetch_json(f"editions/{ARABIC_EDITION}.min.json", cache_dir)["quran"])
    uzbek = group_by_surah(fetch_json(f"editions/{UZBEK_EDITION}.min.json", cache_dir)["quran"])
    info = fetch_json("info.json", cache_dir)

    if len(arabic) != 114 or len(uzbek) != 114:
        raise ValueError("expected 114 surahs in both editions")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    metas: list[SurahMeta] = []
    for chapter in info["chapters"]:
        number = int(chapter["chapter"])
        ar_verses = arabic[number]
        uz_verses = uzbek[number]
        if len(ar_verses) != len(uz_verses) or len(ar_verses) != len(chapter["verses"]):
            raise ValueError(f"verse count mismatch in surah {number}")
        rows = [[clean_arabic(a), clean_translation(t)] for a, t in zip(ar_verses, uz_verses)]
        (OUT_DIR / f"s{number:03d}.json").write_text(
            json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
        )
        name_uz, meaning_uz = SURAH_UZ[number - 1]
        first = chapter["verses"][0]
        metas.append(
            SurahMeta(
                number=number,
                name_uz=name_uz,
                meaning_uz=meaning_uz,
                name_ar=chapter["arabicname"],
                revelation="makka" if chapter["revelation"].lower().startswith("mec") else "madina",
                ayah_count=len(ar_verses),
                juz=int(first["juz"]),
                page=int(first["page"]),
            )
        )

    loader_lines = [
        "// AUTO-GENERATED by scripts/build_quran_data.py — do not edit.",
        "export type AyahRow = [arabic: string, uzbekCyrillic: string];",
        "",
        "const loaders: Record<number, () => AyahRow[]> = {",
    ]
    loader_lines += [
        f"  {m.number}: () => require('./s{m.number:03d}.json') as AyahRow[]," for m in metas
    ]
    loader_lines += [
        "};",
        "",
        "export function loadSurahRows(surahNumber: number): AyahRow[] {",
        "  const loader = loaders[surahNumber];",
        "  if (!loader) throw new Error(`Surah ${surahNumber} not found`);",
        "  return loader();",
        "}",
        "",
    ]
    (OUT_DIR / "index.ts").write_text("\n".join(loader_lines), encoding="utf-8")

    meta_lines = [
        "// AUTO-GENERATED by scripts/build_quran_data.py — do not edit.",
        "import type { SurahMeta } from './types';",
        "",
        "export const SURAHS: readonly SurahMeta[] = [",
    ]
    for m in metas:
        meta_lines.append(
            "  { number: %d, nameUz: %s, meaningUz: %s, nameAr: %s, revelation: '%s', ayahCount: %d, juz: %d, page: %d },"
            % (
                m.number,
                json.dumps(m.name_uz, ensure_ascii=False),
                json.dumps(m.meaning_uz, ensure_ascii=False),
                json.dumps(m.name_ar, ensure_ascii=False),
                m.revelation,
                m.ayah_count,
                m.juz,
                m.page,
            )
        )
    meta_lines += ["];", ""]
    META_FILE.write_text("\n".join(meta_lines), encoding="utf-8")
    LOG.info("wrote %d surahs, %d ayahs", len(metas), sum(m.ayah_count for m in metas))


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--cache", type=Path, default=None, help="directory to cache downloaded JSON")
    args = parser.parse_args()
    try:
        build(args.cache)
    except (OSError, ValueError, KeyError) as error:
        LOG.error("build failed: %s", error)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
