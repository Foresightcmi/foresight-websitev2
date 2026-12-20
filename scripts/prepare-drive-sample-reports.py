# -*- coding: utf-8 -*-
"""
Build the 3 redacted, APK-format interactive sample inspection reports from
local HomeGauge HTML folders matched to Google Drive sample reports.

Outputs:
  public/sample-report-townhome/
  public/sample-report-estate/
  public/sample-report-traditional/
"""
import json
import os
import re
import shutil
import stat
import subprocess
import sys
from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image, ImageFilter

if sys.stdout and hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WEBSITE_DIR = os.path.dirname(SCRIPT_DIR)
NARRATIVES_PATH = os.path.join(SCRIPT_DIR, "data", "sample-report-narratives.json")

REPORTS = [
    {
        "key": "townhome",
        "source_dir": r"C:\Users\fores\Documents\HomeGauge\Reports\20251115-1949-Townsend-Ct",
        "dest_dir": os.path.join(WEBSITE_DIR, "public", "sample-report-townhome"),
        "title": "Sample Townhome Inspection Report | Foresight Home Inspections, LLC | Christopher Boykin CMI®",
        "banner_label": "Modern 3-Story Brick Townhome (Under 10 Years)",
        "report_id": "SAMPLE-METRO-ATLANTA-TOWNHOME",
        "replacements": [
            (r"1949\s+Townsend\s+Ct\s+NE", "[Confidential Property Address]"),
            (r"1949\s+Townsend\s+Ct", "[Confidential Property Address]"),
            (r"Townsend\s+Ct\s+NE", "[Confidential Property Address]"),
            (r"Townsend\s+Ct", "[Confidential Property Address]"),
            (r"\bTownsend\b", "[Confidential]"),
            (r"Atlanta,?\s+GA\s+30329", "Metro Atlanta, GA"),
            (r"\b30329\b", ""),
            (r"#22\b", ""),
            (r"20251115-1949-Townsend-Ct", "SAMPLE-METRO-ATLANTA-TOWNHOME"),
            (r"Eden\s+Mena\s+Woubshet", "[Client Name Withheld for Privacy]"),
            (r"\bWoubshet\b", "[Confidential Client]"),
            (r"Mahlet\s+Mechegia", "[VIP Partner Realtor]"),
            (r"\bMechegia\b", "[VIP Partner Realtor]"),
            (r"\bEden\b", "[Confidential]"),
            (r"\bMahlet\b", "[Confidential]"),
            (r"\b1949\b", ""),
        ],
        "hd_cover_src": r"C:\Users\fores\Documents\HomeGauge\Reports\20251115-1949-Townsend-Ct\PhotoLocker\dji_fly_20251115_135006_280_1763232927165_photo_optimized-3931026.jpg",
        "hd_cover_size": (1280, 720),
        "blur_boxes": {
            "cover1.jpg": [(495, 380, 522, 428), (833, 408, 860, 456), (1239, 440, 1266, 488)],
            "i108.jpg": [(482, 618, 536, 752)],
            "i3.jpg": [(266, 0, 296, 60)],
        },
        "pii_checks": [
            "1949", "Townsend", "30329", "Woubshet", "Eden", "Mahlet", "Mechegia",
            "#22 ", "Reinspection 12/2/26", "12/2/26 Reinspection", "PRIORITY LEVEL:",
        ],
    },
    {
        "key": "estate",
        "source_dir": r"C:\Users\fores\Documents\HomeGauge\Reports\20230901-5950-Dorset-Bridge-Rd",
        "dest_dir": os.path.join(WEBSITE_DIR, "public", "sample-report-estate"),
        "title": "Sample Farmhouse & Detached Garage Inspection Report | Foresight Home Inspections, LLC | Christopher Boykin CMI®",
        "banner_label": "2-Story Farmhouse + Detached Garage (Over 10 Years)",
        "report_id": "SAMPLE-METRO-ATLANTA-ESTATE",
        "replacements": [
            (r"5950\s+Dorset\s+Bridge\s+Rd", "[Confidential Property Address]"),
            (r"Dorset\s+Bridge\s+Rd", "[Confidential Property Address]"),
            (r"Dorset\s+Bridge", "[Confidential Property Address]"),
            (r"\bDorset\b", "[Confidential]"),
            (r"\b5950\b", ""),
            (r"Douglasville,?\s+GA\s+30135", "Metro Atlanta, GA"),
            (r"\bDouglasville\b", "Metro Atlanta"),
            (r"\b30135\b", ""),
            (r"20230901-5950-Dorset-Bridge-Rd", "SAMPLE-METRO-ATLANTA-ESTATE"),
            (r"Brittany\s+Bozeman", "[Client Name Withheld for Privacy]"),
            (r"\bBozeman\b", "[Confidential Client]"),
            (r"\bBrittany\b", "[Confidential]"),
            (r"Edward\s+Patton", "[VIP Partner Realtor]"),
            (r"\bPatton\b", "[VIP Partner Realtor]"),
            (r"\bEdward\b", "[Confidential]"),
            (r"WWW\.GAFORESIGHTHOMEINSPECTIONS\.COM", "www.fhinspectionsatl.com"),
            (r"plsinspectnow@gmail\.com<br\s*/?>", ""),
            (r"plsinspectnow@gmail\.com", ""),
        ],
        "blur_boxes": {},
        "pii_checks": [
            "5950", "Dorset", "Douglasville", "30135", "Bozeman", "Brittany",
            "Edward", "Patton", "GAFORESIGHTHOMEINSPECTIONS", "plsinspectnow",
        ],
    },
    {
        "key": "traditional",
        "source_dir": r"C:\Users\fores\Documents\HomeGauge\Reports\Sample Report",
        "dest_dir": os.path.join(WEBSITE_DIR, "public", "sample-report-traditional"),
        "title": "Sample Traditional 2-Story Inspection Report | Foresight Home Inspections, LLC | Christopher Boykin CMI®",
        "banner_label": "Traditional 2-Story Brick & Siding Home (Over 10 Years)",
        "report_id": "SAMPLE-METRO-ATLANTA-TRADITIONAL",
        "replacements": [
            (r"Spring\s+Lake\s+Way", "[Confidential Property Address]"),
            (r"Spring\s+Lake", "[Confidential Property Address]"),
            (r"Fayetteville,?\s+GA\s+30034", "Metro Atlanta, GA"),
            (r"\bFayetteville\b", "Metro Atlanta"),
            (r"\b30034\b", ""),
            (r"<STRONG>Report</STRONG>", "<STRONG>[Confidential Client]</STRONG>"),
            (r"<strong>Report</strong>", "<strong>[Confidential Client]</strong>"),
            (r"Sample Report<br", "[Client Name Withheld for Privacy]<br"),
            (r"Customer\(s\)</td>\s*<td[^>]*>\s*Sample Report", "Customer(s)</td><td>[Client Name Withheld for Privacy]"),
            (r">Sample Report<", ">[Client Name Withheld for Privacy]<"),
            (r"Sample\s+Report", "[Client Name Withheld for Privacy]"),
        ],
        "blur_boxes": {
            "cover1.jpg": [(182, 293, 201, 338)],
            "i173.jpg": [(182, 293, 201, 338)],
        },
        "pii_checks": [
            "Spring Lake", "Fayetteville", "30034", "11214",
        ],
    },
]


