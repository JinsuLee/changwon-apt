// A sharing ID carries a copy of the list so it can be opened on another device.
const FavoriteShare = (() => {
  const maxBytes = 1024 * 1024;
  const maxIdLength = Math.ceil(maxBytes * 4 / 3) + 8;
  const maxRows = 500;
  const invalid = () => new Error("공유 ID를 처음부터 끝까지 복사해 붙여넣어 주세요.");
  const key = item => [item.complexId, item.dong, Number(item.ho)].join(":");

  function normalize(snapshot) {
    if (!Array.isArray(snapshot?.listings) || !snapshot.listings.length || snapshot.listings.length > maxRows ||
        !Array.isArray(snapshot.complexes) || snapshot.complexes.length > maxRows) throw invalid();
    const listings = snapshot.listings.map(item => {
      if (!item || typeof item.complexId !== "string" || !/^[a-z0-9_-]{1,80}$/i.test(item.complexId) ||
          ["constructor", "prototype", "__proto__"].includes(item.complexId) || !/^[1-9]\d{0,3}$/.test(item.dong) ||
          !Number.isInteger(item.ho) || item.ho < 101 || item.ho > 9999 || item.ho % 100 === 0 ||
          !["매매", "전세", "월세"].includes(item.deal) || !Number.isFinite(item.price) || item.price <= 0 ||
          (item.agentPrice != null && (!Number.isFinite(item.agentPrice) || item.agentPrice < 0)) ||
          typeof item.memo !== "string" || typeof item.agency !== "string" || !Array.isArray(item.tags)) throw invalid();
      return {
        complexId: item.complexId, dong: String(item.dong), ho: item.ho, deal: item.deal, price: item.price,
        agentPrice: item.agentPrice ?? item.price, memo: item.memo, agency: item.agency,
        tags: item.tags.filter(tag => typeof tag === "string"),
        rating: Number.isInteger(item.rating) && item.rating >= 0 && item.rating <= 5 ? item.rating : 0,
        createdAt: typeof item.createdAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.createdAt) ? item.createdAt : "",
        rank: Number.isInteger(item.rank) && item.rank > 0 && item.rank <= maxRows ? item.rank : undefined
      };
    });
    const complexes = snapshot.complexes.map(cx => {
      if (!cx || !/^cx-\d{1,16}$/.test(cx.id) || !listings.some(item => item.complexId === cx.id) ||
          typeof cx.name !== "string" || !cx.name.trim() || typeof cx.address !== "string" ||
          typeof cx.moveIn !== "string" || typeof cx.parking !== "string" ||
          !Number.isInteger(cx.totalUnits) || cx.totalUnits < 0) throw invalid();
      return { id: cx.id, name: cx.name, address: cx.address, moveIn: cx.moveIn, parking: cx.parking, totalUnits: cx.totalUnits };
    });
    return { listings, complexes };
  }

  async function boundedBytes(stream) {
    const reader = stream.getReader();
    let size = 0;
    const chunks = [];
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          throw new Error("공유 ID 용량이 너무 큽니다.");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return bytes;
  }

  async function encode(snapshot) {
    const raw = new TextEncoder().encode(JSON.stringify(normalize(snapshot)));
    if (raw.length > maxBytes) throw new Error("관심 매물 용량이 너무 큽니다.");
    const gzip = typeof CompressionStream === "function";
    const bytes = gzip ? await boundedBytes(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))) : raw;
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 16384) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
    }
    return (gzip ? "CW1G." : "CW1J.") + btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  async function decode(value) {
    const id = value.trim();
    if (id.length > maxIdLength || !/^CW1[GJ]\.[\w-]+$/.test(id)) throw invalid();
    if (id[3] === "G" && typeof DecompressionStream !== "function") {
      throw new Error("이 공유 ID는 최신 브라우저에서 열어 주세요.");
    }
    try {
      const raw = Uint8Array.from(atob(id.slice(5).replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
      const bytes = id[3] === "G" ? await boundedBytes(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))) : raw;
      return normalize(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
    } catch {
      throw invalid();
    }
  }

  function merge(existing, incoming, makeId) {
    const items = new Map(existing.map(item => [key(item), item]));
    const imported = new Set(incoming.map(key));
    for (const item of incoming) {
      const itemKey = key(item);
      items.set(itemKey, { ...item, id: items.get(itemKey)?.id || makeId() });
    }
    const ranked = [...items.values()].filter(item => item.rank > 0).sort((a, b) =>
      Number(imported.has(key(b))) - Number(imported.has(key(a))) || a.rank - b.rank);
    const ranks = new Map(ranked.map((item, index) => [key(item), index + 1]));
    return [...items.values()].map(item => ({ ...item, rank: ranks.get(key(item)) }));
  }

  return { encode, decode, merge, maxIdLength };
})();
