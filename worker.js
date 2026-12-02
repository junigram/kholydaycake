// 정적 파일은 그대로 제공하고, /img?u=… 만 처리하는 이미지 중계
// 공유 이미지를 만들 때 호텔 사이트 사진을 캔버스에 그리려면 같은 도메인에서 받아야 해서 필요함.
// 남용을 막기 위해 index.html 안에 실제로 적힌 이미지 주소만 중계함.
let pageText = null;

function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "image/gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/img") return env.ASSETS.fetch(request);

    const target = url.searchParams.get("u") || "";
    if (!/^https:\/\//.test(target)) return new Response("bad request", { status: 400 });

    if (pageText === null) {
      const r = await env.ASSETS.fetch(new Request(new URL("/index.html", url)));
      pageText = await r.text();
    }
    if (!pageText.includes(target)) return new Response("not allowed", { status: 403 });

    const cache = caches.default;
    const key = new Request(url.toString());
    const hit = await cache.match(key);
    if (hit) return hit;

    const upstream = await fetch(target, {
      headers: { "User-Agent": "Mozilla/5.0", Accept: "image/*" },
      cf: { cacheTtl: 86400, cacheEverything: true },
    });
    if (!upstream.ok) return new Response("upstream error", { status: 502 });
    // 일부 호텔 서버는 사진을 application/octet-stream으로 보내므로 파일 앞부분으로 형식을 판별
    const buf = await upstream.arrayBuffer();
    const type = sniff(new Uint8Array(buf, 0, Math.min(12, buf.byteLength)));
    if (!type) return new Response("not an image", { status: 502 });

    const res = new Response(buf, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=604800",
        "Access-Control-Allow-Origin": "*",
      },
    });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
