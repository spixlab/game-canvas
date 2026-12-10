# Ảnh trong thư mục assets

Toàn bộ giao diện được vẽ trong canvas. Đường dẫn của **mọi ảnh** khai báo trong file
`config.json` (ở thư mục gốc của game), code không ghi cứng đường dẫn nào.

```json
{
  "player": {
    "id": "...", "username": "...", "name": "...", "level": 1, "avatar": "...", "gold": 10000, "diamond": 1250,
    "items": { "shield": 3, "antiTheft": 2, "raid": 5, "steal": 4 },
    "itemLimits": { "shield": 5, "antiTheft": 5, "raid": 10, "steal": 10 }
  },
  "assets": {
    "ui":        { "menuButton": "...", "goldCoin": "...", "goldFrame": "...", "goldAdd": "...",
                   "diamondCoin": "...", "diamondFrame": "...", "diamondAdd": "...", "shakeHint": "...", "itemAdd": "...",
                   "pageBack": "..." },
    "items":     { "shield": "...", "antiTheft": "...", "raid": "...", "steal": "..." },
    "menuIcons": { "btn_menu_gifts": "...", "btn_menu_rules": "...", "btn_menu_vibrate": "..." }
  },
  "gifts": [
    { "id": "candy",  "name": "Kẹo ngọt",     "rarity": "common", "weight": 11, "gold": 100, "image": "assets/gift-candy.svg" },
    { "id": "shield", "name": "Khiên bảo vệ", "rarity": "rare",   "weight": 6,  "gold": 400, "item": "shield", "count": 1,
      "image": "assets/item-shield.svg" },
    ... (19 quà, xem bảng bên dưới)
  ],
  "pages":   [ { "id": "page_home", "title": "Trang chủ" }, { "id": "page_spin", "title": "Vòng quay" }, ... ],
  "popups":  [ { "id": "popup_menu", "title": "Menu" }, { "id": "popup_event", "title": "Sự kiện", "style": "default" }, ... ],
  "popupStyles": {
    "default": { "image": "assets/popup-default.svg", "dim": 0.6,
                 "title": { "x": 540, "y": 560, "size": 64, "w": 500, "color": "#ffffff" },
                 "close": { "image": "assets/popup-close.svg", "x": 975, "y": 565, "size": 120 },
                 "content": { "x": 150, "y": 690, "w": 780, "h": 690 } }
  },
  "buttons": [ { "id": "btn_menu", "action": { "type": "popup", "id": "popup_menu" } },
               { "id": "btn_gold_add", "action": null }, ... ],
  "sideButtons": {
    "visible": 6,
    "marketing": {
      "side": "left",
      "types": ["countdown", "icon"],
      "buttons": [ { "id": "btn_event", "label": "Sự kiện", "type": "countdown", "endDate": "2027-01-15T23:59:59+07:00",
                     "icon": "assets/side-event.svg", "action": { "type": "popup", "id": "popup_event" } },
                   { "id": "btn_invite", "label": "Mời bạn", "type": "icon", "endDate": null, "icon": "assets/side-invite.svg",
                     "action": { "type": "popup", "id": "popup_invite" } }, ... ]
    },
    "miniGames": {
      "side": "right",
      "buttons": [ { "id": "btn_spin", "label": "Vòng quay", "type": "countdown", "endDate": "2026-12-20T23:59:59+07:00",
                     "icon": "assets/side-spin.svg", "gift": "lollipop", "action": { "type": "page", "id": "page_spin" } },
                   { "id": "btn_dice", "label": "Xúc xắc", "type": "icon", "endDate": null, ... }, ... ]
    }
  },
  "goldFrameSlice": 17,
  "diamondFrameSlice": 17
}
```

- `player`: thông số người chơi. `avatar` là ảnh đại diện ở đầu menu: đường dẫn file trong `assets/`
  hoặc link ảnh trên mạng (`https://...`). Xem phần "Ảnh đại diện" bên dưới.
  `items` là số lượng vật phẩm hiện ở hàng ô tròn dưới nút menu: số khiên, số chống trộm,
  số lượt đột kích, số lượt trộm. `itemLimits` là giới hạn của từng vật phẩm; ô hiện dạng
  `số hiện có/giới hạn` (ví dụ `3/5`). Giới hạn ghi `null` thì chỉ hiện số hiện có.
  Có nhiều hơn giới hạn thì ô hiện `giới hạn/giới hạn` kèm nhãn nhỏ màu cam `+phần vượt` ở góc trên bên phải
  nhãn số lượng (ví dụ có 50, giới hạn 20 → `20/20` và `+30`).
- `ui`: nút menu, ô số vàng, ô số kim cương (cùng kiểu, nằm ngay bên phải ô vàng), hình gợi ý lắc điện thoại,
  nút "+" của ô vật phẩm, nút quay lại của trang.