def format_entry_html(entry: dict) -> str:
    if entry["type"] == "defect":
        return (
            f"OBSERVATION: {entry['observation']}\n"
            f"<p>&#160;</p>\n"
            f"<p>WHAT THIS COULD MEAN: {entry['meaning']}</p>\n"
            f"<p>&#160;</p>\n"
            f"<p>RECOMMENDATION: {entry['recommendation']}</p>"
        )
    return entry["raw_html"]


def extract_clean_text(div: Tag) -> tuple[str, str]:
    """Return (prefix like '(1)', body_text) stripping pictures/videos."""
    clone = BeautifulSoup(str(div), "lxml")
    root = clone.find("div")
    for el in root.select("div.pic-left-aligned, div.pic-wrap, div.comments-picture-bg, div.video-box, script, style"):
        el.decompose()
    for br in root.find_all("br"):
        br.replace_with("\n")
    for p in root.find_all("p"):
        p.insert_before("\n")
        p.insert_after("\n")
    txt = root.get_text(" ")
    txt = re.sub(r"[ \t\r\f\v]+", " ", txt)
    txt = re.sub(r"\n\s*\n+", "\n\n", txt).strip()
    m = re.match(r"^(\(\d+\))\s*(.*)$", txt, re.S)
    if m:
        return m.group(1), m.group(2).strip()
    return "", txt


def norm_key(s: str) -> str:
    return re.sub(r"\s+", " ", s.lower()).strip()[:160]


