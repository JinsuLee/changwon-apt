/* School zones and assignments: Korea Educational Facilities Safety Institute.
 * Mapped site points: © OpenStreetMap contributors (ODbL).
 * https://www.openstreetmap.org/copyright */
const schoolView = { grade: "primary", data: null, request: null, version: 0,
  complexId: null, dong: "", selected: null, map: null, mapReady: false, markers: [], scene: null };
const SCHOOL_GRADES = { primary: "초등학교", middle: "중학교", high: "고등학교" };
const SCHOOL_COLORS = { apartment: "#1d4ed8", school: "#0f766e", peer: "#6d28d9" };

function schoolElement(id) {
  return document.getElementById(id);
}

function schoolNode(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function loadSchoolData() {
  if (schoolView.data) return Promise.resolve(schoolView.data);
  if (!schoolView.request) {
    schoolView.request = fetch("./data/changwon_schools.json?v=20261129-pins").then(response => {
      if (!response.ok) throw new Error("학구도 자료를 불러오지 못했습니다.");
      return response.json();
    }).then(data => {
      schoolView.data = data;
      return data;
    }).finally(() => { schoolView.request = null; });
  }
  return schoolView.request;
}

function schoolContains(geometry, point) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(([outer, ...holes]) => locationInside(point, outer) && !holes.some(ring => locationInside(point, ring)));
}

function schoolAptFor(data, cx) {
  if (Object.hasOwn(data.apartments, cx.id)) return data.apartments[cx.id];
  const catalog = locationCatalog(cx);
  const key = catalog && Object.keys(LOCATION_COMPLEX_MAPS).find(id => LOCATION_COMPLEX_MAPS[id] === catalog);
  return data.apartments[key];
}

function schoolZoneIds(data, apt, position) {
  const { grade, dong } = schoolView;
  if (apt) return apt.dongZones[dong]?.[grade] || apt.zones[grade];
  if (!position) return [];
  return Object.entries(data.zones).filter(([, z]) => z.grade === grade && schoolContains(z.geometry, position))
    .map(([id]) => id);
}

