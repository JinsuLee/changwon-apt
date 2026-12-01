/* Match public sale records to the apartment catalog by district and registered identity. */
const MarketData = (() => {
  // Several catalog names differ from the name on the property transaction report.
  const aliases = {
    eileen_daewon: ["대원동", "에일린의뜰", "110"],
    apt_612fd9: ["가음동", "은아"],
    apt_9f93d0: ["가음동", "한림풀에버"],
    apt_87d902: ["외동", "경남맨션", "853-20"],
    apt_b77cf0: ["남양동", "동성", "1"],
    apt_56aaf0: ["남양동", "롯데", "4"],
    apt_5b57c2: ["남양동", "성원1차"],
    apt_cdbd5f: ["남양동", "성원2차"],
    apt_7c5ef9: ["대방동", "대동디지털황토방"],
    apt_01815b: ["안민동", "대동한솔마을", "108"],
    apt_4f3aa0: ["대방동", "대동황토방"],
    apt_845b22: ["대방동", "덕산타운2"],
    apt_ae576e: ["대원동", "대원2차대동", "80"],
    apt_054f24: ["대원동", "대동1차황토방", "80-1"],
    apt_23d5fa: ["신촌동", "동성빌라2차", "21-5"],
    apt_cd1651: ["신촌동", "디에스아이존빌", "33-1"],
    apt_936ff7: ["반지동", "대동그린파크", "23"],
    apt_371f4f: ["사파동", "대동", "142"],
    apt_8326f9: ["사파동", "대동", "142"],
    apt_f9eebe: ["사파동", "동서", "143"],
    apt_33d0a3: ["사파동", "무궁화"],
    apt_973b4f: ["사파동", "삼익", "147"],
    apt_d58c97: ["사파동", "삼익", "147"],
    apt_80d0f5: ["상남동", "꿈에그린"],
    apt_bcb3fe: ["안민동", "삼정그린코아", "686"],
    apt_9f9e1b: ["상남동", "성원", "45-1"],
    apt_fad0c4: ["상남동", "성원", "45-1"],
    apt_97c374: ["반림동", "현대1차", "3-1"],
    apt_11e383: ["신촌동", "성원", "23-2"],
    apt_9f1d29: ["성주동", "한림푸르지오"],
    apt_e90fdf: ["용호동", "롯데1단지"],
    apt_1b5a7a: ["용호동", "무학"],
    apt_c0c1f1: ["용호동", "일동"],
    apt_5d1219: ["신월동", "은아"],
    apt_ba4a96: ["외동", "대동시티빌", "853-35"],
    apt_4b9fe7: ["안민동", "대동청솔", "197"],
    apt_6ebe3d: ["외동", "한일유엔아이오르젠", "853-36"],
    apt_c2e3ff: ["봉림동", "엘에이치피닉스포레"],
    apt_d7ba2b: ["동읍 용정리", "동부산3", "22-2"],
    apt_30ea01: ["동정동", "무학", "305-3"],
    apt_53b5b6: ["동읍 송정리", "동부산훼미리2차"],
    apt_f9831a: ["북면 동전리", "창원동전월드메르디앙"],
    apt_ebf02c: ["팔용동", "벽산블루밍B", "122"],
    apt_568629: ["북면 신촌리", "대호"],
    apt_777ea6: ["동읍 용잠리", "삼진"],
    apt_991f43: ["동읍 신방리", "대한"],
    apt_2dddb5: ["동읍 용잠리", "신안맨션"],
    apt_a075ee: ["북면 신촌리", "신우"],
    apt_531301: ["동읍 용잠리", "원창호수"],
    apt_ac8c0d: ["명서동", "명곡두산위브"],
    apt_50bab7: ["팔용동", "벽산블루밍A"],
  };

  // K-apt 관리 단지가 분리되어 있지만 거래 신고는 공통 단지명과 지번으로 집계된다.
  const combinedNames = {
    apt_371f4f: "사파동 대동 (1·2차 통합)",
    apt_8326f9: "사파동 대동 (1·2차 통합)",
    apt_973b4f: "사파동 삼익 (1·2차 통합)",
    apt_d58c97: "사파동 삼익 (1·2차 통합)",
    apt_9f9e1b: "상남동 성원 (통합 신고 단지)",
    apt_fad0c4: "상남동 성원 (통합 신고 단지)",
  };
  const companionPhases = {
    apt_cd1651: ["신촌동", "동부산아이존빌2단지", "34-2", "신촌동 아이존빌 1·2단지"],
    apt_e90fdf: ["용호동", "롯데2단지", "62", "용호동 롯데 1·2단지"],
  };

  const areaFilters = [
    ["all", "전체 면적"], ["under60", "60㎡ 미만"], ["60to80", "60~79㎡"],
    ["80to90", "80~89㎡"], ["90plus", "90㎡ 이상"],
  ];
  const districtCode = { "성산구": "48123", "의창구": "48121" };
  const normalize = value => String(value ?? "").normalize("NFKC").toLowerCase()
    .replace(/창원시|창원|아파트/g, "").replace(/[^\p{L}\p{N}]/gu, "");
  const normalizeDong = value => String(value ?? "").trim().replace(/\s+/g, " ");
  const lotKey = lot => String(lot || "").trim().replace(/^0+(?=\d)/, "").replace(/-0+(?=\d)/, "-").replace(/-0$/, "");
  const newer = (a, b) => b[0].localeCompare(a[0]) || b[2] - a[2];
  const median = values => {
    const sorted = values.toSorted((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
  };

  function identity(item) {
    return [item.district, item.dong, normalize(item.name), lotKey(item.lot)].join("|");
  }

  function addressDong(address) {
    return normalizeDong(String(address ?? "").match(/(?:사화동|[가-힣]+[읍면]\s+[가-힣]+리|[가-힣]+동)(?=\s|[,)]|$)/)?.[0]);
  }

  function legalDong(cx) {
    return aliases[cx.id]?.[0] || (cx.id === "lotte_forest2" ? "사화동" : addressDong(cx.address));
  }

  function match(catalog, complexes) {
    const result = new Map();
    const claimed = new Map();
    for (const cx of catalog) {
      const district = districtCode[cx.district || cx.address?.match(/(성산구|의창구)/)?.[1]];
      if (!district) continue;
      const alias = aliases[cx.id];
      const dong = legalDong(cx);
      const names = new Set([cx.name, cx.mapName, alias?.[1]].map(normalize).filter(Boolean));
      const candidates = complexes.filter(item => item.district === district && names.has(normalize(item.name))
        && (!dong || item.dong === dong || (dong.endsWith("읍") || dong.endsWith("면")) && item.dong.startsWith(dong + " "))
        && (!alias?.[2] || !item.lot || lotKey(item.lot) === alias[2]));
      // Older catalog entries sometimes list the road or administrative dong. Accept a district-wide
      // exact-name match when that name is unique; explicit aliases always require the stated location.
      const matches = candidates.length || alias ? candidates : complexes.filter(item =>
        item.district === district && names.has(normalize(item.name)));
      if (matches.length !== 1) continue;
      const item = matches[0];
      const key = identity(item);
      const combinedName = combinedNames[cx.id];
      if (combinedName) {
        result.set(cx.id, { ...item, combinedName });
        continue;
      }
      const companion = companionPhases[cx.id];
      const other = companion && complexes.find(row => row.district === district && row.dong === companion[0]
        && normalize(row.name) === normalize(companion[1]) && lotKey(row.lot) === companion[2]);
      const market = other ? { ...item, combinedName: companion[3],
        sales: [...(item.sales || []), ...(other.sales || [])].sort(newer),
        jeonse: [...(item.jeonse || []), ...(other.jeonse || [])].sort(newer) } : item;
      if (claimed.has(key)) {
        result.delete(claimed.get(key));
      } else {
        result.set(cx.id, market);
      }
      claimed.set(key, cx.id);
    }
    return result;
  }

  function areaBand(area) {
    if (area < 60) return "under60";
    if (area < 80) return "60to80";
    if (area < 90) return "80to90";
    return "90plus";
  }

  function formatPrice(manwon) {
    if (!Number.isFinite(manwon)) return "—";
    const eok = Math.floor(manwon / 10000);
    const remainder = manwon % 10000;
    return [eok ? `${eok}억` : "", remainder ? `${remainder.toLocaleString("ko-KR")}만` : ""].filter(Boolean).join(" ") || "0원";
  }

  function byArea(rows) {
    const grouped = new Map();
    for (const row of rows || []) {
      if (!Number.isFinite(row[1]) || row[1] <= 0) continue;
      if (!grouped.has(row[1])) grouped.set(row[1], []);
      grouped.get(row[1]).push(row);
    }
    return grouped;
  }

  function statistics(item, payload, preferredArea = 84) {
    const salesByArea = byArea(item.sales);
    const rents = byArea(item.jeonse);
    const areas = new Set([...salesByArea.keys(), ...rents.keys()]);
    return [...areas].map(area => {
      const rows = salesByArea.get(area) || [];
      const recent = rows.filter(row => row[0] >= payload.recentStart);
      const broker = recent.filter(row => row[4] === 1);
      const sales = (broker.length ? broker : recent.filter(row => row[4] == null));
      const rent = (rents.get(area) || []).filter(row => row[0] >= payload.recentStart);
      return {
        area, rows, n: sales.length, sale: sales.length ? median(sales.map(row => row[2])) : null,
        rent: rent.length ? median(rent.map(row => row[2])) : null, rentCount: rent.length,
      };
    }).sort((a, b) => Number(Boolean(b.n || b.rentCount)) - Number(Boolean(a.n || a.rentCount))
      || Math.abs(a.area - preferredArea) - Math.abs(b.area - preferredArea) || b.n - a.n);
  }

  const monthIndex = date => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
  const monthLabel = month => `${Math.floor(month / 12)}-${String(month % 12 + 1).padStart(2, "0")}`;

  function monthlyHistory(rows, payload, range) {
    const last = monthIndex(payload.updatedAt);
    const span = { "5y": 60, "3y": 36 }[range];
    const first = span ? last - span + 1 : monthIndex(payload.historyStart);
    const buckets = new Map();
    for (const [date, , amount, , broker] of rows) {
      const month = monthIndex(date);
      if (broker === 0 || month < first || month > last) continue;
      const bucket = buckets.get(month) || { count: 0, sum: 0 };
      bucket.count += 1;
      bucket.sum += amount;
      buckets.set(month, bucket);
    }
    return Array.from({ length: last - first + 1 }, (_, offset) => {
      const month = first + offset;
      const { count, sum } = buckets.get(month) || { count: 0, sum: 0 };
      return { label: monthLabel(month), count, price: count ? sum / count / 10000 : null };
    });
  }

  function trends(item, payload, band) {
    const comparisonStart = payload.comparisonStart || payload.historyStart;
    const rows = (item.sales || []).filter(row => row[4] === 1 && row[3] > 2 && row[0] >= comparisonStart
      && (band === "all" || areaBand(row[1]) === band));
    return [...byArea(rows)].flatMap(([area, sales]) => {
      const baseline = sales.filter(row => row[0] < payload.recentStart);
      const current = sales.filter(row => row[0] >= payload.recentStart).sort(newer)[0];
      if (!baseline.length || !current) return [];
      const peak = baseline.sort((a, b) => b[2] - a[2] || b[0].localeCompare(a[0]))[0];
      const points = sales.filter(row => row[0] > peak[0] && row[0] < current[0]).sort((a, b) => a[0].localeCompare(b[0]));
      const delta = current[2] - peak[2];
      return [{ area, current, peak, delta, percent: delta / peak[2] * 100, points: [peak, ...points, current] }];
    });
  }

  return { identity, match, legalDong, areaBand, areaFilters, formatPrice, statistics, monthlyHistory, trends };
})();
