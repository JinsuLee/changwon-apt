#!/usr/bin/env python3
"""Refresh public apartment sales and jeonse for Seongsan-gu and Uichang-gu."""
import calendar
import datetime as dt
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

API_ROOT = "https://apis.data.go.kr/1613000"
SERVICE_KEY = urllib.parse.unquote(os.environ.get("DATA_GO_KR_KEY", "").strip())
DISTRICTS = {"48123": "창원시 성산구", "48121": "창원시 의창구"}
SERVICES = {"sales": "RTMSDataSvcAptTrade", "jeonse": "RTMSDataSvcAptRent"}
OUTPUT = Path(__file__).resolve().parent / "data" / "changwon_live.json"
KST = dt.timezone(dt.timedelta(hours=9))
SALES_HISTORY_MONTHS = 60


class ApiError(ValueError):
    pass


def shift_months(date, offset):
    year, month = divmod(date.year * 12 + date.month - 1 + offset, 12)
    month += 1
    return dt.date(year, month, min(date.day, calendar.monthrange(year, month)[1]))


def fetch_page(feed, district, month, page):
    service = SERVICES[feed]
    params = urllib.parse.urlencode({
        "serviceKey": SERVICE_KEY, "LAWD_CD": district, "DEAL_YMD": month,
        "numOfRows": 1000, "pageNo": page,
    })
    req = urllib.request.Request(
        f"{API_ROOT}/{service}/get{service}?{params}",
        headers={"User-Agent": "ChangwonAptBot/2.0"},
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                root = ET.fromstring(response.read())
            break
        except urllib.error.HTTPError as error:
            if not (error.code == 429 or 500 <= error.code < 600) or attempt == 3:
                raise ApiError(f"HTTP {error.code}") from None
        except (urllib.error.URLError, TimeoutError, ET.ParseError, OSError) as error:
            if attempt == 3:
                raise ApiError(type(error).__name__) from None
        time.sleep(2 ** attempt)

    code = (root.findtext("./header/resultCode") or root.findtext(".//returnReasonCode") or "").strip()
    if code not in {"0", "00", "000"}:
        label = code if code.isdecimal() and len(code) <= 5 else "응답 형식 불일치"
        raise ApiError(f"국토교통부 API 결과 코드 {label}")
    body = root.find("body")
    if body is None or body.find("totalCount") is None:
        raise ApiError("국토교통부 API 응답 본문 누락")
    return body


def parse_row(item, feed, district):
    def field(tag):
        return (item.findtext(tag) or "").strip()

    name, dong, lot = field("aptNm"), field("umdNm"), field("jibun")
    if not name or not dong:
        return None
    if feed == "sales":
        if field("cdealType") not in {"", "-", "N"} or field("cdealDay") not in {"", "-"}:
            return None
        amount = field("dealAmount")
        broker = {"중개거래": 1, "직거래": 0}.get(field("dealingGbn"))
        building = field("aptDong").strip("-").strip()
        kind = [broker, building] if building else [broker]
    else:
        if field("monthlyRent").replace(",", "") != "0":
            return None
        amount = field("deposit")
        kind = []

    try:
        date = dt.date(*(int(field(part)) for part in ("dealYear", "dealMonth", "dealDay")))
        area = round(float(field("excluUseAr")), 2)
        price = int(amount.replace(",", ""))
        floor = int(field("floor"))
    except (ValueError, OverflowError):
        return None
    if not (area > 0 and price > 0):
        return None
    return (district, dong, name, lot), [date.isoformat(), area, price, floor, *kind]


def fetch_month(feed, district, month):
    body = fetch_page(feed, district, month, 1)
    total = int(body.findtext("totalCount"))
    page_size = max(1, int(body.findtext("numOfRows") or 1000))
    records = body.findall("./items/item")
    for page in range(2, (total + page_size - 1) // page_size + 1):
        records.extend(fetch_page(feed, district, month, page).findall("./items/item"))
    if len(records) != total:
        raise ApiError("국토교통부 API 페이지 누락 또는 집계 변경")
    return [row for item in records if (row := parse_row(item, feed, district)) is not None]


def collect(feed, start, today):
    span = (today.year - start.year) * 12 + today.month - start.month + 1
    months = [shift_months(today, -offset).strftime("%Y%m") for offset in range(span)]
    grouped = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        requests = [
            (district, month, pool.submit(fetch_month, feed, district, month))
            for district in DISTRICTS for month in months
        ]
        for district, month, request in requests:
            try:
                records = request.result()
            except (ApiError, ValueError) as error:
                reason = str(error) if isinstance(error, ApiError) else type(error).__name__
                raise ApiError(f"{feed} {district} {month}: {reason}") from None
            for key, row in records:
                if start.isoformat() <= row[0] <= today.isoformat():
                    grouped.setdefault(key, []).append(row)
    if {key[0] for key in grouped} != set(DISTRICTS):
        raise ApiError(f"{feed}: 구별 수집 결과 누락")
    return grouped


def main():
    if not SERVICE_KEY:
        raise SystemExit("환경변수 DATA_GO_KR_KEY 가 설정되지 않았습니다.")
    today = dt.datetime.now(KST).date()
    recent = shift_months(today, -3)
    comparison_start = shift_months(recent, -24)
    history_start = shift_months(today.replace(day=1), 1 - SALES_HISTORY_MONTHS)
    try:
        sales = collect("sales", history_start, today)
    except ApiError as error:
        raise SystemExit(f"{error} · 기존 데이터를 유지합니다.") from None

    try:
        jeonse = collect("jeonse", recent, today)
        jeonse_date = today.isoformat()
    except ApiError as error:
        print(f"[WARN] {error} · 직전 전세 자료가 있으면 유지합니다.")
        previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
        jeonse_date = previous.get("jeonseUpdatedAt")
        jeonse = {
            (item["district"], item["dong"], item["name"], item["lot"]): item["jeonse"]
            for item in previous.get("complexes", []) if item.get("jeonse")
        } if previous.get("schema") == 2 else {}

    complexes = []
    for district, dong, name, lot in sorted(sales.keys() | jeonse.keys()):
        key = (district, dong, name, lot)
        item = {
            "district": district, "dong": dong, "name": name, "lot": lot,
            "sales": sorted(sales.get(key, []), key=lambda row: (row[0], row[2]), reverse=True),
        }
        rents = [row for row in jeonse.get(key, []) if recent.isoformat() <= row[0] <= today.isoformat()]
        if rents:
            item["jeonse"] = sorted(rents, key=lambda row: (row[0], row[2]), reverse=True)
        complexes.append(item)

    payload = {
        "schema": 2, "updatedAt": today.isoformat(), "historyStart": history_start.isoformat(),
        "comparisonStart": comparison_start.isoformat(), "recentStart": recent.isoformat(),
        "jeonseUpdatedAt": jeonse_date, "complexes": complexes,
    }
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temp.replace(OUTPUT)
    print(f"Saved {len(complexes)} complexes, {sum(map(len, sales.values()))} sales "
          f"({history_start:%Y-%m} through {today:%Y-%m})")
    for code, district in DISTRICTS.items():
        count = sum(len(rows) for key, rows in sales.items() if key[0] == code)
        print(f"{district}: {count} sales")


if __name__ == "__main__":
    main()