- `items`: ảnh trong từng ô vật phẩm, cùng tên khoá với `player.items`.
- `menuIcons`: icon từng dòng menu, theo id nút của dòng đó (`btn_menu_gifts`...).
- `gifts` (ngoài `assets`): danh sách quà có thể ra khi mở trứng, mỗi quà một dòng. Thêm, bớt, sửa quà ngay trong
  `config.json`, không cần sửa code:
  - `id`: tên riêng, dùng để lưu quà đã nhận (đừng đổi `id` của quà đã phát cho người chơi).
  - `name`: tên hiện trên màn mở quà.
  - `rarity`: độ hiếm `common` / `rare` / `epic` / `legendary`, chỉ đổi màu tia sáng sau món quà (không hiện chữ).
  - `weight`: tỉ lệ ra quà, càng lớn càng dễ ra. Tỉ lệ = `weight` / tổng `weight` của mọi quà; tổng đang là 100
    nên `weight` chính là % ra quà.
  - `gold`: số vàng nhận được; `item` + `count`: vật phẩm nhận được (`shield`, `antiTheft`, `raid`, `steal`;
    `count` mặc định 1). Có thể có cả hai, ví dụ "Khiên bảo vệ" cho +1 khiên và +400 vàng.
  - `image`: đường dẫn ảnh quà. 4 quà vật phẩm dùng lại ảnh của ô vật phẩm (`item-shield.svg`...).
  - Quà ghi sai (thiếu `id`, trùng `id`, `weight` không lớn hơn 0) thì bị bỏ qua và báo trong Console.
  Dưới tên quà chỉ hiện "+vàng" (quà vật phẩm không hiện thêm ảnh nhỏ của vật phẩm).
  Nhận quà: quà vật phẩm thì chính ảnh món quà bay trước vào ô vật phẩm; rồi các đồng xu (ảnh `ui.goldCoin`)
  bung ra từ chỗ "+vàng" và bay vào ô vàng (100 vàng → 8 xu, 50.000 vàng → 13 xu). Mỗi ô tăng dần
  khi phần thưởng chạm tới. Màn quà ở lại tới khi phần thưởng cuối cùng chạm ô rồi mới sang quả trứng mới.
  Số vàng / vật phẩm thật được lưu ngay khi bấm nhận.
- `pages`, `popups`, `buttons`: danh sách trang, popup và các nút cố định (nút menu, nút "+", dòng menu), mỗi thứ
  một `id` riêng. Xem phần "ID và hành động" bên dưới. `popupStyles`: kiểu dáng popup (ảnh không nền), xem phần
  "Kiểu dáng popup" bên dưới.
- `sideButtons`: 2 cột nút ở bên trái và bên phải màn hình, chia theo nhóm: `miniGames` (mini game) và
  `marketing` (sự kiện, khuyến mãi...). Mỗi nhóm có `side` = bên nào (`"left"` trái, `"right"` phải) và `buttons` =
  danh sách nút, xếp từ trên xuống theo thứ tự trong danh sách. Muốn đổi bên thì chỉ cần đổi `side`.
  Tên nhóm đặt tuỳ ý, thêm nhóm mới cũng được; 2 nhóm cùng một bên thì nút nối tiếp nhau trong cùng một cột.
  `types` (không bắt buộc): các kiểu nút nhóm đó được dùng, không ghi thì dùng được cả 3 kiểu. Nhóm `marketing` chỉ có
  2 dạng: có thời hạn (`"countdown"`) và không có thời hạn (`"icon"`).
  Mỗi cột nằm trong một hộp, hiện tối đa `visible` nút (mặc định 6). Nhiều hơn thì 2 đầu hộp có mũi tên lên / xuống
  và người chơi kéo hộp lên / xuống (hoặc bấm mũi tên, lăn chuột trên PC) để xem các nút còn lại.
  Mỗi nút: `id` (tên riêng `btn_...`, không trùng với mọi id khác), `label` (tên nút, không hiện trên nút),
  `icon` (đường dẫn ảnh), `action` (bắt buộc, xem phần "ID và hành động"), `endDate` (bắt buộc: thời điểm hết hạn
  của chương trình khuyến mãi / mini game, không có thời hạn thì `null`; xem phần "Thời hạn: `endDate`" bên dưới). Thêm, bớt, đổi thứ tự thoải mái; màn hình thấp thì các nút tự nhỏ lại.
  Mỗi nút có một trong 3 kiểu, ghi ở `type` (xem phần "Nút 2 cột hai bên" bên dưới): `"icon"` chỉ có icon,
  `"progress"` icon + thanh tiến trình nhiều mốc (mỗi mốc một phần quà), `"countdown"` icon + đồng hồ đếm ngược tới `endDate`.
  Nút mini game có thêm `gift` = `id` một món quà trong `gifts` (xem phần "Mini game nhận quà" bên dưới).
- `goldFrameSlice`, `diamondFrameSlice`: xem phần khung số vàng bên dưới (khung số kim cương cũng vậy).

Thiếu đường dẫn nào thì game vẫn chạy, chỉ không vẽ ảnh đó và báo trong Console của trình duyệt.

> `config.json` được đọc qua mạng, nên phải mở game qua máy chủ web (GitHub Pages, Live Server của VS Code,
> `python3 -m http.server`...). Mở thẳng file `index.html` thì trình duyệt chặn, game sẽ không có ảnh.

## ID và hành động (`action`)

Mỗi trang, popup và nút (cả nút lẫn icon bấm được) trong game có một `id` riêng, **không trùng nhau** (trùng thì
báo trong Console). Quy ước đặt tên: trang `page_...`, popup `popup_...`, nút `btn_...`.

Mỗi nút khai báo trong `config.json` (mục `buttons` và các nút trong `sideButtons`) **bắt buộc** có `action`:

| `action` | Bấm nút thì |
|---|---|
| `{ "type": "popup", "id": "popup_event" }` | Mở popup có id `popup_event` (khai báo trong mục `popups`) |
| `{ "type": "page", "id": "page_spin" }` | Mở trang có id `page_spin` (khai báo trong mục `pages`) |
| `null` | Nút chưa có hành động: bấm không làm gì |

- Thiếu `action` thì báo trong Console và coi như `null`. `type` sai, hoặc `id` không có trong `popups` / `pages`,
  cũng báo trong Console và coi như `null`.
