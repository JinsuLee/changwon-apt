/* 4. 위치·3D 지도 — MapLibre handles basemaps and depth in one map. */
const LOCATION_VECTOR_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const LOCATION_CITY_CENTER = [128.681, 35.228];
const LOCATION_EXTENT = [128.50, 35.13, 128.82, 35.40];
const locMap = {
  map: null, complexId: null, origin: null, bounds: null, buildings: {}, candidates: {}, selected: null,
  style: "vector", view: "3d", drag: "rotate", labels: [], requests: new Map(),
  direction: false, editing: null, loaded: false, lastDong: null, requestId: 0, selection: null
};
const locEl = id => document.getElementById(id);
const locCollection = features => ({ type: "FeatureCollection", features });
const locFeature = (type, coordinates, properties = {}) => ({
  type: "Feature", geometry: { type, coordinates }, properties
});

function locationSatelliteStyle() {
  return {
    version: 8,
    sources: {
      imagery: {
        type: "raster", tileSize: 256, maxzoom: 19,
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        attribution: "Imagery © Esri · <a href='https://www.openstreetmap.org/copyright'>© OpenStreetMap contributors</a>"
      },
      places: {
        type: "raster", tileSize: 256, maxzoom: 19,
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"]
      }
    },
    layers: [
      { id: "imagery", type: "raster", source: "imagery" },
      { id: "places", type: "raster", source: "places" }
    ]
  };
}

function locationName(text) {
  return String(text || "").normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase()
    .replace(/아파트|창원시|창원/g, "");
}

function locationCatalog(cx) {
  if (Object.hasOwn(LOCATION_COMPLEX_MAPS, cx.id)) return LOCATION_COMPLEX_MAPS[cx.id];
  const names = [cx.name, cx.shortName].map(name => locationName(String(name || "").split("(")[0])).filter(Boolean);
  const matches = Object.values(LOCATION_COMPLEX_MAPS).filter(pack => names.includes(locationName(pack.name)));
  return matches.length === 1 ? matches[0] : null;
}

function locationDongNumber(value) {
  return String(value ?? "").trim().match(/^([1-9]\d{0,3})\s*(?:동)?$/)?.[1] || "";
}

function locationHouseNumber(value) {
  const ho = Number(String(value ?? "").trim().match(/^([1-9]\d{2,3})\s*(?:호)?$/)?.[1]);
  return ho % 100 > 0 ? ho : 0;
}

function locationUnit(cx) {
  const catalog = locationCatalog(cx);
  const selection = locMap.selection?.complexId === cx.id ? locMap.selection : null;
  const dong = selection?.dong || locationDongNumber(state.selectedDong) || Object.keys(cx.buildings)[0];
  const currentDong = catalog?.dongs && !catalog.dongs.includes(dong) && !selection ? catalog.dongs[0] : dong;
  const building = cx.buildings[currentDong];
  const mapped = locMap.complexId === cx.id ? locMap.buildings[currentDong] : null;
  const levels = mapped?.levels || catalog?.buildings[currentDong]?.levels || 0;
  const maxFloor = levels || (building?.maxFloor ?? 0);
  const ho = selection?.ho || locationHouseNumber(state.selectedHo) || 101;
  const floor = Math.floor(ho / 100);
  const line = ho % 100;
  const profile = unitProfile(cx, currentDong, ho);
  const info = { ...profile.real, azimuth: profile.azimuth, bearing: profile.bearing };
  return { dong: currentDong, name: currentDong === "example" ? "예시 동" : `${currentDong}동`, floor, line, ho, info, levels, maxFloor };
}

function setLocationUnit(cx, dong, ho) {
  locMap.editing = null;
  locMap.direction = false;
  locMap.selection = { complexId: cx.id, dong, ho };
  if (Object.hasOwn(cx.buildings, dong) && unitNumberIsValid(ho)) {
    state.selectedDong = dong;
    state.selectedHo = ho;
    syncFormInputs();
  }
  renderPageLocation();
}

function locationRingInfo(ring) {
  const points = ring.slice(0, -1);
  const center = points.reduce(([lng, lat], p) => [lng + p[0] / points.length, lat + p[1] / points.length], [0, 0]);
  const lngMeters = 111320 * Math.cos(center[1] * Math.PI / 180);
  const toMeters = ([lng, lat]) => [(lng - center[0]) * lngMeters, (lat - center[1]) * 111320];
  const fromMeters = ([x, y]) => [center[0] + x / lngMeters, center[1] + y / 111320];
  const local = ring.map(toMeters);
  const cross = local.slice(0, -1).map(([x, y], i) => x * local[i + 1][1] - y * local[i + 1][0]);
  const area2 = cross.reduce((sum, term) => sum + term, 0);
  const edges = local.slice(0, -1).map(([x, y], i) => {
    const dx = local[i + 1][0] - x;
    const dy = local[i + 1][1] - y;
    const length = Math.hypot(dx, dy);
    const winding = Math.sign(area2);
    return { x, y, dx, dy, length, nx: winding * dy / length, ny: -winding * dx / length };
  }).filter(edge => edge.length > 0.1);
  return { center, edges, toMeters, fromMeters };
}

const mappedBearingCache = new WeakMap();

function mapEdgeAzimuth(edge) {
  return (Math.atan2(edge.nx, edge.ny) * 180 / Math.PI + 360) % 360;
}

