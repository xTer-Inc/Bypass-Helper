/* ==========================================================
 *  shorteners.js — Danh sách & mẫu nhận diện web rút gọn
 * ========================================================== */

var SHORTENER_DB = {
  domains: [
    "linkvertise.com", "linkvertise.net", "linkvertise.de",
    "adf.ly", "adfly.com", "sh.st", "shorte.st", "ouo.io", "ouo.press",
    "bc.vc", "soo.gd", "shrinke.me", "adfoc.us", "exe.io", "exeo.app",
    "sub2unlock.com", "sub2unlock.net", "sub2unlock.io", "sub2get.com",
    "boost.ink", "mboost.me", "yoshare.net", "gplinks.co", "gplinks.in",
    "tnlink.in", "tnshort.net", "droplink.co", "za.gl", "za.uy", "za.uy",
    "cpmlink.net", "clk.sh", "du-link.in", "cuty.io", "spaste.com",
    "rekonise.com", "social-unlock.com", "letsboost.net", "mdiskshortner.net",
    "loot-links.com", "loot-link.com", "lootlinks.co", "etlike.com",
    "ez4short.com", "breeze.link", "brfly.com", "vearnbux.com",
    "indianshortner.in", "tii.ai", "adshnk.com", "adsurl.in", "try2link.com",
    "birdurls.com", "link1s.com", "link1s.net", "megatravely.com",
    "taempro.xyz", "shrinkforearn.in", "shrinkforearn.xyz", "faucetpay.io",
    "work.ink", "workink.net", "loot-link.net", "socialwolvez.com",
    "urlshortx.com", "urlsopen.com", "urlsly.com", "earnlink.io",
    "clickscoin.com", "clickspay.net", "linkfly.io", "shortmoz.link",
    "tl.tc", "publica.la", "upfiles.com", "upfiles.app", "upfiles.pro",
    "spaste.com", "sfile.co", "linkpays.in", "shareus.io", "shrinke.me",
    "mplaystore.online", "onepiece.pw", "gdrivez.com", "shrinkme.io",
    "shrinkme.in", "shrinkme.app", "shrinkme.ink", "shrinkme.pro",
    "mega.nz", "ouo.io", "za.uy", "megaurl.in", "megaurl.io",
    "clicksfly.com", "cpmlink.net", "adrinolinks.in", "adrinolinks.com",
    "ser2.crazyblog.in", "srt.am", "surl.li", "shorturl.at",
    "fly.yt", "clck.ru", "rebrand.ly", "cutt.ly", "is.gd", "v.gd",
    "link.sbstck.com", "s.id", "t.ly", "shorturl.at"
  ],
  // Mẫu đường dẫn phổ biến của shortener
  pathPatterns: [
    /^\/[a-zA-Z0-9]{4,12}$/,
    /\/(?:link|go|bypass|redirect|out|r|s|url|get|view|watch|unlock|download|file)\//i,
    /\/(?:r|s|u|v|go|link|out)\/[a-zA-Z0-9]+/i
  ],
  // Dấu hiệu HTML đặc trưng của shortener
  htmlMarkers: [
    "linkvertise", "ouo.io", "shrinke.me", "shrinkme", "gplinks",
    "adf.ly", "shorte.st", "sub2unlock", "boost.ink", "mboost.me",
    "rekonise", "loot-link", "work.ink", "urlshort", "shortlink",
    "continue-btn", "get-link", "skip-ad", "skip_ad", "verify-btn"
  ]
};

var SHORTENER = SHORTENER_DB;