- Mỗi trang / popup: `{ "id": "...", "title": "...", "icon": "..." }`. `title` là tiêu đề hiện trên popup / thanh tiêu
  đề của trang. `icon` (không bắt buộc) là ảnh giữa nội dung popup / giữa trang; không ghi thì dùng icon của nút vừa bấm.
  Popup có thêm `style`: tên kiểu dáng trong `popupStyles` (không ghi, hoặc ghi tên không có, thì dùng `"default"`).
- Popup: phủ toàn màn hình, nền trong suốt (xem phần "Kiểu dáng popup"). Bấm nút X hoặc phím Esc để đóng;
  chạm chỗ khác trên popup không làm gì.
- Trang: trượt vào từ mép phải, phủ cả màn game, có thanh tiêu đề ở trên cùng. Nút quay lại là icon ở góc trên
  bên phải (ảnh `ui.pageBack`, cùng chỗ với nút menu). Bấm nút quay lại, vuốt sang phải hoặc phím Esc để quay về.
- Popup / trang chưa có nội dung thật thì tạm hiện icon + "đang được phát triển"; nội dung thật sẽ gắn vào theo id.
- Popup / trang / menu đang mở thì game tạm dừng: lắc không tính, đồng hồ tự nhận quà đứng yên.
- Bấm một dòng trong menu thì menu đóng lại rồi mới chạy `action` của dòng đó.
- App/server mở popup / trang bằng `runAction({ type: "popup", id: "popup_vip" })`, đổi hành động của nút cột bên
  bằng `setSideButton("btn_news", { action: { type: "page", id: "page_quests" } })` (`{ action: null }` để bỏ).

### Trang (`pages`)

| id | Tiêu đề | Ghi chú |
|---|---|---|
| `page_home` | Trang chủ | Có sẵn trong game: mở thì trượt về màn home |
| `page_egg` | Lắc trứng | Có sẵn trong game: mở thì trượt sang màn lắc trứng |
| `page_spin`, `page_scratch`, `page_dice`, `page_cards`, `page_darts`, `page_puzzle`, `page_fishing` | Tên 7 mini game | Mở từ nút mini game cùng tên |
| `page_deals` | Ưu đãi | Mở từ nút `btn_deals` |
| `page_quests` | Nhiệm vụ | Mở từ nút `btn_quests` |

### Popup (`popups`)

| id | Tiêu đề | Ghi chú |
|---|---|---|
| `popup_menu` | Menu | Có sẵn trong game: menu trượt ra từ mép phải |
| `popup_event` | Sự kiện | Mở từ nút `btn_event` |
| `popup_checkin` | Điểm danh | Mở từ nút `btn_checkin` |
| `popup_vip` | VIP | Mở từ nút `btn_vip` |
| `popup_invite` | Mời bạn | Mở từ nút `btn_invite` |
| `popup_news` | Thông báo | Mở từ nút `btn_news` |

### Nút cố định (`buttons`)

Mục `buttons` phải có đủ các nút dưới đây (thiếu nút nào thì báo trong Console và nút đó coi như `null`):

| id | Nút | `action` hiện tại |
|---|---|---|
| `btn_menu` | Nút menu (góc trên bên phải) | `{ "type": "popup", "id": "popup_menu" }` |
| `btn_gold_add` | Nút "+" của ô vàng | `null` |
| `btn_diamond_add` | Nút "+" của ô kim cương | `null` |
| `btn_shield_add`, `btn_antiTheft_add`, `btn_raid_add`, `btn_steal_add` | Nút "+" của 4 ô vật phẩm | `null` |
| `btn_menu_gifts` | Dòng "Quà của tôi" trong menu | `null` |
| `btn_menu_rules` | Dòng "Thể lệ" trong menu | `null` |

Nút ở 2 cột hai bên (`btn_event`, `btn_spin`...): xem bảng ở phần "Nút 2 cột hai bên".

### Nút hệ thống

Có chức năng cố định trong code nên **không có `action`** và không khai báo trong `config.json`, nhưng vẫn giữ id
riêng (không đặt id khác trùng với các id này):

| id | Nút |
|---|---|
| `btn_claim` | Nút "Nhận" ở màn mở quà |
| `btn_menu_close` | Nút X đóng menu |
| `btn_menu_vibrate` | Công tắc "Rung khi trứng nứt" trong menu |
| `btn_popup_close` | Nút X đóng popup |
| `btn_page_back` | Nút quay lại ở góc trên bên phải của trang |
| `btn_side_up_left`, `btn_side_down_left`, `btn_side_up_right`, `btn_side_down_right` | Mũi tên cuộn lên / xuống ở 2 đầu hộp nút hai bên |

## Cách đổi ảnh

- Thay file có sẵn bằng ảnh mới **cùng tên**, hoặc sửa đường dẫn trong `config.json`.
  Ví dụ dùng đồng xu thay thế: `"goldCoin": "assets/gold-coin-openclipart.svg"`.
  Dùng được `.png` hoặc `.svg` (file SVG phải có thuộc tính `width` và `height`).
- Ảnh tự co cho vừa ô của nó (cột "Hiện trong ô"), giữ tỉ lệ, không bị méo.
  Ảnh PNG nên lớn gấp 3 lần kích thước ô (ví dụ 138×138px cho đồng xu) để sắc nét trên điện thoại.
- Nút menu là một ảnh trọn vẹn: ảnh thay thế phải tự có biểu tượng menu (3 vạch).
- **Khung số vàng** được kéo giãn theo độ dài số vàng, chỉ giữ nguyên 2 đầu. Khi đổi ảnh khung, sửa
  `goldFrameSlice` trong `config.json` = bề rộng mỗi đầu khung **trong file ảnh** (px của ảnh).
  Ví dụ khung PNG 240×102px, mỗi đầu tròn rộng 51px → `"goldFrameSlice": 51`.

## Kiểu dáng popup (`popupStyles`)