function measureMappedBearing(ring, target) {
  if (!mappedBearingCache.has(ring)) mappedBearingCache.set(ring, new Map());
  const cache = mappedBearingCache.get(ring);
  if (cache.has(target)) return cache.get(target);
  let east = 0;
  let north = 0;
  let length = 0;
  for (const edge of locationRingInfo(ring).edges) {
    const difference = Math.abs((mapEdgeAzimuth(edge) - target + 540) % 360 - 180);
    if (difference > 6 || edge.length < 2) continue;
    east += edge.nx * edge.length;
    north += edge.ny * edge.length;
    length += edge.length;
  }
  const result = length >= 5 ? Math.round((Math.atan2(east, north) * 180 / Math.PI + 360) % 360) % 360 : null;
  cache.set(target, result);
  return result;
}

function locationInside(point, ring) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function locationFacadeRibbon(shape, edge, start, end, inset, outset) {
  const point = (t, offset) => shape.fromMeters([
    edge.x + edge.dx * t + edge.nx * offset,
    edge.y + edge.dy * t + edge.ny * offset
  ]);
  const a = point(start, inset);
  return [a, point(end, inset), point(end, outset), point(start, outset), a];
}

function locationFacade(shape, unit, savedPoint) {
  const azimuth = Number(unit.info?.azimuth);
  if (!savedPoint && !Number.isFinite(azimuth)) return null;
  const angle = azimuth * Math.PI / 180;
  const calibrationMeters = savedPoint && shape.toMeters(savedPoint);
  const scores = shape.edges.map(edge => {
    if (!savedPoint) {
      const align = edge.nx * Math.sin(angle) + edge.ny * Math.cos(angle);
      return { edge, t: 0.5, score: align * 3 + Math.min(1, edge.length / 38) };
    }
    const [x, y] = calibrationMeters;
    const t = Math.max(0.02, Math.min(0.98, ((x - edge.x) * edge.dx + (y - edge.y) * edge.dy) / edge.length ** 2));
    return { edge, t, score: -Math.hypot(x - edge.x - edge.dx * t, y - edge.y - edge.dy * t) };
  });
  const match = scores.sort((a, b) => b.score - a.score)[0];
  if (!match) return null;
  const { edge, t } = match;
  const half = Math.min(4.2 / edge.length, 0.22);
  const start = Math.max(0.01, t - half);
  const end = Math.min(0.99, t + half);
  const position = shape.fromMeters([edge.x + edge.dx * t + edge.nx * 0.9, edge.y + edge.dy * t + edge.ny * 0.9]);
  return {
    position, ring: locationFacadeRibbon(shape, edge, start, end, -0.25, 0.9),
    bearing: (mapEdgeAzimuth(edge) + 180) % 360,
    windowBearing: Math.round(mapEdgeAzimuth(edge)) % 360
  };
}

function locationCalibrationKey(cx, unit) {
  return `location-line-v1:${cx.id}:${unit.dong}:${unit.line}`;
}

function locationBearingKey(cx, unit) {
  return `location-window-v1:${cx.id}:${unit.dong}:${unit.ho}`;
}

function locationCalibration(cx, unit) {
  const precise = locationSavedValue(locationBearingKey(cx, unit))?.point;
  if (locationPointValid(precise)) return precise;
  const legacy = locationSavedValue(locationCalibrationKey(cx, unit));
  return locationPointValid(legacy) ? legacy : null;
}

function locationRegisteredBearing(cx, unit) {
  const saved = locationSavedValue(locationBearingKey(cx, unit));
  return locationPointValid(saved?.point) && Number.isInteger(saved.azimuth)
    && saved.azimuth >= 0 && saved.azimuth < 360 ? saved.azimuth : undefined;
}

function locationSavedValue(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function locationRemember(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("브라우저에 위치를 저장할 수 없습니다.");
    return false;
  }
}

function locationPointValid(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
    && point[0] >= LOCATION_EXTENT[0] && point[0] <= LOCATION_EXTENT[2]
    && point[1] >= LOCATION_EXTENT[1] && point[1] <= LOCATION_EXTENT[3];
}

function locationCenterKey(cx) {
  return `location-complex-v2:${cx.id}`;
}

function locationDongKey(cx, dong) {
  return `location-dong-v2:${cx.id}:${dong}`;
}

