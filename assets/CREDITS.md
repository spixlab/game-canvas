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
                   "diamondCoin": "...", "diamondFrame": "...", "diamondAdd": "...", "shakeHint": "...", "itemAdd": "..." },
    "items":     { "shield": "...", "antiTheft": "...", "raid": "...", "steal": "..." },
    "menuIcons": { "gifts": "...", "rules": "...", "vibrate": "..." },
    "gifts":     { "candy": "...", "balloon": "...", "cookie": "...", ... (19 quà, xem bảng bên dưới) }
  },
  "sideButtons": {
    "visible": 6,
    "left":  [ { "id": "event", "label": "Sự kiện", "icon": "assets/side-event.svg", "countdown": 190800 },
               { "id": "quests", "label": "Nhiệm vụ", "icon": "assets/side-quests.svg",
                 "progress": { "value": 3, "max": 5, "reward": "assets/gift-mystery.svg" } }, ... ],
    "right": [ { "id": "shop", "label": "Cửa hàng", "icon": "assets/side-shop.svg" }, ... ]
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
  nút "+" của ô vật phẩm.
- `items`: ảnh trong từng ô vật phẩm, cùng tên khoá với `player.items`.
- `menuIcons`: icon từng dòng menu (theo id dòng menu).
- `gifts`: ảnh từng món quà, theo `id` quà trong danh sách `GIFTS` (`main.js`). Thêm quà mới thì thêm cả ảnh ở đây.
  Tên, độ hiếm, tỉ lệ ra quà (`weight`) và phần thưởng của từng quà nằm trong `GIFTS` ở `main.js`:
  số vàng (`gold`) và/hoặc vật phẩm (`item` + `count`, ví dụ quà "Khiên bảo vệ" cho +1 khiên và +400 vàng).
  4 quà vật phẩm dùng lại ảnh của ô vật phẩm (`item-shield.svg`...).
  Dưới tên quà chỉ hiện "+vàng" (quà vật phẩm không hiện thêm ảnh nhỏ của vật phẩm).
  Nhận quà: quà vật phẩm thì chính ảnh món quà bay trước vào ô vật phẩm; rồi các đồng xu (ảnh `ui.goldCoin`)
  bung ra từ chỗ "+vàng" và bay vào ô vàng (100 vàng → 8 xu, 50.000 vàng → 13 xu). Mỗi ô tăng dần
  khi phần thưởng chạm tới. Màn quà ở lại tới khi phần thưởng cuối cùng chạm ô rồi mới sang quả trứng mới.
  Số vàng / vật phẩm thật được lưu ngay khi bấm nhận.
- `sideButtons`: 2 cột nút ở bên trái và bên phải màn hình, xếp từ trên xuống theo thứ tự trong danh sách.
  Mỗi cột nằm trong một hộp, hiện tối đa `visible` nút (mặc định 6). Nhiều hơn thì 2 đầu hộp có mũi tên lên / xuống
  và người chơi kéo hộp lên / xuống (hoặc bấm mũi tên, lăn chuột trên PC) để xem các nút còn lại.
  Mỗi nút: `id` (tên riêng, dùng khi gắn chức năng), `label` (tên nút, chỉ để ghi chú, không hiện lên màn hình),
  `icon` (đường dẫn ảnh). Thêm, bớt, đổi thứ tự thoải mái; màn hình thấp thì các nút tự nhỏ lại.
  Mỗi nút có một trong 3 kiểu (xem phần "Nút 2 cột hai bên" bên dưới): chỉ có icon,
  icon + thanh tiến độ + phần thưởng (`progress`), icon + đồng hồ đếm ngược (`countdown`).
- `goldFrameSlice`, `diamondFrameSlice`: xem phần khung số vàng bên dưới (khung số kim cương cũng vậy).

Thiếu đường dẫn nào thì game vẫn chạy, chỉ không vẽ ảnh đó và báo trong Console của trình duyệt.

> `config.json` được đọc qua mạng, nên phải mở game qua máy chủ web (GitHub Pages, Live Server của VS Code,
> `python3 -m http.server`...). Mở thẳng file `index.html` thì trình duyệt chặn, game sẽ không có ảnh.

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
giấy phép MIT. Các chức năng hiện chỉ là tên mẫu, chưa gắn hành động.

### 3 kiểu nút

| Kiểu | Khai báo thêm trong nút | Hiện |
|---|---|---|
| Chỉ có icon | (không có gì) | Nền tròn + icon |
| Thanh tiến độ + phần thưởng | `"progress": { "value": 3, "max": 5, "reward": "assets/gift-mystery.svg" }` | Thanh vàng → cam đè lên phần dưới nền tròn, to bằng nhãn đếm ngược, đầy `value/max`; ảnh phần thưởng (22×22px) đè lên cuối thanh. Đủ tiến độ thì ảnh phần thưởng nhún nhẹ |
| Đếm ngược | `"countdown": 3600` (số giây còn lại, tính từ lúc mở game) hoặc `"countdown": "2026-12-31T23:59:59+07:00"` (thời điểm kết thúc) | Nhãn tím đậm chữ trắng đè lên phần dưới nền tròn (cùng chỗ với thanh tiến độ), chạy từng giây: `2d 05h` (từ 1 ngày), `01:02:05` (từ 1 giờ), `04:05`. Hết giờ thì đứng ở `00:00` |

- Có cả `progress` và `countdown` thì hiện thanh tiến độ.
- Thanh tiến độ và nhãn đếm ngược không chiếm thêm chỗ: mọi nút cao bằng nhau, các icon không bị đẩy xuống.

### Hộp chứa nút và cuộn

- Hộp hình viên thuốc (2 đầu bo tròn hẳn), nền tím đậm trong suốt nhiều, không viền (do code vẽ). Hiện tối đa `sideButtons.visible` nút.
- Có nút bị ẩn: mũi tên trắng ở 2 đầu hộp. Mũi tên phía còn nút bị ẩn sáng và nhún nhẹ, phía đã hết thì mờ.
- Kéo hộp lên / xuống để cuộn; thả tay thì hộp trôi tiếp theo đà rồi dừng đúng ở một nút (không có nút bị cắt dở).
  Kéo quá đầu / cuối thì chỉ nhích một chút rồi bật về. Bấm mũi tên: cuộn gần một trang. PC: lăn chuột, mỗi nấc 1 nút.
- Chạm nhẹ (không kéo) vào nút vẫn là bấm nút. Kéo trong hộp không tính là lắc trứng hay vuốt chuyển màn.
- Màn hình thấp quá thì hộp hiện ít nút hơn để nút không quá nhỏ.
- Ảnh phần thưởng là đường dẫn ảnh như mọi ảnh khác (có thể dùng lại ảnh quà, ảnh kim cương...).
- App/server đổi số liệu bằng `setSideButton(id, ...)` trong `main.js`, chỉ cần gửi phần thay đổi, ví dụ
  `setSideButton("quests", { progress: { value: 4 } })`, `setSideButton("spin", { countdown: 3600 })`;
  gửi `null` để bỏ, ví dụ `setSideButton("event", { countdown: null })`.

| Cột | id | Tên | File | Emoji gốc |
|---|---|---|---|---|
| Trái | `event` | Sự kiện | `side-event.svg` | Party popper |
| Trái | `quests` | Nhiệm vụ | `side-quests.svg` | Clipboard |
| Trái | `checkin` | Điểm danh | `side-checkin.svg` | Spiral calendar |
| Trái | `spin` | Vòng quay | `side-spin.svg` | Ferris wheel |
| Trái | `ranking` | Xếp hạng | `side-ranking.svg` | Trophy |
| Trái | `achievements` | Thành tựu | `side-achievements.svg` | Sports medal |
| Trái | `mail` | Hộp thư | `side-mail.svg` | Envelope |
| Trái | `news` | Thông báo | `side-news.svg` | Megaphone |
| Phải | `shop` | Cửa hàng | `side-shop.svg` | Shopping cart |
| Phải | `deals` | Ưu đãi | `side-deals.svg` | Fire |
| Phải | `vip` | VIP | `side-vip.svg` | Glowing star |
| Phải | `bag` | Túi đồ | `side-bag.svg` | Backpack |
| Phải | `friends` | Bạn bè | `side-friends.svg` | Handshake |
| Phải | `invite` | Mời bạn | `side-invite.svg` | Love letter |
| Phải | `chat` | Trò chuyện | `side-chat.svg` | Speech balloon |
| Phải | `clan` | Bang hội | `side-clan.svg` | Castle |

## Ảnh đại diện (`player.avatar`)

| File | Hiện trong ô | Nguồn / giấy phép |
|---|---|---|
| `avatar-default.svg` (ảnh đại diện mặc định) | tròn, đường kính 52px | Tự vẽ cho game này |

Ảnh được cắt thành hình tròn và phủ kín khung (ảnh không vuông thì cắt bớt 2 bên), nên dùng ảnh vuông,
PNG/JPG nên từ 156×156px trở lên. Không có ảnh hoặc ảnh lỗi thì hiện chữ cái đầu của tên.

## Icon trong menu (`assets.menuIcons`) và ảnh quà (`assets.gifts`)

Hiện trong ô 26×26px (icon menu) và khoảng 60% chiều cao quả trứng (ảnh quà).

| Khoá | File | Emoji gốc |
|---|---|---|
| `menuIcons.gifts` | `menu-gifts.svg` | Wrapped gift |
| `menuIcons.rules` | `menu-rules.svg` | Scroll |
| `menuIcons.vibrate` | `menu-vibrate.svg` | Vibration mode |
| `gifts.candy` | `gift-candy.svg` | Candy |
| `gifts.balloon` | `gift-balloon.svg` | Balloon |
| `gifts.cookie` | `gift-cookie.svg` | Cookie |
| `gifts.lollipop` | `gift-lollipop.svg` | Lollipop |
| `gifts.donut` | `gift-donut.svg` | Doughnut |
| `gifts.teddy` | `gift-teddy.svg` | Teddy bear |
| `gifts.shield` | `item-shield.svg` (dùng chung ảnh ô vật phẩm) | Shield |
| `gifts.antiTheft` | `item-anti-theft.svg` (dùng chung ảnh ô vật phẩm) | Locked |
| `gifts.raid` | `item-raid.svg` (dùng chung ảnh ô vật phẩm) | Crossed swords |
| `gifts.steal` | `item-steal.svg` (dùng chung ảnh ô vật phẩm) | Ninja |
| `gifts.mystery` | `gift-mystery.svg` | Wrapped gift |
| `gifts.clover` | `gift-clover.svg` | Four leaf clover |
| `gifts.star` | `gift-star.svg` | Star |
| `gifts.rainbow` | `gift-rainbow.svg` | Rainbow |
| `gifts.diamond` | `gift-diamond.svg` | Gem stone |
| `gifts.crystal` | `gift-crystal-ball.svg` | Crystal ball |
| `gifts.unicorn` | `gift-unicorn.svg` | Unicorn |
| `gifts.crown` | `gift-crown.svg` | Crown |
| `gifts.moneybag` | `gift-money-bag.svg` | Money bag |

Tất cả lấy nguyên bản (kiểu "Color") từ [Microsoft Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji),
giấy phép MIT: dùng thương mại được, chỉ cần giữ file `LICENSE-fluentui-emoji.txt` đi kèm.

## Nguồn ảnh miễn phí khác (CC0, dùng thương mại không cần ghi nguồn)

- Kenney: https://kenney.nl/assets (UI Pack, UI Pack Adventure...)
- OpenGameArt, bộ "CC0 currency icons": https://opengameart.org/content/cc0-currency-icons
- Fluent UI Emoji (MIT, như trên) có thêm ~1.500 icon cùng phong cách:
  https://github.com/microsoft/fluentui-emoji/tree/main/assets
