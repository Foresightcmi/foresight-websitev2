#!/usr/bin/env python3
"""
One-shot Windows Task Scheduler runner to submit the 2 remaining unindexed
fhinspectionsatl.com URLs to Google Search Console via the signed-in Chrome
"Foresight Home" profile (Default) using cua-driver CLI.

Stops immediately on QUOTA_EXCEEDED, login prompt, or CAPTCHA (never bypasses).
Checks the GSC URL Inspection API first so already-indexed URLs are skipped.
Sends a result summary to ntfy.sh/fores-antigravity-alerts-77.
"""
import argparse
import base64
import datetime as dt
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

BASE_DIR = Path(r"C:\Users\fores\.gemini\antigravity\scratch\foresight-website")
LOG_PATH = BASE_DIR / "logs" / "gsc_retry.log"
RECEIPT_PATH = BASE_DIR / "data" / "gsc_retry_receipt.json"
LOCK_PATH = BASE_DIR / "data" / "gsc_retry.lock"

KEY_PATH = Path(r"C:\Users\fores\.gemini\antigravity\scratch\foresight-website\secrets\ga4-key.json")
SITE_URL = "https://www.fhinspectionsatl.com/"
GSC_INSPECT_HOME = (
    "https://search.google.com/search-console/inspect?resource_id="
    + urllib.parse.quote(SITE_URL, safe="")
)
CHROME_EXE = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
CUA_EXE = Path(r"C:\Users\fores\AppData\Local\Programs\Cua\cua-driver\bin\cua-driver.exe")
NTFY_TOPIC = "fores-antigravity-alerts-77"
SESSION = "gsc-retry-dec29"

TARGET_URLS = [
    "https://www.fhinspectionsatl.com/research/dekalb-county-home-inspection-findings",
    "https://www.fhinspectionsatl.com/services/sewer-scope-inspection/peachtree-city",
]


def log(msg: str) -> None:
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    ts = dt.datetime.now().astimezone().isoformat(timespec="seconds")
    line = f"[{ts}] {msg}"
    print(line, flush=True)
    with LOG_PATH.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


def acquire_lock() -> bool:
    LOCK_PATH.parent.mkdir(parents=True, exist_ok=True)
    if LOCK_PATH.exists():
        try:
            old_pid = int(LOCK_PATH.read_text(encoding="utf-8").strip())
            chk = subprocess.run(
                ["tasklist", "/FI", f"PID eq {old_pid}", "/NH"],
                capture_output=True,
                text=True,
                timeout=10,
            )
            if str(old_pid) in (chk.stdout or ""):
                log(f"Lock held by active PID {old_pid}; exiting.")
                return False
        except Exception:
            pass
    LOCK_PATH.write_text(str(os.getpid()), encoding="utf-8")
    return True


def release_lock() -> None:
    try:
        if LOCK_PATH.exists() and LOCK_PATH.read_text(encoding="utf-8").strip() == str(os.getpid()):
            LOCK_PATH.unlink()
    except Exception:
        pass


