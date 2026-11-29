/* 4. 위치·3D 지도 — MapLibre handles basemaps and depth in one map. */
const LOCATION_VECTOR_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const LOCATION_CITY_CENTER = [128.681, 35.228];
const LOCATION_CENTERS = {
  thesharp1: [128.7001, 35.2081], thesharp2: [128.6986, 35.2094], thesharp3: [128.6970, 35.21025],
  xi: [128.694373, 35.2104905], prugio: [128.6910522, 35.2091247], hanwha: [128.693426, 35.209129],
  unicity1: [128.62550, 35.25393], unicity2: [128.62663, 35.25647],
  unicity3: [128.63095, 35.25666], unicity4: [128.63149, 35.25437], atium: [128.64114, 35.23576]
};
const locMap = {
  map: null, complexId: null, origin: null, buildings: {}, selected: null,
  style: "vector", view: "3d", drag: "rotate", labels: [], requests: new Map(),
  direction: false, editing: null, loaded: false, lastDong: null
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

function locationUnit(cx) {
  const dong = cx.buildings[state.selectedDong] ? String(state.selectedDong) : Object.keys(cx.buildings)[0];
  const building = cx.buildings[dong];
  const { floor, line, normalizedHo } = parseHo(state.selectedHo, building.maxFloor);
  return { dong, building, floor, line, ho: normalizedHo, info: building.lines[line] || building.lines[1] };
}

function setLocationUnit(cx, dong, floor, line) {
  locMap.editing = null;
  state.selectedDong = dong;
  state.selectedHo = parseHo(floor * 100 + line, cx.buildings[dong].maxFloor).normalizedHo;
  syncFormInputs();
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
      return { edge, t: unit.line / 5, score: align * 3 + Math.min(1, edge.length / 38) };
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
    bearing: (Math.atan2(edge.nx, edge.ny) * 180 / Math.PI + 540) % 360
  };
}

function locationCalibrationKey(cx, unit) {
  return `location-line-v1:${cx.id}:${unit.dong}:${unit.line}`;
}

function locationCalibration(cx, unit) {
  try {
    const value = JSON.parse(localStorage.getItem(locationCalibrationKey(cx, unit)));
    return Array.isArray(value) && value.length === 2 && value.every(Number.isFinite) ? value : null;
  } catch {
    return null;
  }
}

async function locationJSON(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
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
    const match = value.match(/(?:^|\D)(\d{2,4})\s*동(?:$|\D)/) || value.match(/^(\d{2,4})$/);
    if (match) return match[1];
  }
  if (["apartments", "residential"].includes(tags.building)) {
    return String(tags["addr:housenumber"] || "").trim().match(/^\d{3,4}$/)?.[0];
  }
  return undefined;
}

async function getLocationOrigin(cx) {
  if (LOCATION_CENTERS[cx.id]) return LOCATION_CENTERS[cx.id];
  for (const text of [`${cx.name} 창원`, cx.roadAddr].filter(Boolean)) {
    const q = new URLSearchParams({
      q: text, format: "jsonv2", limit: "1", countrycodes: "kr",
      viewbox: "128.52,35.34,128.78,35.14", bounded: "1", "accept-language": "ko"
    });
    const result = await locationJSON(`https://nominatim.openstreetmap.org/search?${q}`);
    const place = result?.[0];
    if (place && Number.isFinite(+place.lon) && Number.isFinite(+place.lat)) return [+place.lon, +place.lat];
  }
  return null;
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
  const normalize = text => String(text || "").replace(/창원|아파트|\s/g, "");
  const complexNames = [cx.name, cx.shortName].map(normalize).filter(Boolean);
  const geometry = element => (element.geometry || []).map(p => [p.lon, p.lat]);
  const namesComplex = tags => [tags.name, tags["name:ko"], tags["addr:housename"]].map(normalize)
    .some(name => complexNames.some(complexName => name.includes(complexName)));
  const boundaries = elements.filter(e => e.tags?.landuse === "residential" && namesComplex(e.tags)).map(geometry);
  const matches = {};
  const duplicate = new Set();
  for (const element of elements) {
    const tags = element.tags || {};
    const dong = tags.building && locationMapDong(tags);
    if (!dong || !Object.hasOwn(cx.buildings, dong)) continue;
    const ring = geometry(element);
    if (ring.length < 4 || ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) continue;
    const center = locationRingInfo(ring).center;
    if (!namesComplex(tags) && !boundaries.some(boundary => locationInside(center, boundary))) continue;
    const levels = Number(tags["building:levels"]);
    const height = Number(String(tags.height || "").replace(/\s*m$/, ""));
    if ((levels > 0 && levels < 4) || (height > 0 && height < 10)) continue;
    if (matches[dong]) duplicate.add(dong);
    matches[dong] = { ring, height };
  }
  duplicate.forEach(dong => delete matches[dong]);
  return matches;
}