async function locationJSON(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function locationMapDong(tags) {
  for (const tag of ["name:ko", "name", "addr:housename", "addr:unit", "ref"]) {
    const value = String(tags[tag] || "").trim();
    const match = value.match(/(?:^|\D)([1-9]\d{0,3})\s*동(?:$|\D)/) || value.match(/^([1-9]\d{0,3})$/);
    if (match) return match[1];
  }
  if (["apartments", "residential"].includes(tags.building)) {
    return String(tags["addr:housenumber"] || "").trim().match(/^\d{3,4}$/)?.[0];
  }
  return undefined;
}

async function getLocationOrigin(cx) {
  const names = [cx.name, cx.shortName].map(name => locationName(String(name || "").split("(")[0])).filter(name => name.length >= 3);
  const address = cx.roadAddr || cx.address || "";
  const road = address.match(/([가-힣\d]+(?:로|길))\s+(\d+(?:-\d+)?)(?:\s|$|\()/);
  const parcel = address.match(/([가-힣]+(?:동|리))\s+(\d+(?:-\d+)?)(?:\s|$|\()/);
  const district = cx.district || address.match(/(성산구|의창구|마산합포구|마산회원구|진해구)/)?.[0];
  const terms = [`${cx.name} 창원`, road ? `창원 ${road[1]} ${road[2]}` : parcel ? `창원 ${parcel[1]} ${parcel[2]}` : ""];
  for (const text of new Set(terms.filter(Boolean))) {
    const q = new URLSearchParams({ q: text, limit: "8", bbox: LOCATION_EXTENT.join(",") });
    const result = await locationJSON(`https://photon.komoot.io/api/?${q}`);
    const hits = (result?.features || []).filter(({ geometry, properties: p }) => {
      if (!p || !locationPointValid(geometry?.coordinates) || p.countrycode?.toUpperCase() !== "KR") return false;
      if (district && p.district && p.district !== district) return false;
      const exactName = names.includes(locationName(p.name)) && (p.osm_value === "residential" || p.osm_value === "apartments");
      const exactRoad = road && locationName(p.street) === locationName(road[1]) && String(p.housenumber) === road[2];
      return exactName || exactRoad;
    });
    if (hits.length && hits.every(hit => mapDistance(hit.geometry.coordinates, hits[0].geometry.coordinates) < 250)) {
      const hit = hits[0];
      const extent = hit.properties.extent;
      const bounds = extent?.length === 4 && extent.every(Number.isFinite)
        ? [extent[0], extent[3], extent[2], extent[1]] : null;
      return { origin: hit.geometry.coordinates, bounds };
    }
  }
  return null;
}

function mapDistance(a, b) {
  return Math.hypot((a[0] - b[0]) * 91000, (a[1] - b[1]) * 111320);
}

function locationInBounds(point, bounds, margin = 0) {
  return point[0] >= bounds[0] - margin && point[0] <= bounds[2] + margin
    && point[1] >= bounds[1] - margin && point[1] <= bounds[3] + margin;
}

async function fetchLocationDongs(cx, origin) {
  const [lng, lat] = origin;
  const radius = cx.dongCount >= 13 ? 460 : 265;
  const query = `[out:json][timeout:6];(way["building"](around:${radius},${lat},${lng});way["landuse"="residential"]["name"](around:${radius},${lat},${lng}););out tags geom;`;
  let payload = null;
  for (const url of ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    payload = await locationJSON(`${url}?data=${encodeURIComponent(query)}`);
    if (Array.isArray(payload?.elements)) break;
  }
  const elements = payload?.elements || [];
  const complexNames = [cx.name, cx.shortName]
    .map(text => locationName(String(text || "").split("(")[0])).filter(name => name.length >= 3);
  const geometry = element => (element.geometry || []).map(p => [p.lon, p.lat]);
  const namesComplex = tags => [tags.name, tags["name:ko"], tags["addr:housename"]].map(locationName)
    .some(name => complexNames.includes(name));
  const boundaries = elements.filter(e => e.tags?.landuse === "residential" && namesComplex(e.tags))
    .map(geometry).filter(ring => ring.length >= 4);
  const matches = {};
  const candidates = {};
  const duplicate = new Set();
  for (const element of elements) {
    const tags = element.tags || {};
    if (!tags.building) continue;
    const ring = geometry(element);
    if (ring.length < 4 || ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) continue;
    const center = locationRingInfo(ring).center;
    const within = boundaries.some(boundary => locationInside(center, boundary));
    const levels = Number(tags["building:levels"]);
    const height = Number(String(tags.height || "").replace(/\s*m$/, ""));
    if ((levels > 0 && levels < 4) || (height > 0 && height < 10)) continue;
    const dong = locationMapDong(tags);
    const item = { ring, height, levels: Number.isInteger(levels) && levels >= 3 && levels <= 99 ? levels : 0 };
    if (!dong || (!namesComplex(tags) && !within)) {
      if (within && (tags.building === "apartments" || levels >= 4)) candidates[element.id] = item;
      continue;
    }
    if (matches[dong]) duplicate.add(dong);
    matches[dong] = item;
  }
  duplicate.forEach(dong => delete matches[dong]);
  return { buildings: matches, candidates };
}

function locationPack(cx) {
  const pack = locationCatalog(cx);
  if (pack) return { origin: pack.center, bounds: pack.bounds, buildings: pack.buildings, candidates: pack.candidates };
  const manual = locationSavedValue(locationCenterKey(cx));
  if (locationPointValid(manual)) return { origin: manual, bounds: null, buildings: {}, candidates: {} };
  if (locationPointValid(cx.mapPosition)) {
    return { origin: cx.mapPosition, bounds: null, buildings: {}, candidates: {} };
  }
  if (locMap.requests.has(cx.id)) return locMap.requests.get(cx.id);
  const request = (async () => {
    const position = await getLocationOrigin(cx);
    if (!position) return { origin: null, bounds: null, buildings: {}, candidates: {} };
    return { ...position, ...await fetchLocationDongs(cx, position.origin) };
  })();
  locMap.requests.set(cx.id, request);
  request.then(pack => { if (!pack.origin) locMap.requests.delete(cx.id); }, () => locMap.requests.delete(cx.id));
  return request;
}

function updateLocationLabels(matrix) {
  const canvas = locMap.map.getCanvas();
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const top = locMap.map.getPitch() < 8;
  for (const label of locMap.labels) {
    const p = maplibregl.MercatorCoordinate.fromLngLat(label.position, top ? 0 : label.elevation);
    const w = matrix[3] * p.x + matrix[7] * p.y + matrix[11] * p.z + matrix[15];
    const x = (matrix[0] * p.x + matrix[4] * p.y + matrix[8] * p.z + matrix[12]) / w;
    const y = (matrix[1] * p.x + matrix[5] * p.y + matrix[9] * p.z + matrix[13]) / w;
    label.el.hidden = w <= 0 || Math.abs(x) > 1 || Math.abs(y) > 1;
    label.el.style.left = `${(x + 1) * width / 2}px`;
    label.el.style.top = `${(1 - y) * height / 2}px`;
  }
}

function addLocationLayers() {
  const map = locMap.map;
  if (map.getSource("location-buildings")) return;
  // Mute the basemap's extrusions around our detailed layers without losing the surrounding city.
  for (const layer of map.getStyle().layers) {
    if (layer.type === "fill-extrusion") map.setPaintProperty(layer.id, "fill-extrusion-opacity", 0.34);
  }
  for (const id of ["buildings", "windows", "unit", "direction", "candidates"]) {
    map.addSource(`location-${id}`, { type: "geojson", data: locCollection([]) });
  }
  for (const [id, color] of [
    ["buildings", ["case", ["get", "selected"], "#f8fafc", "#e2e8f0"]],
    ["windows", "#64748b"], ["unit", "#1874fa"]
  ]) {
    map.addLayer({
      id: `location-${id}`, source: `location-${id}`, type: "fill-extrusion",
      paint: {
        "fill-extrusion-color": color,
        "fill-extrusion-height": ["get", "top"], "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-vertical-gradient": id === "buildings"
      }
    });
  }
  map.addLayer({
    id: "location-candidates", source: "location-candidates", type: "fill",
    paint: { "fill-color": "#0e7490", "fill-opacity": 0.55, "fill-outline-color": "#fff" }
  });
  map.addLayer({
    id: "location-direction", source: "location-direction", type: "line",
    paint: { "line-color": "#175ddc", "line-width": 3.5, "line-dasharray": [2, 1.5] }
  });
  map.addLayer({
    id: "location-label-projection", type: "custom", renderingMode: "2d",
    render(_gl, matrix) { updateLocationLabels(matrix); }
  });
}

function locationLabel(position, elevation, text, selected, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = selected ? "location-label location-label-selected" : "location-label";
  el.textContent = text;
  el.hidden = true;
  el.addEventListener("click", onClick);
  locEl("loc-dong-labels").append(el);
  locMap.labels.push({ el, position, elevation });
}

function drawLocation() {
  const cx = getActiveComplex();
  if (cx.id !== locMap.complexId) return;
  const unit = locationUnit(cx);
  const structures = [];
  const windows = [];
  const highlights = [];
  const directions = [];
  locMap.selected = null;
  locMap.labels = [];
  locEl("loc-dong-labels").replaceChildren();
  const userDong = locationSavedValue(locationDongKey(cx, unit.dong));
  const userPosition = locationPointValid(userDong?.position) ? userDong.position : null;
  const model = { ...locMap.buildings };
  const assigned = userPosition && locMap.candidates[userDong.candidate];
  if (!model[unit.dong] && assigned) model[unit.dong] = { ...assigned, user: true };
  for (const [dong, data] of Object.entries(model)) {
    const isSelected = unit.dong === dong;
    const shape = locationRingInfo(data.ring);
    const floorCount = data.levels || cx.buildings[dong]?.maxFloor || (isSelected ? unit.floor : 0);
    const height = data.height > 10 ? data.height : Math.max(4, floorCount) * 3.05;
    const level = height / Math.max(1, floorCount);
    structures.push(locFeature("Polygon", [data.ring], { base: 0, top: height, selected: isSelected }));
    const facadeRibbons = shape.edges.filter(edge => edge.length > 3)
      .map(edge => [locationFacadeRibbon(shape, edge, 0.06, 0.94, -0.16, 0.35)]);
    for (let f = 0; f < floorCount; f++) {
      windows.push(locFeature("MultiPolygon", facadeRibbons, { base: (f + 0.30) * level, top: (f + 0.81) * level }));
    }
    if (!isSelected) {
      locationLabel(shape.center, height + 1, `${dong}동${data.levels ? ` · ${data.levels}층` : ""}`, false,
        () => setLocationUnit(cx, dong, Math.min(unit.floor, data.levels || unit.floor) * 100 + unit.line));
      continue;
    }
    const floorKnown = floorCount >= unit.floor && !!(data.levels || cx.buildings[dong]?.maxFloor);
    const calibrated = floorKnown && locationCalibration(cx, unit);
    const facade = floorKnown ? locationFacade(shape, unit, calibrated) : null;
    const position = facade?.position || shape.center;
    const elevation = floorKnown ? (unit.floor - 0.46) * level : height + 1;
    locMap.selected = { facade, position, elevation, calibrated, footprint: data.ring, floorKnown, user: data.user };
    if (floorKnown) {
      highlights.push(locFeature("Polygon", [facade?.ring || data.ring], {
        base: (unit.floor - 0.92) * level, top: (unit.floor - 0.08) * level
      }));
    }
    const suffix = calibrated ? "" : facade ? " · 추정" : floorKnown ? " · 선택층" : " · 동 위치";
    locationLabel(position, elevation, `${unit.name} ${unit.ho}호${suffix}`, true, () => focusLocationUnit());
    if (locMap.direction && facade && Number.isFinite(unit.info?.azimuth)) {
      const az = unit.info.azimuth * Math.PI / 180;
      const [x, y] = shape.toMeters(position);
      const end = shape.fromMeters([x + 220 * Math.sin(az), y + 220 * Math.cos(az)]);
      directions.push(locFeature("LineString", [position, end]));
    }
  }
  if (!locMap.selected && userPosition) {
    locMap.selected = { position: userPosition, elevation: 0, user: true };
    locationLabel(userPosition, 0, `${unit.name} ${unit.ho}호 · 지정 동`, true, () => focusLocationUnit());
  }
  if (!locMap.selected && locMap.origin) {
    locationLabel(locMap.origin, 0, "단지 위치", false, () => changeLocationView(locMap.view));
  }
  const candidates = locMap.editing === "dong"
    ? Object.values(locMap.candidates).map(({ ring }) => locFeature("Polygon", [ring])) : [];
  const dataSets = { buildings: structures, windows, unit: highlights, direction: directions, candidates };
  for (const [id, features] of Object.entries(dataSets)) {
    locMap.map?.getSource(`location-${id}`)?.setData(locCollection(features));
  }
  updateLocationStatus();
  locMap.map?.triggerRepaint();
}

function updateLocationStatus() {
  const selected = locMap.selected;
  const cx = getActiveComplex();
  const unit = locationUnit(cx);
  let message = "동 위치 불러오는 중";
  if (locMap.loaded && !locMap.origin) message = "주소 검색 결과 없음 · 단지 위치를 지도에서 지정할 수 있습니다";
  if (locMap.loaded && locMap.origin && !selected) message = `단지 위치 확인 · ${unit.name} 위치 미확인`;
  if (selected) {
    const dongStatus = selected.user ? "사용자 지정 동" : "지도 자료로 동 위치 확인";
    message = selected.calibrated ? "사용자 지정 호라인 · 높이 추정"
      : selected.facade ? `${dongStatus} · 방향과 일치하는 외벽 · 창 위치 미확인`
        : selected.floorKnown ? `${dongStatus} · 선택층 높이 추정 · 호라인 미확인`
          : `${dongStatus} · 층 및 호라인 위치 미확인`;
  }
  if (locMap.editing === "line") message = `${unit.name} ${unit.line}호라인의 창가 쪽 외벽을 지도에서 선택하세요`;
  if (locMap.editing === "dong") message = `배치도와 대조해 ${unit.name} 건물을 누르세요. 청록색은 동 번호 미확인 건물입니다`;
  if (locMap.editing === "center") message = "지도 또는 위성 사진에서 이 단지 위치를 누르세요";
  locEl("loc-geocode-status").textContent = message;
  locEl("loc-position-note").textContent = message;
  locEl("btn-loc-focus").disabled = !selected;
  locEl("btn-loc-direction").disabled = !selected?.facade || !Number.isFinite(unit.info?.azimuth);
  locEl("btn-loc-calibrate").disabled = !selected?.footprint || !selected.floorKnown;
  locEl("btn-loc-calibrate").textContent = locMap.editing === "line" ? "외벽 지정 취소" : "거실 쪽 외벽 지정";
  locEl("btn-loc-uncalibrate").hidden = !selected?.calibrated;
  locEl("btn-loc-dong").hidden = !locMap.origin || !!locMap.buildings[unit.dong];
  locEl("btn-loc-dong").textContent = locMap.editing === "dong" ? "동 지정 취소" : "동 위치 지정";
  locEl("btn-loc-clear-dong").hidden = !selected?.user;
  const catalog = locationCatalog(cx);
  locEl("btn-loc-center").hidden = !!catalog;
  locEl("btn-loc-center").textContent = locMap.editing === "center" ? "단지 지정 취소" : "단지 위치 지정";
  locEl("btn-loc-search").hidden = !!catalog || !locMap.loaded;
  locEl("btn-loc-direction").setAttribute("aria-pressed", String(locMap.direction));
}

function changeLocationView(view, move = true) {
  locMap.view = view;
  locEl("btn-loc-3d").setAttribute("aria-pressed", String(view === "3d"));
  locEl("btn-loc-top").setAttribute("aria-pressed", String(view === "top"));
  if (!move || !locMap.map) return;
  if (locMap.bounds) {
    const [west, south, east, north] = locMap.bounds;
    locMap.map.fitBounds([[west, south], [east, north]], { padding: 45, maxZoom: 17.6,
      pitch: view === "top" ? 0 : 46, bearing: 0, duration: 400 });
    return;
  }
  locMap.map.easeTo({
    center: locMap.origin || LOCATION_CITY_CENTER, zoom: locMap.origin ? 17.25 : 13.5,
    pitch: view === "top" ? 0 : 53, bearing: 0, duration: 400
  });
}

function focusLocationUnit(duration = 500) {
  const { selected, map } = locMap;
  if (!selected || !map) return;
  locMap.editing = null;
  if (!selected.footprint) {
    changeLocationView("top", false);
    updateLocationStatus();
    map.easeTo({ center: selected.position, zoom: 18.3, pitch: 0, bearing: 0, duration });
    return;
  }
  changeLocationView("3d", false);
  updateLocationStatus();
  // At high zoom a ground center crops upper floors. Shift the map center toward
  // the facade top as the tilted camera raises the projected marker.
  const bearing = selected.facade?.bearing ?? 0;
  const pitch = 53;
  const span = selected.elevation * Math.tan(pitch * Math.PI / 180);
  const radians = bearing * Math.PI / 180;
  const [lng, lat] = selected.position;
  const center = [lng + span * Math.sin(radians) / (111320 * Math.cos(lat * Math.PI / 180)),
    lat + span * Math.cos(radians) / 111320];
  map.easeTo({ center, bearing, pitch, zoom: 18.15, duration });
}

function mapLocationClick(event) {
  if (!locMap.editing) return;
  const cx = getActiveComplex();
  const unit = locationUnit(cx);
  const position = event.lngLat.toArray();
  if (!locationPointValid(position)) {
    showToast("창원시 안의 위치를 선택해 주세요.");
    return;
  }
  if (locMap.editing === "center") {
    if (!locationRemember(locationCenterKey(cx), position)) return;
    locMap.editing = null;
    locMap.complexId = null;
    renderPageLocation();
    return;
  }
  if (locMap.editing === "dong") {
    if ((locMap.bounds && !locationInBounds(position, locMap.bounds, 0.00012))
      || (!locMap.bounds && mapDistance(position, locMap.origin) > 700)
      || Object.values(locMap.buildings).some(data => locationInside(position, data.ring))) {
      showToast("이 단지 안에서 동 번호가 확인되지 않은 건물 위치를 선택해 주세요.");
      return;
    }
    const candidate = Object.keys(locMap.candidates).find(id => locationInside(position, locMap.candidates[id].ring)) || null;
    if (candidate && Object.keys(cx.buildings).some(dong => dong !== unit.dong
      && locationSavedValue(locationDongKey(cx, dong))?.candidate === candidate)) {
      showToast("이미 다른 동에 지정된 건물입니다.");
      return;
    }
    if (!locationRemember(locationDongKey(cx, unit.dong), { position, candidate })) return;
    locMap.editing = null;
    drawLocation();
    focusLocationUnit();
    return;
  }
  const ring = locMap.selected?.footprint;
  if (!ring) return;
  const shape = locationRingInfo(ring);
  const [dx, dy] = shape.toMeters(position);
  const facade = locationFacade(shape, unit, position);
  if (!facade) return;
  const [x, y] = shape.toMeters(facade.position);
  if (Math.hypot(x - dx, y - dy) > 4) {
    showToast(`${unit.name}의 거실 쪽 외벽 근처를 선택해 주세요.`);
    return;
  }
  const value = { point: position, azimuth: facade.windowBearing };
  if (!locationRemember(locationBearingKey(cx, unit), value)) return;
  locMap.editing = null;
  renderLocationDetails(cx, locationUnit(cx));
  drawLocation();
  focusLocationUnit();
}

function initLoc3DScene() {
  if (locMap.map || typeof maplibregl === "undefined") return;
  const map = new maplibregl.Map({
    container: "loc-3d-canvas", style: LOCATION_VECTOR_STYLE, center: LOCATION_CITY_CENTER,
    zoom: 13.5, pitch: 53, bearing: 0, antialias: true, maxPitch: 72
  });
  locMap.map = map;
  const onStyleReady = () => {
    addLocationLayers();
    drawLocation();
  };
  map.on("style.load", onStyleReady);
  map.on("load", onStyleReady);
  map.on("click", mapLocationClick);

  const compass = () => {
    const bearing = map.getBearing();
    const pitch = map.getPitch();
    locEl("loc-compass-needle").style.transform = `rotate(${-bearing}deg)`;
    locEl("loc-bearing-text").textContent = `회전 ${(Math.round(bearing) + 360) % 360}° · 기울기 ${Math.round(pitch)}°`;
    locEl("loc-view-label").textContent = pitch < 8 ? "탑 뷰" : "단지 3D 지도";
  };
  map.on("move", compass);
  compass();

  map.dragPan.disable();
  let pointer = null;
  map.getCanvas().addEventListener("pointerdown", e => {
    if (locMap.drag !== "rotate" || locMap.editing || !e.isPrimary || e.button !== 0) return;
    pointer = e;
  });
  window.addEventListener("pointermove", e => {
    if (!pointer || pointer.pointerId !== e.pointerId) return;
    map.jumpTo({
      bearing: map.getBearing() - (e.clientX - pointer.clientX) * 0.45,
      pitch: Math.max(0, Math.min(72, map.getPitch() - (e.clientY - pointer.clientY) * 0.35))
    });
    pointer = e;
  });
  const end = e => { if (pointer?.pointerId === e.pointerId) pointer = null; };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}

function resizeLoc3D() {
  locMap.map?.resize();
}

const GAEUM_INFO_PRESETS = {
  "thesharp2": [
    { tag: "북서측", name: "더샵 3단지 · 원이대로", desc: "북서측으로 3단지(301~305동)와 원이대로·성산구 핵심 간선도로 인접" },
    { tag: "남동측", name: "더샵 1단지 · 대정로", desc: "대정로 건너 남동측에 1단지(101~104동)와 대단지 브랜드 타운 형성" },
    { tag: "남서측", name: "가음정지구대 · 우체국 · 가음정시장", desc: "도보권 관공서·전통시장·생활 상권 접근성 우수" },
    { tag: "동측", name: "가음정로 · 대방천 · 학군", desc: "동측 가음정로·대방천 산책로 및 성주초·남산중 통학권 인접" }
  ],
  "thesharp1": [
    { tag: "북서측", name: "더샵 2단지 · 대정로", desc: "대정로 맞은편 북서측 2단지와 대단지 브랜드 타운 생활권 공유" },
    { tag: "서측", name: "가음정지구대 · 가음정시장", desc: "관공서·우체국·전통시장 도보 이용 편리" },
    { tag: "북측", name: "원이대로 · 대정사거리", desc: "성산구 핵심 도로 진입 및 상남동·용호동 접근성 우수" },
    { tag: "남동측", name: "남산초 · 남산중 생활권", desc: "도보 통학 및 쾌적한 주거 블록 인접" }
  ],
  "thesharp3": [
    { tag: "남동측", name: "더샵 2단지 · 원이대로863번길", desc: "더샵 브랜드 타운 중심축(2단지) 바로 인접" },
    { tag: "남측", name: "가음정우체국 · 가음정지구대 · 가음정시장", desc: "생활 편의시설 및 전통시장 도보권" },
    { tag: "북측", name: "원이대로", desc: "성산구 간선도로 및 대중교통(S-BRT) 접근 우수" }
  ]
};

function renderLocationDetails(cx, unit) {
  const { name, dong, floor, line, ho, info, levels, maxFloor } = unit;
  const catalog = locationCatalog(cx);
  const address = catalog?.address || cx.roadAddr || cx.address;
  locEl("loc-unit-badge").textContent = `${name} ${ho}호 (${floor}층)`;
  locEl("loc-dir-badge").textContent = [
    info.bearing ? compassText(info.azimuth) : "거실 방향 미확인", info.bay, info.layout
  ].filter(Boolean).join(" · ");
  locEl("loc-parking-badge").textContent = `세대당 주차 ${cx.parking || "미등록"}`;
  locEl("loc-complex-title").textContent = `${cx.name} · 3D 위치 지도`;
  locEl("loc-complex-addr").textContent = address;

  const pills = locEl("loc-dong-pills");
  const count = locMap.complexId === cx.id ? Object.keys(locMap.buildings) : [];
  const dongs = [...new Set([...(catalog?.dongs || Object.keys(cx.buildings)), ...count, dong])];
  pills.replaceChildren(...dongs.sort((a, b) => +a - +b).map(key => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "location-dong";
    button.dataset.locDong = key;
    button.setAttribute("aria-pressed", String(key === dong));
    button.textContent = key === "example" ? "예시 동" : `${key}동`;
    const knownFloor = locMap.complexId === cx.id ? locMap.buildings[key]?.levels : null;
    button.addEventListener("click", () => setLocationUnit(cx, key, Math.min(floor, knownFloor || floor) * 100 + line));
    return button;
  }));
  const floorSelect = locEl("loc-floor-select");
  const floorOptions = Math.max(maxFloor, floor);
  floorSelect.replaceChildren(...Array.from({ length: floorOptions }, (_, i) => {
    const f = floorOptions - i;
    return new Option(`${f}층`, f, false, f === floor);
  }));
  locEl("loc-dong-input").value = dong === "example" ? "" : dong;
  locEl("loc-ho-input").value = ho;

  locEl("loc-analysis-unit").textContent = `${name} ${ho}호`;
  locEl("loc-analysis-floor").textContent = levels ? `${floor}층 / 지도 자료 최고 ${levels}층` : `${floor}층`;
  locEl("loc-analysis-line").textContent = `${line}호라인 · ${info.bearing ? compassText(info.azimuth) : "거실 방향 미확인"}`;
  const infoItems = GAEUM_INFO_PRESETS[cx.id] || [{ tag: cx.district || "창원", name: address,
    desc: `${cx.totalUnits}세대 · ${catalog?.dongs?.length || cx.dongCount}개동` }];
  locEl("loc-surroundings-list").replaceChildren(...infoItems.map(item => {
    const card = document.createElement("div");
    card.className = "p-2.5 rounded-xl bg-slate-50 border border-slate-100";
    const title = document.createElement("strong");
    title.textContent = `${item.tag} · ${item.name}`;
    const detail = document.createElement("p");
    detail.className = "text-[11px] text-slate-500 mt-1";
    detail.textContent = item.desc;
    card.append(title, detail);
    return card;
  }));

  const roads = { "1": "대원로 80", "2": "대원로 60", "3": "대원로 79" };
  const mapQuery = catalog === LOCATION_COMPLEX_MAPS.eileen_daewon && roads[dong[0]]
    ? `창원시 성산구 ${roads[dong[0]]}` : cx.catalogOnly ? address : `${cx.name} ${name}`;
  const query = encodeURIComponent(mapQuery);
  locEl("loc-naver-map-link").href = `https://map.naver.com/p/search/${query}`;
  locEl("loc-kakao-map-link").href = `https://map.kakao.com/?q=${query}`;
}

async function renderPageLocation() {
  const cx = getActiveComplex();
  const changed = locMap.complexId !== cx.id;
  if (changed) {
    const catalog = locationCatalog(cx);
    Object.assign(locMap, {
      complexId: cx.id, origin: catalog?.center || cx.mapPosition || null, bounds: catalog?.bounds || null,
      buildings: {}, candidates: {},
      lastDong: null, loaded: false, editing: null, direction: false
    });
  }
  const unit = locationUnit(cx);
  renderLocationDetails(cx, unit);
  try { initLoc3DScene(); } catch (error) { console.warn("Location map unavailable", error); }
  if (!locMap.map) {
    locEl("loc-geocode-status").textContent = "이 브라우저에서 3D 지도를 열 수 없습니다";
    locEl("loc-position-note").textContent = "아래 지도 링크에서 위치를 확인할 수 있습니다.";
    return;
  }
  if (changed) {
    changeLocationView(locMap.view);
  }
  const dongChanged = locMap.lastDong !== unit.dong;
  locMap.lastDong = unit.dong;
  if (locMap.loaded) {
    drawLocation();
    if (dongChanged && locMap.view === "3d" && locMap.selected) focusLocationUnit();
    else if (dongChanged && locMap.selected) locMap.map.easeTo({ center: locMap.selected.position, duration: 360 });
    else if (dongChanged) changeLocationView(locMap.view);
    return;
  }

  drawLocation();
  const requestId = ++locMap.requestId;
  const pack = await locationPack(cx);
  if (getActiveComplex().id !== cx.id || requestId !== locMap.requestId || locMap.loaded) return;
  Object.assign(locMap, { ...pack, loaded: true });
  renderLocationDetails(cx, locationUnit(cx));
  drawLocation();
  if (locMap.editing) return;
  if (locMap.selected && locMap.view === "3d") focusLocationUnit();
  else changeLocationView(locMap.view);
}

function locationToggleEdit(mode) {
  if (!locMap.map) return;
  locMap.editing = locMap.editing === mode ? null : mode;
  if (locMap.editing) {
    locMap.direction = false;
    changeLocationView("top", mode !== "line" && !!locMap.origin);
    if (mode === "line") locMap.map.easeTo({ center: locMap.selected.position, zoom: 19.4, pitch: 0, bearing: 0, duration: 420 });
    if (!locMap.origin && locMap.drag === "rotate") locEl("btn-loc-drag-mode").click();
  }
  drawLocation();
}

function bindLocEvents() {
  for (const [id, view] of [["btn-loc-3d", "3d"], ["btn-loc-top", "top"]]) {
    locEl(id).addEventListener("click", () => {
      locMap.editing = null;
      changeLocationView(view);
      drawLocation();
    });
  }
  locEl("btn-loc-focus").addEventListener("click", () => focusLocationUnit());
  locEl("btn-loc-direction").addEventListener("click", () => {
    locMap.editing = null;
    locMap.direction = !locMap.direction;
    if (locMap.direction) {
      changeLocationView("top", false);
      locMap.map.easeTo({ center: locMap.selected.position, zoom: 16.5, pitch: 0, bearing: 0, duration: 400 });
    }
    drawLocation();
  });
  locEl("btn-loc-calibrate").addEventListener("click", () => locationToggleEdit("line"));
  locEl("btn-loc-dong").addEventListener("click", () => locationToggleEdit("dong"));
  locEl("btn-loc-center").addEventListener("click", () => locationToggleEdit("center"));
  locEl("btn-loc-clear-dong").addEventListener("click", () => {
    const cx = getActiveComplex();
    if (!locationRemember(locationDongKey(cx, locationUnit(cx).dong), null)) return;
    locMap.editing = null;
    drawLocation();
    changeLocationView(locMap.view);
  });
  locEl("btn-loc-search").addEventListener("click", () => {
    const cx = getActiveComplex();
    if (!locationRemember(locationCenterKey(cx), null)) return;
    locMap.requests.delete(cx.id);
    locMap.complexId = null;
    renderPageLocation();
  });
  locEl("btn-loc-uncalibrate").addEventListener("click", () => {
    const cx = getActiveComplex();
    const unit = locationUnit(cx);
    const precise = locationBearingKey(cx, unit);
    const key = locationSavedValue(precise) ? precise : locationCalibrationKey(cx, unit);
    if (!locationRemember(key, null)) return;
    locMap.editing = null;
    renderLocationDetails(cx, locationUnit(cx));
    drawLocation();
    if (locMap.view === "3d") focusLocationUnit();
  });
  for (const [id, style] of [["btn-loc-style-vec", "vector"], ["btn-loc-style-sat", "satellite"]]) {
    locEl(id).addEventListener("click", () => {
      if (locMap.style === style || !locMap.map) return;
      locMap.style = style;
      locEl("btn-loc-style-vec").setAttribute("aria-pressed", String(style === "vector"));
      locEl("btn-loc-style-sat").setAttribute("aria-pressed", String(style === "satellite"));
      locMap.map.setStyle(style === "vector" ? LOCATION_VECTOR_STYLE : locationSatelliteStyle(), { diff: false });
    });
  }
  for (const [id, offset] of [["btn-loc-rot-left", -45], ["btn-loc-rot-right", 45], ["btn-loc-north", null]]) {
    locEl(id).addEventListener("click", () => {
      if (locMap.map) locMap.map.easeTo({ bearing: offset === null ? 0 : locMap.map.getBearing() + offset, duration: 350 });
    });
  }
  locEl("btn-loc-zoom-in").addEventListener("click", () => locMap.map?.zoomIn({ duration: 250 }));
  locEl("btn-loc-zoom-out").addEventListener("click", () => locMap.map?.zoomOut({ duration: 250 }));
  locEl("btn-loc-drag-mode").addEventListener("click", () => {
    if (!locMap.map) return;
    locMap.drag = locMap.drag === "rotate" ? "pan" : "rotate";
    const pan = locMap.drag === "pan";
    if (pan) locMap.map.dragPan.enable();
    else locMap.map.dragPan.disable();
    locEl("btn-loc-drag-mode").textContent = pan ? "손가락: 지도 이동" : "손가락: 360° 회전";
  });
  locEl("loc-floor-select").addEventListener("change", () => {
    const cx = getActiveComplex();
    const { dong, line } = locationUnit(cx);
    setLocationUnit(cx, dong, +locEl("loc-floor-select").value * 100 + line);
  });
  locEl("loc-unit-form").addEventListener("submit", event => {
    event.preventDefault();
    const dong = locationDongNumber(locEl("loc-dong-input").value);
    const ho = locationHouseNumber(locEl("loc-ho-input").value);
    if (!dong || !ho) {
      showToast("동과 호수를 입력해 주세요. 예: 201동 1505호");
      return;
    }
    setLocationUnit(getActiveComplex(), dong, ho);
  });
}