Popup **phủ toàn màn hình, nền trong suốt**. Kiểu dáng của popup (khung, ruy băng tiêu đề, hoạ tiết...) là **một ảnh
không nền** vẽ đè lên lớp tối mờ. Muốn có kiểu popup mới thì chỉ cần thêm ảnh không nền và khai báo một kiểu trong
`popupStyles`, không cần sửa code.

- Ảnh vẽ theo khung **1080×1920 px (tỉ lệ 9:16)**: thiết kế popup ở đâu trong khung thì hiện ở đó trên màn hình. Ảnh
  được thu / phóng cho vừa màn hình (giữ tỉ lệ, căn giữa, không đè lên tai thỏ / thanh home); màn hình dài hay rộng
  hơn 9:16 thì phần dư chỉ là nền trong suốt. Ảnh cỡ khác (540×960, 2160×3840...) cũng được, miễn tỉ lệ 9:16.
- Mọi toạ độ (`x`, `y`, `w`, `h`, `size`) tính theo **pixel trong khung 1080×1920**, đo thẳng trên file thiết kế
  (Figma, Photoshop...).
- Code chỉ vẽ lên ảnh: tiêu đề, nội dung của popup và nút đóng, theo toạ độ dưới đây.

| Thuộc tính | Ý nghĩa |
|---|---|
| `image` | Ảnh khung popup (nền trong suốt, 9:16) |
| `dim` | Độ tối của lớp mờ phía sau popup: `0` (trong suốt hẳn, thấy rõ game) → `1` (đen hẳn) |
| `title` | `{ x, y, size, w, color }`: tâm dòng tiêu đề, cỡ chữ, bề ngang tối đa (tiêu đề dài thì chữ co lại), màu chữ. Ghi `null` nếu tiêu đề đã vẽ sẵn trong ảnh (code không vẽ tiêu đề) |
| `close` | `{ image, x, y, size }`: ảnh nút đóng, tâm nút, cỡ nút |
| `content` | `{ x, y, w, h }`: vùng hiện nội dung popup (góc trên bên trái + rộng, cao). Nội dung thật của từng popup sẽ vẽ trong vùng này; hiện tạm icon + "đang được phát triển" |

- Kiểu `"default"` bắt buộc và ghi đủ mọi thuộc tính. Kiểu khác **chỉ cần ghi phần khác** `"default"`, ví dụ cùng bố
  cục chỉ khác màu: `"vip": { "image": "assets/popup-vip.png" }`; rồi cho popup dùng kiểu đó:
  `{ "id": "popup_vip", "title": "VIP", "style": "vip" }`.
- Ghi sai (số không phải số, `dim` ngoài 0–1, `style` không có trong `popupStyles`) thì báo trong Console và dùng giá
  trị của `"default"`.
- Menu (`popup_menu`) vẫn là ngăn trượt ra từ mép phải, không dùng `popupStyles`.

| File | Dùng cho | Nguồn / giấy phép |
|---|---|---|
| `popup-default.svg` | Ảnh khung kiểu `"default"`: thẻ tím bo tròn, ruy băng cam cho tiêu đề, vùng nội dung tối hơn | Tự vẽ cho game này |
| `popup-close.svg` | Nút đóng (X tròn đỏ) | Tự vẽ cho game này |

Toạ độ trong ảnh `popup-default.svg`: thẻ `x 100–980, y 560–1440`; ruy băng `x 250–830, y 488–630`
(tiêu đề ở tâm `540, 560`); vùng nội dung `x 150–930, y 690–1380`; nút đóng ở góc trên bên phải thẻ (`975, 565`).

## Nút menu, ô số vàng, gợi ý lắc (`assets.ui`)