def replace_comment_narrative(div: Tag, entry: dict, prefix: str):
    """Preserve all media blocks (pic-left-aligned, video-box) and replace only narrative text."""
    # Separate preserved media children vs everything else
    preserved = []
    for child in list(div.children):
        if isinstance(child, Tag) and (
            "pic-left-aligned" in (child.get("class") or [])
            or "pic-wrap" in (child.get("class") or [])
            or "video-box" in (child.get("class") or [])
            or "video-box-centered" in (child.get("class") or [])
        ):
            preserved.append(child.extract())
        else:
            child.extract()

    if prefix:
        div.append(NavigableString(prefix + " "))
    for node in preserved:
        div.append(node)
    frag = BeautifulSoup(format_entry_html(entry), "lxml")
    body_tag = frag.find("body")
    if body_tag:
        for child in list(body_tag.children):
            div.append(child.extract())


def build_banner(label: str) -> str:
    return f"""
<div id="foresight-sample-top-banner" style="background: linear-gradient(90deg, #0F172A 0%, #1E293B 100%); color: #ffffff; padding: 12px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; border-bottom: 3px solid #D4AF37; box-shadow: 0 4px 15px rgba(0,0,0,0.3); position: sticky; top: 0; z-index: 999999; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
  <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
    <span style="background: #D4AF37; color: #0F172A; font-weight: 800; font-size: 11px; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Official Sample Report</span>
    <span><strong>{label}</strong> &bull; All Client &amp; Property Details Redacted</span>
  </div>
  <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
    <a href="https://www.fhinspectionsatl.com/quote" target="_blank" rel="noopener noreferrer" style="background: #D4AF37; color: #0F172A; font-weight: 700; text-decoration: none; padding: 6px 14px; border-radius: 6px; font-size: 13px;">Get Instant Quote</a>
    <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" style="background: #d32f2f; color: #ffffff; font-weight: 700; text-decoration: none; padding: 6px 14px; border-radius: 6px; font-size: 13px;">Schedule Inspection</a>
    <a href="https://www.fhinspectionsatl.com/samples" style="background: rgba(255,255,255,0.15); color: #ffffff; text-decoration: none; padding: 6px 12px; border-radius: 6px; font-size: 13px;">&larr; Back to Samples</a>
  </div>
</div>
"""