def send_ntfy(title: str, body: str, priority: str = "default") -> None:
    req = urllib.request.Request(
        f"https://ntfy.sh/{NTFY_TOPIC}",
        data=body.encode("utf-8"),
        headers={
            "Title": title,
            "Priority": priority,
            "Tags": "mag,globe_with_meridians",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            log(f"ntfy sent HTTP {resp.status}")
    except Exception as exc:
        log(f"ntfy failed: {exc}")


def b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def get_gsc_access_token() -> str:
    key = json.loads(KEY_PATH.read_text(encoding="utf-8"))
    now = int(time.time())
    header = b64u(json.dumps({"alg": "RS256", "typ": "JWT"}).encode("utf-8"))
    claims = b64u(
        json.dumps(
            {
                "iss": key["client_email"],
                "scope": "https://www.googleapis.com/auth/webmasters.readonly",
                "aud": "https://oauth2.googleapis.com/token",
                "iat": now,
                "exp": now + 3600,
            }
        ).encode("utf-8")
    )
    signing_input = f"{header}.{claims}".encode("ascii")
    private_key = serialization.load_pem_private_key(
        key["private_key"].encode("utf-8"), password=None
    )
    sig = private_key.sign(signing_input, padding.PKCS1v15(), hashes.SHA256())
    jwt_tok = f"{header}.{claims}.{b64u(sig)}"
    body = urllib.parse.urlencode(
        {
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": jwt_tok,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://oauth2.googleapis.com/token",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))["access_token"]


def api_inspect_url(token: str, url: str) -> dict:
    payload = json.dumps({"inspectionUrl": url, "siteUrl": SITE_URL}).encode("utf-8")
    req = urllib.request.Request(
        "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
        data=payload,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    idx = (data.get("inspectionResult") or {}).get("indexStatusResult") or {}
    return {
        "verdict": idx.get("verdict"),
        "coverageState": idx.get("coverageState"),
        "lastCrawlTime": idx.get("lastCrawlTime"),
    }


def cua_call(tool: str, args: dict, timeout: int = 30) -> dict:
    payload = dict(args)
    if tool not in ("list_windows", "list_apps"):
        payload.setdefault("session", SESSION)
    res = subprocess.run(
        [str(CUA_EXE), "call", tool],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        encoding="utf-8",
        timeout=timeout,
    )
    txt = (res.stdout or "").strip()
    if res.returncode != 0 and not txt:
        raise RuntimeError(f"cua {tool} rc={res.returncode}: {res.stderr[:300]}")
    try:
        return json.loads(txt)
    except Exception:
        return {"raw": txt, "stderr": res.stderr[:300], "rc": res.returncode}


def list_chrome_gsc_windows() -> list[dict]:
    data = cua_call("list_windows", {})
    wins = data.get("_legacy_windows") or []
    candidates = []
    for w in wins:
        title = str(w.get("title") or "")
        if "Chrome" in title and ("URL Inspection" in title or "Search Console" in title):
            candidates.append((0, w))
        elif "Google Chrome" in title:
            candidates.append((1, w))
    candidates.sort(key=lambda item: item[0])
    return [w for _, w in candidates]


def is_foresight_home_window(pid: int, win_id: int) -> tuple[bool, bool]:
    """Return (is_foresight_profile, has_gsc_open)."""
    st = cua_call(
        "get_window_state",
        {"pid": pid, "window_id": win_id, "include_screenshot": False, "query": "Foresight Home|Address and search bar"},
    )
    md = st.get("tree_markdown", "")
    is_profile = "Foresight Home" in md
    has_gsc = "search.google.com/search-console" in md
    return is_profile, has_gsc


def find_or_open_gsc_window(dry_run: bool = False) -> tuple[int, int] | None:
    for w in list_chrome_gsc_windows():
        pid, win_id = int(w["pid"]), int(w["window_id"])
        try:
            is_prof, has_gsc = is_foresight_home_window(pid, win_id)
            if is_prof and has_gsc:
                log(f"Found existing Foresight Home GSC window pid={pid} win={win_id} title={w.get('title')!r}")
                return pid, win_id
        except Exception as exc:
            log(f"Window probe failed for pid={pid} win={win_id}: {exc}")

    if dry_run:
        log("Dry-run: no existing Foresight Home GSC window found (would launch Chrome Default profile).")
        return None

    log(f"Launching Chrome Default (Foresight Home) to {GSC_INSPECT_HOME}")
    before_ids = {int(w["window_id"]) for w in list_chrome_gsc_windows()}
    subprocess.Popen(
        [str(CHROME_EXE), "--profile-directory=Default", GSC_INSPECT_HOME],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(15):
        time.sleep(1.5)
        for w in list_chrome_gsc_windows():
            pid, win_id = int(w["pid"]), int(w["window_id"])
            if win_id in before_ids:
                continue
            try:
                is_prof, has_gsc = is_foresight_home_window(pid, win_id)
                if is_prof or has_gsc or "Search Console" in str(w.get("title") or "") or "URL Inspection" in str(w.get("title") or ""):
                    time.sleep(2.0)
                    log(f"Opened Foresight Home GSC window pid={pid} win={win_id}")
                    return pid, win_id
            except Exception:
                pass
    return None


def find_row(tree_md: str, pattern: str):
    for line in tree_md.splitlines():
        if re.search(pattern, line, re.I):
            m = re.search(r"\[(\d+)\]", line)
            if m:
                return int(m.group(1)), line.strip()
    return None, None


def get_tree(pid: int, win_id: int, query: str = "") -> dict:
    args = {"pid": pid, "window_id": win_id, "include_screenshot": False}
    if query:
        args["query"] = query
    return cua_call("get_window_state", args)


def inspect_and_request(pid: int, win_id: int, url: str) -> str:
    cua_call("bring_to_front", {"pid": pid, "window_id": win_id})

    # Dismiss any lingering modal first.
    st0 = get_tree(pid, win_id, "Dismiss|Got it")
    drow, _ = find_row(st0.get("tree_markdown", ""), r'Button "Dismiss"|Button "Got it"')
    if drow is not None:
        cua_call(
            "click",
            {
                "pid": pid,
                "window_id": win_id,
                "element_token": f"{st0.get('snapshot_id')}:{drow}",
                "delivery_mode": "foreground",
            },
        )
        time.sleep(0.4)

    # Check for auth wall or CAPTCHA right away.
    st_chk = get_tree(pid, win_id, "Inspect any URL|ComboBox|Search|Sign in|verify you are human|I'm not a robot")
    md = st_chk.get("tree_markdown", "")
    sid = st_chk.get("snapshot_id")
    if re.search(r"verify you are human|I'm not a robot", md, re.I):
        return "BLOCKED_CAPTCHA"
    if re.search(r'Button "Sign in"|Link "Sign in"|Choose an account', md, re.I) and "Inspect any URL" not in md:
        return "BLOCKED_AUTH"

    row, _ = find_row(md, r"Inspect any URL")
    if row is None:
        srow, _ = find_row(md, r'Button "Search"')
        if srow is not None:
            cua_call("click", {"pid": pid, "window_id": win_id, "element_token": f"{sid}:{srow}"})
            time.sleep(1.0)
            st_chk = get_tree(pid, win_id, "Inspect any URL|ComboBox")
            sid = st_chk.get("snapshot_id")
            md = st_chk.get("tree_markdown", "")
            row, _ = find_row(md, r"Inspect any URL")
    if row is None:
        time.sleep(1.5)
        st_chk = get_tree(pid, win_id, "Inspect|Search")
        sid = st_chk.get("snapshot_id")
        md = st_chk.get("tree_markdown", "")
        row, _ = find_row(md, r"Inspect any URL")
    if row is None:
        return f"ERROR_NO_INSPECT_BOX (snippet={md[:220]})"

    tok = f"{sid}:{row}"
    cua_call("set_value", {"pid": pid, "window_id": win_id, "element_token": tok, "value": url})
    time.sleep(0.3)
    cua_call("click", {"pid": pid, "window_id": win_id, "element_token": tok, "delivery_mode": "foreground"})
    time.sleep(0.2)
    cua_call("press_key", {"pid": pid, "window_id": win_id, "key": "enter", "delivery_mode": "foreground"})

    req_row = None
    req_sid = None
    state_note = ""
    md2 = ""
    for _ in range(12):
        time.sleep(2.0)
        st2 = get_tree(
            pid,
            win_id,
            "Request indexing|Quota|Indexing requested|URL is|Excluded|verify you are human|I'm not a robot|Sign in|Retrieving|Testing",
        )
        md2 = st2.get("tree_markdown", "")
        if re.search(r"verify you are human|I'm not a robot", md2, re.I):
            return "BLOCKED_CAPTCHA"
        if re.search(r'Button "Sign in"|Choose an account', md2, re.I):
            return "BLOCKED_AUTH"
        if re.search(r"Retrieving data|Testing if live", md2, re.I):
            continue
        if re.search(r"Quota exceeded", md2, re.I):
            return "QUOTA_EXCEEDED"
        r, _ = find_row(md2, r'Button "Request indexing"|Hyperlink "Request indexing"|Request indexing')
        if r is not None:
            req_row, req_sid = r, st2.get("snapshot_id")
            if "URL is on Google" in md2:
                state_note = "was_on_google"
            elif "Excluded" in md2:
                state_note = "was_excluded"
            elif "URL is not on Google" in md2:
                state_note = "was_not_on_google"
            break
    if req_row is None:
        return f"TIMEOUT_NO_REQUEST_BTN (snippet={md2[:220]})"

    cua_call(
        "click",
        {
            "pid": pid,
            "window_id": win_id,
            "element_token": f"{req_sid}:{req_row}",
            "delivery_mode": "foreground",
        },
    )

    md3 = ""
    for _ in range(30):
        time.sleep(2.5)
        st3 = get_tree(
            pid,
            win_id,
            "Indexing requested|Quota exceeded|Got it|Dismiss|OK|verify you are human|I'm not a robot|Something went wrong|Rejected",
        )
        md3 = st3.get("tree_markdown", "")
        sid3 = st3.get("snapshot_id")
        if re.search(r"Indexing requested", md3, re.I):
            grow, _ = find_row(md3, r'Button "Dismiss"|Button "Got it"|Button "OK"')
            if grow is not None:
                cua_call(
                    "click",
                    {
                        "pid": pid,
                        "window_id": win_id,
                        "element_token": f"{sid3}:{grow}",
                        "delivery_mode": "foreground",
                    },
                )
                time.sleep(0.5)
            return f"INDEXING_REQUESTED ({state_note})"
        if re.search(r"Quota exceeded", md3, re.I):
            grow, _ = find_row(md3, r'Button "Dismiss"|Button "Got it"|Button "OK"')
            if grow is not None:
                cua_call(
                    "click",
                    {
                        "pid": pid,
                        "window_id": win_id,
                        "element_token": f"{sid3}:{grow}",
                        "delivery_mode": "foreground",
                    },
                )
            return "QUOTA_EXCEEDED"
        if re.search(r"verify you are human|I'm not a robot", md3, re.I):
            return "BLOCKED_CAPTCHA_AFTER_CLICK"
        if re.search(r"Something went wrong|Rejected", md3, re.I):
            grow, _ = find_row(md3, r'Button "Dismiss"|Button "Got it"|Button "OK"')
            if grow is not None:
                cua_call(
                    "click",
                    {
                        "pid": pid,
                        "window_id": win_id,
                        "element_token": f"{sid3}:{grow}",
                        "delivery_mode": "foreground",
                    },
                )
            return f"ERROR_SOMETHING_WENT_WRONG ({state_note})"

    return f"TIMEOUT_AFTER_CLICK ({state_note}, snippet={md3[:220]})"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    now_local = dt.datetime.now().astimezone()
    if not args.dry_run and not args.force and not (9 <= now_local.hour < 18):
        log(f"Outside 09:00-18:00 local window ({now_local.strftime('%H:%M')}); exiting.")
        return 0

    if not acquire_lock():
        return 0

    results = []
    pending_urls = []
    try:
        log(f"Starting GSC retry run (dry_run={args.dry_run})")
        if KEY_PATH.exists():
            try:
                tok = get_gsc_access_token()
                for url in TARGET_URLS:
                    status = api_inspect_url(tok, url)
                    log(f"API inspect {url} -> {status}")
                    if status.get("coverageState") == "Submitted and indexed":
                        results.append({"url": url, "result": "ALREADY_INDEXED", "api": status})
                    else:
                        pending_urls.append((url, status))
            except Exception as exc:
                log(f"GSC API pre-check failed (will still inspect in UI): {exc}")
                pending_urls = [(u, None) for u in TARGET_URLS]
        else:
            log(f"Key not found at {KEY_PATH}; skipping API pre-check.")
            pending_urls = [(u, None) for u in TARGET_URLS]

        if not pending_urls:
            log("All target URLs are already indexed.")
            if not args.dry_run:
                RECEIPT_PATH.write_text(
                    json.dumps({"ran_at": now_local.isoformat(), "results": results}, indent=2),
                    encoding="utf-8",
                )
                send_ntfy(
                    "GSC Retry Complete: Already Indexed",
                    "\n".join(f"- {r['url']}: {r['result']}" for r in results),
                )
            return 0

        try:
            win = find_or_open_gsc_window(dry_run=args.dry_run)
        except Exception as exc:
            log(f"cua-driver window lookup failed: {exc}")
            if not args.dry_run:
                results.extend({"url": u, "result": f"ERROR_CUA: {exc}"} for u, _ in pending_urls)
                RECEIPT_PATH.write_text(
                    json.dumps({"ran_at": now_local.isoformat(), "results": results}, indent=2),
                    encoding="utf-8",
                )
                send_ntfy(
                    "GSC Retry Needs Attention",
                    f"cua-driver could not reach Chrome: {exc}\nPending:\n"
                    + "\n".join(f"- {u}" for u, _ in pending_urls),
                    priority="high",
                )
            return 1

        if args.dry_run:
            log(f"Dry-run OK: pending={len(pending_urls)} window={win}")
            print(
                json.dumps(
                    {
                        "dry_run": True,
                        "already_indexed": results,
                        "pending": [{"url": u, "api": s} for u, s in pending_urls],
                        "window": win,
                    },
                    indent=2,
                )
            )
            return 0

        if win is None:
            results.extend({"url": u, "result": "ERROR_NO_CHROME_WINDOW"} for u, _ in pending_urls)
            RECEIPT_PATH.write_text(
                json.dumps({"ran_at": now_local.isoformat(), "results": results}, indent=2),
                encoding="utf-8",
            )
            send_ntfy(
                "GSC Retry Needs Attention",
                "Could not open or detect the Chrome Foresight Home window.\nPending:\n"
                + "\n".join(f"- {u}" for u, _ in pending_urls),
                priority="high",
            )
            return 1

        pid, win_id = win
        for url, api_status in pending_urls:
            res = inspect_and_request(pid, win_id, url)
            log(f"UI request {url} -> {res}")
            results.append({"url": url, "result": res, "api": api_status})
            if res in ("QUOTA_EXCEEDED", "BLOCKED_CAPTCHA", "BLOCKED_CAPTCHA_AFTER_CLICK", "BLOCKED_AUTH"):
                log(f"Stopping early on {res}")
                break

        RECEIPT_PATH.write_text(
            json.dumps({"ran_at": now_local.isoformat(), "results": results}, indent=2),
            encoding="utf-8",
        )
        ok_count = sum(1 for r in results if r["result"].startswith(("INDEXING_REQUESTED", "ALREADY_INDEXED")))
        title = (
            f"GSC Retry Done ({ok_count}/{len(TARGET_URLS)} OK)"
            if ok_count == len(TARGET_URLS)
            else f"GSC Retry Partial ({ok_count}/{len(TARGET_URLS)} OK)"
        )
        priority = "default" if ok_count == len(TARGET_URLS) else "high"
        body = "\n".join(f"- {r['url']}: {r['result']}" for r in results)
        send_ntfy(title, body, priority=priority)
        return 0 if ok_count == len(TARGET_URLS) else 2
    finally:
        release_lock()


if __name__ == "__main__":
    raise SystemExit(main())