function schoolMetres(a, b) {
  const radians = degrees => degrees * Math.PI / 180;
  const latitude = radians(b[1] - a[1]);
  const longitude = radians(b[0] - a[0]);
  const h = Math.sin(latitude / 2) ** 2 +
    Math.cos(radians(a[1])) * Math.cos(radians(b[1])) * Math.sin(longitude / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

function schoolDistance(metres) {
  if (!Number.isFinite(metres)) return "거리 미확인";
  return metres < 1000 ? `${Math.round(metres).toLocaleString()}m` : `${(metres / 1000).toFixed(2)}km`;
}

function schoolDongOptions(apt) {
  const select = schoolElement("school-dong");
  const dongs = Object.keys(apt?.dongZones || {});
  const base = new Option("단지 전체", "");
  select.replaceChildren(base, ...dongs.map(dong => new Option(`${dong}동`, dong)));
  if (!dongs.includes(schoolView.dong)) schoolView.dong = "";
  select.value = schoolView.dong;
  schoolElement("school-dong-label").classList.toggle("hidden", dongs.length === 0);
}

function schoolMarker(kind, point, title, action) {
  const node = schoolNode(action ? "button" : "span", "", "school-marker");
  node.dataset.schoolMarker = kind;
  node.style.backgroundColor = SCHOOL_COLORS[kind];
  node.title = title;
  node.setAttribute("aria-label", title);
  if (action) {
    node.type = "button";
    node.addEventListener("click", action);
  }
  schoolView.markers.push(new maplibregl.Marker({ element: node }).setLngLat(point).addTo(schoolView.map));
}

function drawSchoolMap() {
  const { map, scene } = schoolView;
  if (!map || !scene || !schoolView.mapReady) return;
  for (const mark of schoolView.markers) mark.remove();
  schoolView.markers = [];

  const zones = scene.zones.map(zone => ({ type: "Feature", geometry: zone.geometry, properties: {} }));
  const route = scene.position && scene.school?.position ? [
    locFeature("LineString", [scene.position, scene.school.position])
  ] : [];
  for (const [id, collection, layers] of [
    ["school-zones", locCollection(zones), [
      { id: "school-zone-fill", type: "fill", paint: { "fill-color": "#0f766e", "fill-opacity": 0.13 } },
      { id: "school-zone-edge", type: "line", paint: { "line-color": "#0f766e", "line-width": 1.2, "line-opacity": 0.7 } }
    ]],
    ["school-distance", locCollection(route), [
      { id: "school-distance-line", type: "line", paint: { "line-color": "#1d4ed8", "line-width": 3, "line-dasharray": [2, 1.5] } }
    ]]
  ]) {
    if (map.getSource(id)) map.getSource(id).setData(collection);
    else {
      map.addSource(id, { type: "geojson", data: collection });
      for (const layer of layers) map.addLayer({ ...layer, source: id });
    }
  }
  for (const peer of scene.peers) schoolMarker("peer", peer.position, peer.name, () => chooseSchoolPeer(peer.id));
  if (scene.position) schoolMarker("apartment", scene.position, scene.name);
  if (scene.school?.position) schoolMarker("school", scene.school.position, scene.school.name);
  const points = [scene.position, scene.school?.position, ...scene.peers.map(peer => peer.position)].filter(Boolean);
  if (points.length > 1) {
    const bounds = new maplibregl.LngLatBounds();
    for (const point of points) bounds.extend(point);
    map.fitBounds(bounds, { padding: 34, maxZoom: 16.8, duration: 0 });
  } else {
    map.jumpTo({ center: points[0] || LOCATION_CITY_CENTER, zoom: points.length ? 16 : 12.5 });
  }
}

function showSchoolMap(scene) {
  schoolView.scene = scene;
  if (typeof maplibregl === "undefined") return;
  try {
    if (!schoolView.map) {
      schoolView.map = new maplibregl.Map({
        container: "school-map", style: LOCATION_VECTOR_STYLE,
        center: scene.position || LOCATION_CITY_CENTER, zoom: 14, pitch: 0
      });
      schoolView.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      schoolView.map.on("load", () => {
        schoolView.mapReady = true;
        drawSchoolMap();
      });
    }
    schoolView.map.resize();
    drawSchoolMap();
  } catch {
    schoolElement("school-status").textContent += " 지도 화면을 열 수 없습니다.";
  }
}

function chooseSchoolPeer(id) {
  const selector = schoolElement("complex-selector");
  if (!Array.from(selector.options).some(option => option.value === id)) return;
  selector.value = id;
  selector.dispatchEvent(new Event("change"));
}

function schoolZoneLabel(zones, grade) {
  if (!zones.length) return "배정 정보 미확인";
  if (grade === "primary") {
    if (zones.length > 1) return "동별 초등학교 통학구역";
    return zones[0].kind !== "0" ? "초등학교 공동통학구역" : "초등학교 통학구역";
  }
  return grade === "middle" ? "중학교 학교군·중학구" : "고등학교 학교군";
}

function renderSchoolResults(data, cx, position, zoneIds) {
  const zones = zoneIds.map(id => data.zones[id]).filter(Boolean);
  const schools = [...new Set(zones.flatMap(zone => zone.schools))].map(id => {
    const school = data.schools[id];
    const point = school.mapPosition || school.position;
    return { ...school, id, position: point, distance: position && point ? schoolMetres(position, point) : Infinity };
  }).sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name, "ko"));
  const selected = schools.find(school => school.id === schoolView.selected) || schools[0];
  schoolView.selected = selected?.id || null;
  const matchedZones = selected ? zoneIds.filter(id => data.zones[id]?.schools.includes(selected.id)) : [];
  const selectedApt = schoolAptFor(data, cx);
  const peers = !selected ? [] : Object.values(state.complexes).flatMap(other => {
    if (other.id === cx.id || !isSelectableComplex(other)) return [];
    const apt = schoolAptFor(data, other);
    if (apt && apt === selectedApt) return [];
    const otherPosition = apt?.mapPosition || apt?.position || other.mapPosition;
    if (!locationPointValid(otherPosition)) return [];
    const groups = apt ? apt.zones[schoolView.grade] : schoolZoneIds(data, null, otherPosition);
    const match = schoolView.grade === "primary"
      ? groups.some(zone => data.zones[zone]?.schools.includes(selected.id))
      : groups.some(zone => matchedZones.includes(zone));
    return match ? [{ id: other.id, position: otherPosition, name: other.name }] : [];
  }).sort((a, b) => schoolMetres(position, a.position) - schoolMetres(position, b.position));

  schoolElement("school-status").textContent = !position
    ? "단지 위치 미확인 · 4번 탭에서 단지 위치를 지정한 뒤 확인하세요."
    : !zones.length ? "이 위치의 배정권을 공개 학구도에서 확인할 수 없습니다."
      : schoolView.grade !== "primary" ? "학교군에 속한 배정 후보 학교입니다. 최종 배정은 진학 요강을 따릅니다."
        : "공개 통학구역 지도의 위치 기준입니다. 공동통학구역과 주소별 예외는 공고를 확인하세요.";
  schoolElement("school-zone-title").textContent = schoolZoneLabel(zones, schoolView.grade);
  schoolElement("school-zone-detail").textContent = [...new Set(zones.map(zone => zone.name))].join(" · ");
  schoolElement("school-source-date").textContent = `학구도 ${data.zoneDate} · 학교 위치 ${data.schoolDate} 기준`;
  schoolElement("school-list").replaceChildren(...schools.map(school => {
    const row = schoolNode("li", "", "rounded-xl border border-slate-200 p-2.5");
    const button = schoolNode("button", school.name, "school-option");
    button.type = "button";
    button.setAttribute("aria-pressed", String(school.id === schoolView.selected));
    button.addEventListener("click", () => {
      schoolView.selected = school.id;
      renderSchoolResults(data, cx, position, zoneIds);
    });
    const basis = school.mapPositionBasis === "campus" ? "교내 기준점"
      : school.mapPositionBasis === "mapped-school" ? "지도 등록 위치" : "공공자료 좌표";
    const details = [school.kind, school.address, `${basis}까지 직선 ${schoolDistance(school.distance)}`]
      .filter(Boolean).join(" · ");
    row.append(button, schoolNode("p", details, "mt-1 text-xs text-slate-600"));
    return row;
  }));

  schoolElement("school-peer-title").textContent = schoolView.grade === "primary" ? "같은 초등학교 배정권 아파트" : "같은 학교군 아파트";
  schoolElement("school-peer-note").textContent = selected
    ? `좌표가 확인된 등록 단지 중 ${peers.length}곳` : "";
  schoolElement("school-peers").replaceChildren(...peers.map(peer => {
    const row = schoolNode("li", "", "rounded-xl border border-slate-200 p-2.5");
    const button = schoolNode("button", peer.name, "school-option");
    button.type = "button";
    button.addEventListener("click", () => chooseSchoolPeer(peer.id));
    row.append(button, schoolNode("p", selected.position ? `학교까지 직선 ${schoolDistance(schoolMetres(peer.position, selected.position))}` : "",
      "mt-1 text-xs text-slate-600"));
    return row;
  }));
  showSchoolMap({ position, zones, peers, school: selected, name: cx.name });
}