def blur_box_on_image(img_path: str, boxes: list[tuple[int, int, int, int]]):
    im = Image.open(img_path).convert("RGB")
    w, h = im.size
    for (x1, y1, x2, y2) in boxes:
        x1, y1 = max(0, x1), max(0, y1)
        x2, y2 = min(w, x2), min(h, y2)
        if x2 <= x1 or y2 <= y1:
            continue
        crop = im.crop((x1, y1, x2, y2))
        # Strong pixelation + Gaussian blur with soft feathered alpha mask
        px = max(3, min(crop.width, crop.height) // 3)
        small = crop.resize((max(2, crop.width // px), max(2, crop.height // px)), Image.BILINEAR)
        pix = small.resize(crop.size, Image.NEAREST)
        blurred = pix.filter(ImageFilter.GaussianBlur(radius=6))
        # Feather mask edges slightly for cleaner visual blend
        mask = Image.new("L", crop.size, 255)
        edge = max(2, min(crop.width, crop.height) // 10)
        mask_blurred = mask.filter(ImageFilter.GaussianBlur(radius=edge))
        im.paste(blurred, (x1, y1), mask_blurred)
    im.save(img_path, quality=90)


def collect_referenced_files(raw_html: str) -> set[str]:
    refs = set()
    for m in re.finditer(r'(?:src|href)=["\']([^"\'#?]+)["\']', raw_html, re.I):
        ref = m.group(1)
        if not ref.startswith(("http://", "https://", "mailto:", "javascript:", "data:")):
            refs.add(ref.replace("\\", "/"))
    for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", raw_html, re.I):
        ref = m.group(1)
        if not ref.startswith(("http://", "https://", "data:")):
            refs.add(ref.replace("\\", "/"))
    # Always include CSS/JS/poster dependencies
    for common in ("report.css", "video-js.min.css", "jquery.min.js", "jquery-load.js", "video.min.js", "cover1.jpg", "Homegauge Logo.jpg"):
        refs.add(common)
    return refs


def compress_video(src_mp4: str, dest_mp4: str):
    cmd = [
        "ffmpeg", "-i", src_mp4,
        "-c:v", "libx264", "-crf", "28", "-preset", "medium",
        "-vf", "scale='min(960,iw)':-2",
        "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "96k",
        "-loglevel", "error", "-y", dest_mp4,
    ]
    subprocess.run(cmd, check=True)


def process_report(cfg: dict, narratives: dict):
    key = cfg["key"]
    src_dir = cfg["source_dir"]
    dest_dir = cfg["dest_dir"]
    print(f"\n{'='*70}\n[BUILD] {key.upper()} -> {dest_dir}")

    if os.path.exists(dest_dir):
        def _rm_readonly(func, path, exc):
            try:
                os.chmod(path, stat.S_IWRITE)
                func(path)
            except Exception:
                pass
        shutil.rmtree(dest_dir, onexc=_rm_readonly)
    os.makedirs(dest_dir, exist_ok=True)

    src_html = os.path.join(src_dir, "FullReportForUpload.html")
    with open(src_html, "r", encoding="utf-8", errors="ignore") as f:
        raw_html = f.read()

    # Replace narratives in DOM first so media links remain intact
    soup = BeautifulSoup(raw_html, "lxml")

    body_divs = [
        d for d in soup.select("div.comments")
        if "comments-picture-bg" not in (d.get("class") or [])
        and d.find_parent(id="hgsummary") is None
    ]
    entry_map = narratives[key]
    if len(body_divs) != len(entry_map):
        raise RuntimeError(f"{key}: body_divs={len(body_divs)} != narratives={len(entry_map)}")

    norm_to_entry = {}
    body_replaced = 0
    for idx, div in enumerate(body_divs):
        prefix, orig_text = extract_clean_text(div)
        entry = entry_map[str(idx)]
        norm_to_entry[norm_key(orig_text)] = entry
        replace_comment_narrative(div, entry, prefix)
        body_replaced += 1

    sum_divs = soup.select("div.summary-comments")
    sum_replaced = 0
    for div in sum_divs:
        prefix, orig_text = extract_clean_text(div)
        nk = norm_key(orig_text)
        if nk not in norm_to_entry:
            raise RuntimeError(f"{key}: summary comment not matched in body: {orig_text[:100]}")
        replace_comment_narrative(div, norm_to_entry[nk], prefix)
        sum_replaced += 1

    print(f"  [OK] Replaced {body_replaced} body + {sum_replaced} summary comment blocks.")

    # Update <title>
    if soup.title:
        soup.title.string = cfg["title"]

    # Serialize HTML
    html_out = str(soup)

    # Apply PII and branding redactions
    for pattern, repl in cfg["replacements"]:
        html_out = re.sub(pattern, repl, html_out, flags=re.I)

    # Strip any reinspection captions left inside picture caption labels (e.g. "Reinspection 12/2/26 Not fixed")
    html_out = re.sub(r"Reinspection\s+\d{1,2}/\d{1,2}/\d{2,4}\s+(?:Not\s+fixed|fixed)", "", html_out, flags=re.I)
    html_out = re.sub(r"\d{1,2}/\d{1,2}/\d{2,4}\s+Reinspection\s+(?:Not\s+fixed|fixed)", "", html_out, flags=re.I)
    html_out = re.sub(r"Reinspection\s+\d{1,2}/\d{1,2}/\d{2,4}", "", html_out, flags=re.I)
    html_out = re.sub(r"\d{1,2}/\d{1,2}/\d{2,4}\s+Reinspection", "", html_out, flags=re.I)

    # Clean any stray empty ", " or double spaces around redacted lines
    html_out = re.sub(r"\[Confidential Property Address\]\s*<br\s*/?>\s*<br\s*/?>", "[Confidential Property Address]<br/>", html_out, flags=re.I)

    # Inject sticky top banner right after <body>
    banner_html = build_banner(cfg["banner_label"])
    html_out = re.sub(r"<body[^>]*>", lambda m: m.group(0) + "\n" + banner_html, html_out, count=1, flags=re.I)

    # Guard all optional colorbox plugin calls so zero TypeError occurs when colorbox is not bundled
    html_out = re.sub(
        r'(\$\("\.regular-image"\)\.colorbox\([\s\S]*?\$\("#colorbox"\)\.click\(function\(\)\s*\{\s*\$\.colorbox\.close\(\);\s*\}\);)',
        lambda m: "if ($.fn && $.fn.colorbox) {\n\t\t" + m.group(1) + "\n\t\t}",
        html_out,
    )

    dest_html = os.path.join(dest_dir, "index.html")
    with open(dest_html, "w", encoding="utf-8") as f:
        f.write(html_out)

    # Copy images/ folder (HomeGauge icons/scripts)
    src_images = os.path.join(src_dir, "images")
    dest_images = os.path.join(dest_dir, "images")
    if os.path.isdir(src_images):
        shutil.copytree(src_images, dest_images, dirs_exist_ok=True)

    # Copy referenced assets only (plus all *.png UI icons used by CSS)
    refs = collect_referenced_files(html_out)
    # Also scan report.css for url(...) references!
    css_path = os.path.join(src_dir, "report.css")
    if os.path.exists(css_path):
        css_txt = open(css_path, "r", encoding="utf-8", errors="ignore").read()
        for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", css_txt, re.I):
            r = m.group(1)
            if not r.startswith(("http://", "https://", "data:")):
                refs.add(r.replace("\\", "/"))

    copied = 0
    compressed_vids = 0
    total_bytes = 0
    for ref in sorted(refs):
        src_fp = os.path.join(src_dir, ref.replace("/", os.sep))
        dest_fp = os.path.join(dest_dir, ref.replace("/", os.sep))
        if not os.path.isfile(src_fp):
            continue
        if ref.startswith("images/") and os.path.exists(dest_fp):
            continue
        os.makedirs(os.path.dirname(dest_fp), exist_ok=True)
        sz = os.path.getsize(src_fp)
        if src_fp.lower().endswith(".mp4") and sz > 6 * 1024 * 1024:
            print(f"  [FFMPEG] Compressing {ref} ({sz/1e6:.1f} MB)...")
            compress_video(src_fp, dest_fp)
            new_sz = os.path.getsize(dest_fp)
            print(f"           -> {new_sz/1e6:.1f} MB")
            total_bytes += new_sz
            compressed_vids += 1
        else:
            shutil.copy2(src_fp, dest_fp)
            total_bytes += sz
        copied += 1

    # Override with HD cover photo if configured
    if cfg.get("hd_cover_src") and os.path.isfile(cfg["hd_cover_src"]):
        hd_im = Image.open(cfg["hd_cover_src"]).convert("RGB")
        if cfg.get("hd_cover_size"):
            hd_im = hd_im.resize(cfg["hd_cover_size"], Image.LANCZOS)
        hd_im.save(os.path.join(dest_dir, "cover1.jpg"), quality=88, optimize=True)
        print(f"  [HD] Upgraded cover1.jpg from PhotoLocker ({hd_im.size[0]}x{hd_im.size[1]})")

    # Strip nonexistent watermark.jpg CSS rules so browsers never trigger a 404
    dest_css = os.path.join(dest_dir, "report.css")
    if os.path.isfile(dest_css):
        css_clean = open(dest_css, "r", encoding="utf-8", errors="ignore").read()
        css_clean = re.sub(
            r'@media screen\s*\{\s*\.screen-page\s*\{\s*background:\s*url\("watermark\.jpg"\)\s*#fff center center no-repeat !important;\s*\}',
            '@media screen { .screen-page { background: #fff !important; }',
            css_clean,
            flags=re.I,
        )
        css_clean = re.sub(
            r'@page\s*\{\s*background:\s*url\("watermark\.jpg"\)[^}]*\}',
            '@page { background: #fff !important; }',
            css_clean,
            flags=re.I,
        )
        css_clean = re.sub(r'hgImageInclude\("watermark\.jpg"\)', '', css_clean, flags=re.I)
        with open(dest_css, "w", encoding="utf-8") as f:
            f.write(css_clean)

    # Blur address plaques on destination copies only
    for img_name, boxes in cfg["blur_boxes"].items():
        target_img = os.path.join(dest_dir, img_name)
        if os.path.exists(target_img):
            blur_box_on_image(target_img, boxes)
            print(f"  [BLUR] Masked {len(boxes)} address box(es) in {img_name}")

    # Check total folder size
    folder_bytes = sum(
        os.path.getsize(os.path.join(r, fn))
        for r, _, fs in os.walk(dest_dir)
        for fn in fs
    )
    print(f"  [OK] Copied {copied} assets ({compressed_vids} video(s) compressed). Final dir size: {folder_bytes/1e6:.2f} MB")

    # Quick PII check on generated HTML
    for term in cfg["pii_checks"]:
        cnt = len(re.findall(re.escape(term), html_out, re.I))
        if cnt > 0:
            print(f"  [WARN] PII/artifact check '{term}': {cnt} match(es) remaining!")


def main():
    with open(NARRATIVES_PATH, "r", encoding="utf-8") as f:
        narratives = json.load(f)
    for cfg in REPORTS:
        process_report(cfg, narratives)
    print("\n[DONE] Built all 3 sample report directories.")


if __name__ == "__main__":
    main()
