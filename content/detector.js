/* ==========================================================
 *  detector.js — Nhận diện trang rút gọn (chỉ chạy trên đó)
 * ========================================================== */

var BH_DETECTOR = {
  isShortener: null,

  check() {
    if (this.isShortener !== null) return this.isShortener;

    const host = location.hostname.replace(/^www\./, "").toLowerCase();

    // 1) Domain match (bao gồm subdomain)
    if (SHORTENER.domains.some(d => host === d || host.endsWith("." + d))) {
      this.isShortener = true;
      BH_UTILS.log("Phát hiện shortener (domain):", host);
      return true;
    }

    // 2) Path pattern (nhưng phải có thêm dấu hiệu — tránh bắt nhầm site thường)
    const hasPathPattern = SHORTENER.pathPatterns.some(p => p.test(location.pathname));

    // 3) HTML markers (đọc sớm 100KB đầu)
    let html = "";
    try {
      html = (document.documentElement.outerHTML || "").slice(0, 150000).toLowerCase();
    } catch { /* noop */ }
    const hasMarker = SHORTENER.htmlMarkers.some(m => html.includes(m));

    // 4) Dấu hiệu timer / captcha
    const hasCountdown =
      !!document.querySelector('[class*="countdown"],[id*="countdown"],[class*="timer"],[id*="timer"]') ||
      /please wait|vui lòng đợi|continue in|in \d+ seconds/i.test(html);

    // 5) Có meta/rel liên quan shortener
    const meta = document.querySelector('meta[name="generator"],meta[property="og:site_name"]');
    const metaStr = meta ? (meta.content || "").toLowerCase() : "";
    const hasMeta = SHORTENER.htmlMarkers.some(m => metaStr.includes(m));

    const score = (hasPathPattern ? 1 : 0) + (hasMarker ? 2 : 0) + (hasCountdown ? 2 : 0) + (hasMeta ? 2 : 0);

    // Cần ít nhất 3 điểm để coi là shortener (tránh dương tính giả)
    this.isShortener = score >= 3;

    if (this.isShortener) {
      BH_UTILS.log("Phát hiện shortener (heuristic, score=" + score + "):", host);
    }
    return this.isShortener;
  }
};
