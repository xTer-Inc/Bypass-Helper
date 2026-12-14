<div align="center">

<img src="./icon.png" alt="Bypass Helper logo" width="140" />

# 🛡️ Bypass Helper

**Extension hỗ trợ vượt link rút gọn thông minh dành cho Chrome, Edge, Brave, Cốc Cốc và các trình duyệt nhân Chromium.**

Phiên bản: **v1.0.0**

[![Facebook](https://img.shields.io/badge/Facebook-richardisme.us-1877F2?style=flat-square&logo=facebook&logoColor=white)](https://www.facebook.com/richardisme.us/)
[![GitHub](https://img.shields.io/badge/GitHub-xTer--Inc-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/xTer-Inc)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Manifest](https://img.shields.io/badge/manifest-v3-success?style=flat-square)

</div>

---

## ✨ Giới thiệu

**Bypass Helper** là một extension mã nguồn mở giúp bạn:

- 🕒 **Giữ bộ đếm thời gian luôn chạy** kể cả khi bạn chuyển sang tab khác (giải quyết vấn đề trình duyệt "ngủ đông" tab nền).
- 🧠 **Tự nhận diện** đâu là trang rút gọn link (link shortener) — **chỉ hoạt động trên các trang đó**, không can thiệp vào web thường.
- 🎯 **Tự động click** các nút "Continue / Get Link / Unlock / Skip".
- 🧩 **Tự động quét task** trên trang (countdown, form, captcha, nút ẩn…).
- 🖼️ **Hiển thị captcha** lên widget tròn nhỏ gọn ở góc phải màn hình để bạn tự giải, rồi extension tự nhập & xác nhận.
- 📜 **Tự động cuộn** lên đầu hoặc xuống cuối trang chỉ với 1 click.
- 📱 **Responsive**, hoạt động tốt cả trên desktop và các trình duyệt mobile có hỗ trợ extension (Kiwi, Firefox Mobile, Orion…).

---

## 🎨 Giao diện

- **Popup chính:** phong cách **Liquid Glass** (Apple-style) — nền kính mờ, chuyển sắc tím–hồng, viền sáng, đổ bóng mềm.
- **Floating widget:** một quả cầu nhỏ phát sáng ở góc phải-dưới, click để mở rộng. Hiển thị:
  - Link đích cần vượt.
  - Danh sách task đã nhận diện.
  - Captcha (ảnh / câu hỏi toán / iframe) để bạn giải.
  - Nút **Tiếp tục**, **Cuộn xuống**, **Lên đầu**, **Dừng**.
  - Version `v1.0.0` và liên kết **Facebook / GitHub**.

---

## ⚙️ Cách hoạt động (kỹ thuật)

Extension được thiết kế theo **Manifest V3** với kiến trúc 3 lớp:

| Thành phần | Vai trò |
| :--- | :--- |
| **Background (Service Worker)** | Điều phối message, quản lý trạng thái tab |
| **Content Script (isolated world)** | Nhận diện shortener, render widget, chạy task runner, xử lý captcha |
| **Injected Script (MAIN world)** | Can thiệp sâu vào timer / visibility / AudioContext của trang |

### 🧠 Cơ chế "giữ timer chạy" khi chuyển tab

Trình duyệt Chromium **throttle** timer (`setInterval` / `setTimeout`) ở tab nền xuống còn ~1 phút/lần, khiến bộ đếm ngược của trang chạy chậm gấp 60 lần. Extension giải quyết bằng 4 lớp bảo vệ:

1. **Override Visibility API** — `document.hidden = false`, `document.visibilityState = "visible"`.
2. **AudioContext silent** — tạo oscillator với volume ~0 nhưng đủ để Chrome coi tab là "audible", từ đó không throttle.
3. **Web Worker heartbeat** — vòng lặp riêng trong Worker giúp event loop của tab không bị đóng băng.
4. **Fallback rAF** — đảm bảo `requestAnimationFrame` vẫn được gọi.

### 🎯 Cơ chế nhận diện shortener

Chỉ khi **3/3 tiêu chí** sau đạt ngưỡng điểm cao, extension mới kích hoạt:

- Domain nằm trong **danh sách hơn 100 shortener phổ biến** (linkvertise, ouo.io, shrinke.me, gplinks, sub2unlock, work.ink, loot-link…).
- Đường dẫn URL khớp mẫu `/go/`, `/link/`, `/r/`, `/{id}`.
- HTML chứa **marker đặc trưng** (nút `continue-btn`, `get-link`, countdown, "Please wait…").

> ⚠️ **Trang web thường (Google, YouTube, Facebook, GitHub…) sẽ KHÔNG bị extension can thiệp.**

### 🖼️ Xử lý captcha

- **Captcha ảnh:** ảnh được hiển thị trên widget. Bạn tự đọc và nhập → extension tự điền vào form gốc & bấm submit.
- **Math captcha** (`3 + 5 = ?`): extension tự giải, bạn chỉ cần xác nhận.
- **reCAPTCHA / hCaptcha / Turnstile:** extension cuộn tới iframe và click mở để bạn giải trực tiếp trên trang.
- **Nếu sau khi nhập captcha mà trang yêu cầu giải thêm captcha khác**, extension sẽ hiển thị captcha mới lên widget và lặp lại quy trình.

---

## 📦 Cài đặt

### Bước 1 — Tải mã nguồn

```bash
git clone [https://github.com/xTer-Inc/BypassHelper.git](https://github.com/xTer-Inc/BypassHelper.git)
cd BypassHelper