| Khoá | File | Hiện trong ô | Nguồn / giấy phép |
|---|---|---|---|
| `menuButton` | `menu-button.svg` (nút mở menu, ô vuông cam bo góc) | 46×46px | Tự vẽ cho game này |
| `goldCoin` | `gold-coin.svg` (đồng xu) | 46×46px | Tự vẽ cho game này |
| `goldFrame` | `gold-frame.svg` (khung nâu chứa số vàng) | cao 34px, kéo giãn ngang | Tự vẽ cho game này |
| `goldAdd` | `gold-add.svg` (nút "+", bo tròn góc) | 24×24px | Tự vẽ cho game này (bảng màu xanh lá lấy cảm hứng từ Kenney UI Pack) |
| `diamondCoin` | `diamond-coin.svg` (đồng kim cương, cùng kiểu đồng xu vàng) | 46×46px | Tự vẽ cho game này |
| `diamondFrame` | `gold-frame.svg` (dùng chung khung với ô vàng) | cao 34px, kéo giãn ngang | Như `goldFrame` |
| `diamondAdd` | `gold-add.svg` (dùng chung nút "+" với ô vàng) | 24×24px | Như `goldAdd` |
| `shakeHint` | `hand-phone.svg` (bàn tay lắc điện thoại) | cao ~36% màn hình | Emoji "Selfie" của Fluent UI Emoji, đã cắt gọn (MIT) |
| `itemAdd` | `gold-add.svg` (nút "+" của ô vật phẩm, dùng chung file với nút "+" ô vàng) | 20×20px | Như `goldAdd` |
| `pageBack` | `page-back.svg` (nút quay lại của trang: cùng kiểu nút menu, mũi tên quay lại màu kem) | 46×46px | Tự vẽ cho game này |
| (chưa dùng) | `gold-coin-openclipart.svg` (đồng xu thay thế) | 46×46px | [OpenClipart #283727](https://openclipart.org/detail/283727), CC0 |

Hình gợi ý lắc xoay quanh vị trí điện thoại trong hình mặc định: ảnh thay thế nên đặt điện thoại ở gần giữa,
phía trên của hình.

## Ảnh trong ô vật phẩm (`assets.items`)

Hiện trong ô 44×44px, không có khung (số lượng nằm trong nhãn bo tròn do code vẽ). Lấy nguyên bản (kiểu "Color") từ Microsoft Fluent UI Emoji, giấy phép MIT.

| Khoá | File | Ý nghĩa | Emoji gốc |
|---|---|---|---|
| `shield` | `item-shield.svg` | Số khiên | Shield |
| `antiTheft` | `item-anti-theft.svg` | Số chống trộm | Locked |
| `raid` | `item-raid.svg` | Số lượt đột kích | Crossed swords |
| `steal` | `item-steal.svg` | Số lượt trộm | Ninja |

## Nút 2 cột hai bên (`sideButtons`)

Mỗi nút là một nền tròn tím nhạt viền trắng (đường kính tối đa 50px, do code vẽ) và ảnh to hơn nền
(khoảng 58×58px) đặt lệch lên, phần trên ảnh thò ra ngoài nền tròn. Không hiện tên nút.
Ảnh thay thế nên vuông, phần dưới ảnh sẽ nằm trong nền tròn. Lấy nguyên bản (kiểu "Color") từ Microsoft Fluent UI Emoji,
giấy phép MIT. Các chức năng hiện chỉ là tên mẫu: bấm nút mở popup / trang tạm (xem phần "ID và hành động").

### 3 kiểu nút

| Kiểu | `type` | Số liệu khai báo thêm trong nút | Hiện |
|---|---|---|---|
| Chỉ có icon | `"icon"` | (không có gì) | Nền tròn + icon |
| Thanh tiến trình nhiều mốc | `"progress"` | `"progress": { "value": 4, "milestones": [ ... ] }` (xem phần "Thanh tiến trình nhiều mốc" bên dưới) | Thanh vàng → cam đè lên phần dưới nền tròn, to bằng nhãn đếm ngược, đầy theo tiến trình tới mốc kế tiếp; ảnh quà của mốc đó (22×22px) đè lên cuối thanh |
| Đếm ngược | `"countdown"` | `"endDate": "2026-12-31T23:59:59+07:00"` (thời điểm hết hạn, phải khác `null`) | Nhãn tím đậm chữ trắng đè lên phần dưới nền tròn (cùng chỗ với thanh tiến độ), đếm ngược tới `endDate`, chạy từng giây: `2d 05h` (từ 1 ngày), `01:02:05` (từ 1 giờ), `04:05`. Hết hạn thì nút ẩn đi |

- `type` quyết định nút hiện kiểu gì; số liệu của kiểu khác vẫn giữ trong nút nhưng không hiện
  (ví dụ `"type": "icon"` mà có `endDate` thì chỉ hiện icon, nhưng vẫn ẩn đi khi hết hạn).
- Không ghi `type` thì tự đoán: có `progress` → `"progress"`, có `endDate` → `"countdown"`, không thì `"icon"`.
- `type` sai, `"progress"` mà thiếu `progress`, hoặc `"countdown"` mà `endDate` là `null`, thì báo trong Console
  (nút hiện chỉ có icon).
- Thanh tiến độ và nhãn đếm ngược không chiếm thêm chỗ: mọi nút cao bằng nhau, các icon không bị đẩy xuống.
- Nhóm có `types` thì nút trong nhóm chỉ được dùng các kiểu đó. Ví dụ `marketing` có `"types": ["countdown", "icon"]`:
  nút có thời hạn ghi `"type": "countdown"` + `endDate`, nút không có thời hạn ghi `"type": "icon"` + `"endDate": null`.
  Ghi kiểu khác (vd. `"progress"`) thì báo trong Console và nút tự về `"countdown"` (nếu có `endDate`) hoặc `"icon"`.
  `setSideButton` đổi sang kiểu nhóm không dùng cũng bị từ chối và báo trong Console.

### Thời hạn: `endDate`

Mỗi nút ở 2 cột bắt buộc có `endDate`:

| `endDate` | Ý nghĩa |
|---|---|
| `"2026-12-31T23:59:59+07:00"` | Chương trình khuyến mãi / mini game **có thời hạn**: hết hạn lúc đó |
| `null` | **Không có thời hạn** |

- Ghi đủ ngày, giờ và múi giờ như ví dụ (`+07:00` là giờ Việt Nam). Chỉ ghi ngày (`"2026-12-31"`) thì trình duyệt
  hiểu là 7 giờ sáng ngày đó theo giờ Việt Nam.
- Hết hạn thì nút **tự ẩn khỏi cột** (ngay cả khi đang mở game), các nút còn lại trượt lên lấp chỗ trống và hộp co lại
  (khoảng 0,35 giây); mini game đã hết hạn không
  nhận quà nữa. App/server gia hạn bằng `setSideButton("btn_spin", { endDate: "2027-01-31T23:59:59+07:00" })` thì
  nút hiện lại; `{ endDate: null }` để bỏ thời hạn.
- Nút kiểu `"countdown"` đếm ngược tới `endDate`. Nút kiểu khác vẫn có thể có `endDate` (ẩn khi hết hạn, không hiện
  đồng hồ).
- Thiếu `endDate`, hoặc ghi sai dạng, thì báo trong Console và coi như `null`. Thuộc tính `countdown` cũ không còn dùng
  (thay bằng `endDate`).
- Hiện tại có thời hạn: `btn_event` (Sự kiện), `btn_deals` (Ưu đãi), `btn_spin` (Vòng quay); các nút còn lại `null`.

### Thanh tiến trình nhiều mốc (`progress`)

Một thanh tiến trình có nhiều mốc, mỗi mốc một phần quà khác nhau:

```json
"progress": {
  "value": 7,
  "milestones": [
    { "target": 5,  "gift": "donut", "claimed": true },
    { "target": 10, "gift": "rainbow" },
    { "target": 20, "gift": "moneybag" }
  ]
}
```

| Thuộc tính | Ý nghĩa |
|---|---|
| `value` | Tiến trình hiện tại của người chơi (vd. số cá đã câu) |
| `milestones` | Danh sách mốc, xếp từ nhỏ tới lớn |
| `milestones[].target` | Mốc: `value` đạt tới số này thì đạt mốc. Mốc sau phải lớn hơn mốc trước |
| `milestones[].gift` | Phần quà của mốc: `id` một món quà trong `gifts` (ảnh quà hiện ở cuối thanh) |
| `milestones[].claimed` | `true` = người chơi đã nhận quà của mốc này; không ghi = chưa nhận. Game tự ghi khi tự nhận quà |

Thanh trên nút chỉ hiện **mốc đang nhắm tới** = mốc đầu tiên chưa nhận quà:

- Thanh tính từ mốc trước (hoặc 0) tới mốc đó, cuối thanh là ảnh quà của mốc. Ví dụ trên: mốc 5 đã nhận, đang nhắm
  mốc 10 (Cầu vồng), `value` 7 → thanh đầy (7 − 5) / (10 − 5) = 40%.
- Đạt mốc (`value` ≥ `target`): game **tự nhận quà** của mốc đó (không cần chạm), rồi thanh **về trống** và chuyển
  sang mốc kế tiếp (xem "Hiệu ứng khi đạt mốc" bên dưới).
- Nhận hết quà mọi mốc thì **nút tự ẩn khỏi cột** (các nút còn lại trượt lên lấp chỗ). Nút vẫn ẩn khi mở lại game; sửa
  `progress` của nút trong `config.json`, hoặc app/server gửi danh sách mốc mới còn mốc chưa nhận, thì nút hiện lại.
- `"claimed": true` ở mốc mà `value` chưa tới thì báo trong Console (dữ liệu không khớp).
- App/server cập nhật: `setSideButton("btn_fishing", { progress: { value: 8 } })` (giữ nguyên các mốc và các mốc đã
  nhận).

**Tiến trình tăng trong game:** mở trứng ra đúng món quà của mini game (`gift` của nút, vd. Bánh donut → Câu cá) thì
ngoài +1 ở chấm đỏ, tiến trình của mini game đó cũng **+1**. Thanh đứng yên trong lúc món quà đang bay, quà chạm nút thì
thanh chạy lên (vượt mốc thì có hiệu ứng đạt mốc bên dưới).

**Lưu tiến trình:** tiến trình và các mốc đã nhận được lưu trong trình duyệt. Mở lại game thì tiếp tục từ số đã lưu,
miễn là `progress` của nút trong `config.json` chưa bị sửa; sửa `progress` trong `config.json` (vd. đặt lại `value`)
thì nút đó bắt đầu lại theo config.

**Hiệu ứng khi đạt mốc và tự nhận quà** (khi tiến trình tăng, trong game hoặc do app/server, và chạm một mốc chưa
nhận quà):

1. Thanh chạy dần từ số cũ tới số mới (0,8 giây, nhanh rồi chậm dần).
2. Chạm mốc: nút nảy lên và loé sáng, một vòng sáng toả ra từ nút, 14 tia lấp lánh bắn ra xung quanh.
   Nút đang bị cuộn khuất trong hộp thì hộp tự cuộn ra cho thấy.
3. Ảnh quà của mốc bật ra khỏi cuối thanh, bay vồng lên và phóng to cạnh nút (về phía giữa màn hình), phía sau có tia
   sáng xoay màu theo độ hiếm của quà, bên dưới có nhãn cam "Đạt mốc!". Ảnh quà nhấp nhô khoảng 1 giây.
4. **Tự nhận quà** ngay tại chỗ ảnh quà: quầng sáng loé ra, tia lấp lánh bắn ra, ảnh quà bật to rồi tan, số vàng của
   quà (vd. `+100`) bay lên rồi mờ dần. Xu bung ra và bay vào ô vàng, ô vàng đếm dần lên (như nhận quà từ trứng). Quà
   vật phẩm (Khiên...) thì chính ảnh quà bay vào ô vật phẩm trước, xu bay sau. Quà được tính vào "Quà của tôi";
   vàng / vật phẩm được cộng và lưu ngay.
5. Thanh **về trống** và chuyển sang mốc kế tiếp: ảnh quà của mốc mới hiện ra to dần ở cuối thanh. Đã vượt quá mốc
   vừa nhận (vd. `value` 7, mốc 5) thì thanh chạy lại từ trống tới tiến trình hiện tại.
6. Mốc vừa nhận là mốc cuối: chờ 0,7 giây cho xu bay đi, nút nhích to lên một chút rồi thu nhỏ và mờ dần (0,45 giây),
   sau đó các nút còn lại trượt lên lấp chỗ và hộp co lại.

- Từ lúc thanh chạm mốc tới lúc nhận quà khoảng 1,3 giây.
- Vượt nhiều mốc một lúc (vd. từ 7 lên 25 qua mốc 10 và 20) thì hiệu ứng và nhận quà chạy lần lượt từng mốc.
- Đang mở menu / popup / trang thì hiệu ứng chờ, đóng lại mới chạy để người chơi thấy.
- Mở game mà có mốc đã đạt nhưng chưa nhận (vd. sửa `config.json` thành `value` 5 với mốc 2 chưa `claimed`) thì sau
  màn tải game tự chạy hiệu ứng và nhận quà mốc đó. Tiến trình giảm thì không có hiệu ứng.
- Thử trên PC: gõ `setSideButton("btn_dice", { progress: { value: 2 } })` trong Console (Xúc xắc đạt mốc 2, quà Kẹo
  ngọt) để xem nhận 1 mốc; `{ progress: { value: 10 } }` để xem nhận lần lượt cả 3 mốc rồi nút ẩn đi. Muốn nút hiện
  lại thì xoá dữ liệu trang (hoặc gõ `localStorage.clear()` rồi tải lại).
- Mốc ghi sai (`target` không lớn hơn mốc trước, `gift` không có trong `gifts`) thì bỏ qua và báo trong Console.
  `max` / `reward` kiểu cũ không còn dùng (thay bằng `milestones`).

Hiện tại:

| Mini game | Tăng khi mở trứng ra | `value` | Các mốc (`target` → quà) |
|---|---|---|---|
| Xúc xắc (`btn_dice`) | Kẹo ngọt | 0 | 2 → Kẹo ngọt, 5 → Ngôi sao may mắn, 10 → Viên kim cương |
| Ghép hình (`btn_puzzle`) | Bánh quy | 0 | 3 → Bánh quy, 6 → Cỏ bốn lá, 9 → Vương miện vàng |
| Câu cá (`btn_fishing`) | Bánh donut | 0 | 5 → Bánh donut, 10 → Cầu vồng, 20 → Túi vàng |

### Hộp chứa nút và cuộn

- Hộp hình viên thuốc (2 đầu bo tròn hẳn), nền tím đậm trong suốt nhiều, không viền (do code vẽ). Hiện tối đa `sideButtons.visible` nút.
- Có nút bị ẩn: mũi tên trắng ở 2 đầu hộp. Mũi tên phía còn nút bị ẩn sáng và nhún nhẹ, phía đã hết thì mờ.
- Kéo hộp lên / xuống để cuộn; thả tay thì hộp trôi tiếp theo đà rồi dừng đúng ở một nút (không có nút bị cắt dở).
  Kéo quá đầu / cuối thì chỉ nhích một chút rồi bật về. Bấm mũi tên: cuộn gần một trang. PC: lăn chuột, mỗi nấc 1 nút.
- Chạm nhẹ (không kéo) vào nút vẫn là bấm nút. Kéo trong hộp không tính là lắc trứng hay vuốt chuyển màn.
- Màn hình thấp quá thì hộp hiện ít nút hơn để nút không quá nhỏ.
- App/server đổi số liệu bằng `setSideButton(id, ...)` trong `main.js`, chỉ cần gửi phần thay đổi, ví dụ
  `setSideButton("btn_puzzle", { progress: { value: 5 } })`, `setSideButton("btn_spin", { endDate: "2027-01-31T23:59:59+07:00" })`;
  đổi kiểu bằng `type`, ví dụ `setSideButton("btn_event", { type: "icon" })` (chỉ còn icon),
  `setSideButton("btn_spin", { type: "progress", progress: { value: 1, milestones: [{ target: 3, gift: "star" }] } })`.

### Mini game nhận quà (`gift`)

- Mỗi nút mini game ghi `"gift": "<id quà>"`, ví dụ `{ "id": "btn_darts", ..., "gift": "balloon" }`: mở trứng ra quà
  "Bóng bay" thì mini game Phi tiêu được +1. Nhiều mini game cùng ghi một quà thì mini game nào cũng được +1.
- Khi bấm nhận: ảnh món quà bật lên rồi bay vào nút mini game (nút đang bị cuộn khuất trong hộp thì hộp tự cuộn
  ra cho thấy). Chạm nút thì nút nảy lên, loé sáng và số trên chấm đỏ tăng. Người chơi vẫn nhận vàng / vật phẩm
  của quà như thường: món quà bay trước (vào nút mini game, cả ô vật phẩm nếu là quà vật phẩm), xu bay sau.
  Nhiều nơi cùng nhận thì các bản món quà toả ra hình quạt rồi bay về từng nơi.
- Số quà mỗi mini game đã nhận: chấm đỏ có số ở góc trên bên phải nền tròn (0 thì không hiện, quá 99 hiện `99+`),
  lưu trong trình duyệt. App/server đặt lại bằng `setSideButton(id, { count: số })`, ví dụ khi người chơi đã dùng
  hết lượt: `setSideButton("btn_darts", { count: 0 })`; cũng có thể ghi `"count"` trong `config.json` (khi đó mỗi lần
  mở game số này được đặt lại theo config).
- `gift` không có trong `gifts` thì báo trong Console và bỏ qua.

Nhóm `marketing` (cột trái) là các nút sự kiện, khuyến mãi, giữ chân người chơi, chỉ có dạng có thời hạn (Sự kiện,
Ưu đãi: đồng hồ đếm ngược) và không có thời hạn (các nút còn lại: chỉ icon). Nhóm `miniGames` (cột phải) là các mini game,
dùng được cả 3 kiểu: Vòng quay đếm ngược; Xúc xắc, Ghép hình, Câu cá có thanh tiến trình nhiều mốc; các nút còn lại
chỉ icon.

| Nhóm (cột) | id | Tên | File | Emoji gốc | Nhận quà (`gift`) | Bấm nút mở |
|---|---|---|---|---|---|---|
| `marketing` (trái) | `btn_event` | Sự kiện | `side-event.svg` | Party popper | | `popup_event` |
| `marketing` (trái) | `btn_deals` | Ưu đãi | `side-deals.svg` | Fire | | `page_deals` |
| `marketing` (trái) | `btn_checkin` | Điểm danh | `side-checkin.svg` | Spiral calendar | | `popup_checkin` |
| `marketing` (trái) | `btn_quests` | Nhiệm vụ | `side-quests.svg` | Clipboard | | `page_quests` |
| `marketing` (trái) | `btn_vip` | VIP | `side-vip.svg` | Glowing star | | `popup_vip` |
| `marketing` (trái) | `btn_invite` | Mời bạn | `side-invite.svg` | Love letter | | `popup_invite` |
| `marketing` (trái) | `btn_news` | Thông báo | `side-news.svg` | Megaphone | | `popup_news` |
| `miniGames` (phải) | `btn_spin` | Vòng quay | `side-spin.svg` | Ferris wheel | `lollipop` (Kẹo mút) | `page_spin` |
| `miniGames` (phải) | `btn_scratch` | Cào thẻ | `side-scratch.svg` | Ticket | `mystery` (Hộp quà bí ẩn) | `page_scratch` |
| `miniGames` (phải) | `btn_dice` | Xúc xắc | `side-dice.svg` | Game die | `candy` (Kẹo ngọt) | `page_dice` |
| `miniGames` (phải) | `btn_cards` | Lật thẻ | `side-cards.svg` | Joker | `clover` (Cỏ bốn lá) | `page_cards` |
| `miniGames` (phải) | `btn_darts` | Phi tiêu | `side-darts.svg` | Bullseye | `balloon` (Bóng bay) | `page_darts` |
| `miniGames` (phải) | `btn_puzzle` | Ghép hình | `side-puzzle.svg` | Puzzle piece | `cookie` (Bánh quy) | `page_puzzle` |
| `miniGames` (phải) | `btn_fishing` | Câu cá | `side-fishing.svg` | Fishing pole | `donut` (Bánh donut) | `page_fishing` |

Ảnh dự phòng, hiện không dùng ở 2 cột (thêm lại vào `sideButtons` khi cần): `side-shop.svg` (Cửa hàng, Shopping cart),
`side-bag.svg` (Túi đồ, Backpack), `side-ranking.svg` (Xếp hạng, Trophy), `side-achievements.svg` (Thành tựu, Sports medal),
`side-mail.svg` (Hộp thư, Envelope), `side-friends.svg` (Bạn bè, Handshake), `side-chat.svg` (Trò chuyện, Speech balloon),
`side-clan.svg` (Bang hội, Castle).

## Ảnh đại diện (`player.avatar`)

| File | Hiện trong ô | Nguồn / giấy phép |
|---|---|---|
| `avatar-default.svg` (ảnh đại diện mặc định) | tròn, đường kính 52px | Tự vẽ cho game này |

Ảnh được cắt thành hình tròn và phủ kín khung (ảnh không vuông thì cắt bớt 2 bên), nên dùng ảnh vuông,
PNG/JPG nên từ 156×156px trở lên. Không có ảnh hoặc ảnh lỗi thì hiện chữ cái đầu của tên.

## Icon trong menu (`assets.menuIcons`) và ảnh quà (`image` của từng quà trong `gifts`)

Hiện trong ô 26×26px (icon menu) và khoảng 60% chiều cao quả trứng (ảnh quà).

| Khoá / quà | File | Emoji gốc |
|---|---|---|
| `menuIcons.btn_menu_gifts` | `menu-gifts.svg` | Wrapped gift |
| `menuIcons.btn_menu_rules` | `menu-rules.svg` | Scroll |
| `menuIcons.btn_menu_vibrate` | `menu-vibrate.svg` | Vibration mode |
| quà `candy` | `gift-candy.svg` | Candy |
| quà `balloon` | `gift-balloon.svg` | Balloon |
| quà `cookie` | `gift-cookie.svg` | Cookie |
| quà `lollipop` | `gift-lollipop.svg` | Lollipop |
| quà `donut` | `gift-donut.svg` | Doughnut |
| quà `teddy` | `gift-teddy.svg` | Teddy bear |
| quà `shield` | `item-shield.svg` (dùng chung ảnh ô vật phẩm) | Shield |
| quà `antiTheft` | `item-anti-theft.svg` (dùng chung ảnh ô vật phẩm) | Locked |
| quà `raid` | `item-raid.svg` (dùng chung ảnh ô vật phẩm) | Crossed swords |
| quà `steal` | `item-steal.svg` (dùng chung ảnh ô vật phẩm) | Ninja |
| quà `mystery` | `gift-mystery.svg` | Wrapped gift |
| quà `clover` | `gift-clover.svg` | Four leaf clover |
| quà `star` | `gift-star.svg` | Star |
| quà `rainbow` | `gift-rainbow.svg` | Rainbow |
| quà `diamond` | `gift-diamond.svg` | Gem stone |
| quà `crystal` | `gift-crystal-ball.svg` | Crystal ball |
| quà `unicorn` | `gift-unicorn.svg` | Unicorn |
| quà `crown` | `gift-crown.svg` | Crown |
| quà `moneybag` | `gift-money-bag.svg` | Money bag |

Tất cả lấy nguyên bản (kiểu "Color") từ [Microsoft Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji),
giấy phép MIT: dùng thương mại được, chỉ cần giữ file `LICENSE-fluentui-emoji.txt` đi kèm.

## Nguồn ảnh miễn phí khác (CC0, dùng thương mại không cần ghi nguồn)

- Kenney: https://kenney.nl/assets (UI Pack, UI Pack Adventure...)
- OpenGameArt, bộ "CC0 currency icons": https://opengameart.org/content/cc0-currency-icons
- Fluent UI Emoji (MIT, như trên) có thêm ~1.500 icon cùng phong cách:
  https://github.com/microsoft/fluentui-emoji/tree/main/assets