function locationPack(cx) {
  if (!locMap.requests.has(cx.id)) {
    const footprints = LOCATION_FOOTPRINTS[cx.id];
    const request = (async () => {
      const origin = await getLocationOrigin(cx);
      if (!origin) return { origin, buildings: {} };
      const buildings = footprints
        ? Object.fromEntries(Object.entries(footprints).map(([dong, ring]) => [dong, { ring }]))
        : await fetchLocationDongs(cx, origin);
      return { origin, buildings };
    })();
    locMap.requests.set(cx.id, request);
  }
  return locMap.requests.get(cx.id);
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
  for (const id of ["buildings", "windows", "unit", "direction"]) {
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
  for (const [dong, data] of Object.entries(locMap.buildings)) {
    const building = cx.buildings[dong];
    const isSelected = unit.dong === dong;
    const shape = locationRingInfo(data.ring);
    const height = data.height > 10 ? data.height : building.maxFloor * 3.05;
    const level = height / building.maxFloor;
    structures.push(locFeature("Polygon", [data.ring], { base: 0, top: height, selected: isSelected }));
    const facadeRibbons = shape.edges.filter(edge => edge.length > 3)
      .map(edge => [locationFacadeRibbon(shape, edge, 0.06, 0.94, -0.16, 0.35)]);
    for (let f = 0; f < building.maxFloor; f++) {
      windows.push(locFeature("MultiPolygon", facadeRibbons, { base: (f + 0.30) * level, top: (f + 0.81) * level }));
    }
    if (!isSelected) {
      locationLabel(shape.center, height + 1, `${building.name} · ${building.maxFloor}층`, false,
        () => setLocationUnit(cx, dong, unit.floor, unit.line));
      continue;
    }
    const calibrated = locationCalibration(cx, unit);
    const facade = locationFacade(shape, unit, calibrated);
    const position = facade?.position || shape.center;
    const elevation = facade ? (unit.floor - 0.46) * level : height + 1;
    locMap.selected = { facade, position, elevation, calibrated, footprint: data.ring };
    if (facade) {
      highlights.push(locFeature("Polygon", [facade.ring], { base: (unit.floor - 0.92) * level, top: (unit.floor - 0.08) * level }));
    }
    locationLabel(position, elevation, `${building.name} ${unit.ho}호 · ${unit.floor}층${facade && !calibrated ? " · 추정" : ""}`,
      true, () => focusLocationUnit());
    if (locMap.direction && facade && Number.isFinite(+unit.info?.azimuth)) {
      const az = unit.info.azimuth * Math.PI / 180;
      const [x, y] = shape.toMeters(position);
      const end = shape.fromMeters([x + 220 * Math.sin(az), y + 220 * Math.cos(az)]);
      directions.push(locFeature("LineString", [position, end]));
    }
  }
  const dataSets = { buildings: structures, windows, unit: highlights, direction: directions };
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
  if (locMap.loaded && !locMap.origin) message = "단지 주소 위치를 찾지 못했습니다";
  if (locMap.loaded && locMap.origin && !selected) message = `${unit.building.name}의 지도상 위치 미확인`;
  if (selected) {
    message = selected.calibrated ? "사용자 지정 호라인 · 높이는 추정"
      : selected.facade ? "동 위치 확인 · 호라인 및 높이 추정" : "동 위치 확인 · 호라인 미확인";
  }
  if (locMap.editing) message = `${unit.building.name} ${unit.line}호라인의 창가 쪽 외벽을 지도에서 선택하세요`;
  locEl("loc-geocode-status").textContent = message;
  locEl("loc-position-note").textContent = message;
  locEl("btn-loc-focus").disabled = !selected;
  locEl("btn-loc-direction").disabled = !selected?.facade || !Number.isFinite(+unit.info?.azimuth);
  locEl("btn-loc-calibrate").disabled = !selected;
  locEl("btn-loc-calibrate").textContent = locMap.editing ? "위치 지정 취소" : "호라인 위치 지정";
  locEl("btn-loc-uncalibrate").hidden = !selected?.calibrated;
  locEl("btn-loc-direction").setAttribute("aria-pressed", String(locMap.direction));
}

function changeLocationView(view, move = true) {
  locMap.view = view;
  locEl("btn-loc-3d").setAttribute("aria-pressed", String(view === "3d"));
  locEl("btn-loc-top").setAttribute("aria-pressed", String(view === "top"));
  if (!move || !locMap.map) return;
  locMap.map.easeTo({
    center: locMap.origin || LOCATION_CITY_CENTER, zoom: locMap.origin ? 17.25 : 13.5,
    pitch: view === "top" ? 0 : 53, bearing: 0, duration: 400
  });
}

function focusLocationUnit(duration = 500) {
  const { selected, map } = locMap;
  if (!selected || !map) return;
  locMap.editing = null;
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
  const ring = locMap.selected.footprint;
  const shape = locationRingInfo(ring);
  const [dx, dy] = shape.toMeters(position);
  if (!locationInside(position, ring)) {
    const facade = locationFacade(shape, unit, position);
    const [x, y] = shape.toMeters(facade.position);
    if (Math.hypot(x - dx, y - dy) > 4) {
      showToast(`${unit.building.name}의 외벽 근처를 선택해 주세요.`);
      return;
    }
  }
  try {
    localStorage.setItem(locationCalibrationKey(cx, unit), JSON.stringify(position));
  } catch {
    showToast("브라우저에 호라인 위치를 저장할 수 없습니다.");
    return;
  }
  locMap.editing = null;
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
  const { building, dong, floor, line, ho, info } = unit;
  locEl("loc-unit-badge").textContent = `${building.name} ${ho}호 (${floor}층)`;
  locEl("loc-dir-badge").textContent = info ? `${info.dir} · ${info.bay} ${info.layout}` : "향 미등록";
  locEl("loc-parking-badge").textContent = `세대당 주차 ${cx.parking || "미등록"}`;
  locEl("loc-complex-title").textContent = `${cx.name} · 3D 위치 지도`;
  locEl("loc-complex-addr").textContent = cx.address;

  const pills = locEl("loc-dong-pills");
  pills.replaceChildren(...Object.entries(cx.buildings).map(([key, b]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "location-dong";
    button.dataset.locDong = key;
    button.setAttribute("aria-pressed", String(key === dong));
    button.textContent = b.name;
    button.addEventListener("click", () => setLocationUnit(cx, key, floor, line));
    return button;
  }));
  const floorSelect = locEl("loc-floor-select");
  floorSelect.replaceChildren(...Array.from({ length: building.maxFloor }, (_, i) => {
    const f = building.maxFloor - i;
    return new Option(`${f}층`, f, false, f === floor);
  }));
  const lineSelect = locEl("loc-line-select");
  lineSelect.replaceChildren(...Object.keys(building.lines).map(l => new Option(`${l}호라인`, l, false, +l === line)));

  locEl("loc-analysis-unit").textContent = `${building.name} ${ho}호`;
  locEl("loc-analysis-floor").textContent = `${floor}층 / 최고 ${building.maxFloor}층`;
  locEl("loc-analysis-line").textContent = info ? `${line}호라인 · ${info.dir}` : `${line}호라인`;
  const infoItems = GAEUM_INFO_PRESETS[cx.id] || [{ tag: cx.district || "창원", name: cx.address,
    desc: `${cx.totalUnits}세대 · ${cx.dongCount}개동 · ${cx.moveIn}` }];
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

  const query = encodeURIComponent(`${cx.name} ${building.name}`);
  locEl("loc-naver-map-link").href = `https://map.naver.com/p/search/${query}`;
  locEl("loc-kakao-map-link").href = `https://map.kakao.com/?q=${query}`;
}

async function renderPageLocation() {
  const cx = getActiveComplex();
  const unit = locationUnit(cx);
  renderLocationDetails(cx, unit);
  try { initLoc3DScene(); } catch (error) { console.warn("Location map unavailable", error); }
  if (!locMap.map) {
    locEl("loc-geocode-status").textContent = "이 브라우저에서 3D 지도를 열 수 없습니다";
    for (const id of ["btn-loc-focus", "btn-loc-direction", "btn-loc-calibrate"]) locEl(id).disabled = true;
    return;
  }

  const changed = locMap.complexId !== cx.id;
  if (changed) {
    Object.assign(locMap, {
      complexId: cx.id, origin: LOCATION_CENTERS[cx.id] || null, buildings: {},
      lastDong: null, loaded: false, editing: null, direction: false
    });
    changeLocationView(locMap.view);
  }
  const dongChanged = locMap.lastDong !== unit.dong;
  locMap.lastDong = unit.dong;
  drawLocation();
  if (locMap.loaded) {
    if (dongChanged && locMap.view === "3d") focusLocationUnit();
    return;
  }

  const pack = await locationPack(cx);
  if (locMap.complexId !== cx.id || getActiveComplex().id !== cx.id || locMap.loaded) return;
  Object.assign(locMap, { ...pack, loaded: true });
  drawLocation();
  if (locMap.selected && locMap.view === "3d") focusLocationUnit();
  else changeLocationView(locMap.view);
}

function bindLocEvents() {
  for (const [id, view] of [["btn-loc-3d", "3d"], ["btn-loc-top", "top"]]) {
    locEl(id).addEventListener("click", () => {
      locMap.editing = null;
      changeLocationView(view);
      updateLocationStatus();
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
  locEl("btn-loc-calibrate").addEventListener("click", () => {
    locMap.editing = locMap.editing ? null : true;
    if (locMap.editing) {
      changeLocationView("top", false);
      locMap.map.easeTo({ center: locMap.selected.position, zoom: 19.4, pitch: 0, bearing: 0, duration: 420 });
    }
    updateLocationStatus();
  });
  locEl("btn-loc-uncalibrate").addEventListener("click", () => {
    const cx = getActiveComplex();
    localStorage.removeItem(locationCalibrationKey(cx, locationUnit(cx)));
    locMap.editing = null;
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
  for (const id of ["loc-floor-select", "loc-line-select"]) {
    locEl(id).addEventListener("change", () => {
      const cx = getActiveComplex();
      const { dong } = locationUnit(cx);
      setLocationUnit(cx, dong, +locEl("loc-floor-select").value, +locEl("loc-line-select").value);
    });
  }
}