async function renderSchoolPage() {
  const cx = getActiveComplex();
  const version = ++schoolView.version;
  if (schoolView.complexId !== cx.id) {
    schoolView.complexId = cx.id;
    schoolView.dong = "";
    schoolView.selected = null;
  }
  schoolElement("school-title").textContent = `${cx.name} 학군`;
  schoolElement("school-address").textContent = locationCatalog(cx)?.address || cx.roadAddr || cx.address;
  schoolElement("school-status").textContent = "학구도 불러오는 중";
  for (const id of ["school-list", "school-peers"]) schoolElement(id).replaceChildren();
  for (const id of ["school-zone-detail", "school-peer-note"]) schoolElement(id).textContent = "";
  document.querySelectorAll("[data-school-grade]").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.schoolGrade === schoolView.grade)));
  try {
    const data = await loadSchoolData();
    const apt = schoolAptFor(data, cx);
    const pack = apt ? null : await locationPack(cx);
    if (version !== schoolView.version || state.activePage !== "school") return;
    schoolDongOptions(apt);
    const ring = schoolView.dong && locationCatalog(cx)?.buildings[schoolView.dong]?.ring;
    const position = apt?.dongPositions?.[schoolView.dong] || (ring
      ? locationRingInfo(ring).center
      : apt?.mapPosition || apt?.position || pack?.origin);
    renderSchoolResults(data, cx, position, schoolZoneIds(data, apt, position));
  } catch (error) {
    if (version === schoolView.version && state.activePage === "school") {
      schoolElement("school-status").textContent = "학구도 자료를 불러오지 못했습니다. 학군 탭을 다시 열어 주세요.";
      console.warn("School map unavailable", error);
    }
  }
}

function bindSchoolEvents() {
  document.querySelectorAll("[data-school-grade]").forEach(button => button.addEventListener("click", () => {
    schoolView.grade = button.dataset.schoolGrade;
    schoolView.selected = null;
    renderSchoolPage();
  }));
  schoolElement("school-dong").addEventListener("change", event => {
    schoolView.dong = event.target.value;
    schoolView.selected = null;
    renderSchoolPage();
  });
}
