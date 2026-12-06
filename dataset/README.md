# Dataset món ăn — Hướng dẫn đầy đủ

Đây là tài liệu **tra cứu chính** của thư mục `dataset/`.
Đọc từ trên xuống 1 lần (~15 phút) là làm được; sau đó quay lại đúng mục cần tra.

- Cần checklist ngắn trước khi push? → `CONTRIBUTING.md`
- Cần biết mình làm bao nhiêu món, đợt nào? → `ASSIGNMENT.md`
- Thấy schema thiếu trường? → `SCHEMA-GAPS.md` (đọc, **không tự sửa**)

## Mục lục

| Mục | Nội dung |
|---|---|
| [0](#0-tóm-tắt-30-giây) | Tóm tắt 30 giây |
| [1](#1-dataset-này-dùng-để-làm-gì) | Dataset dùng để làm gì |
| [2](#2-bản-đồ-thư-mục) | Bản đồ thư mục + ai được sửa file nào |
| [3](#3-giải-thích-từng-file) | Giải thích từng file |
| [4](#4-một-món-ăn-trông-như-thế-nào) | Một món ăn trông như thế nào |
| [5](#5-từng-trường-ở-cấp-ngoài-cùng) | Từng trường (món, nguyên liệu, bước, ảnh, nguồn) |
| [6](#6-các-enum--nghĩa-và-khi-nào-dùng) | Enum: vùng miền, tags, slot, độ khó |
| [7](#7-đơn-vị--chỉ-dùng-đúng-danh-sách-này) | Đơn vị đo |
| [8](#8-catalog-chi-tiết) | Catalog nguyên liệu |
| [9](#9-ảnh--quy-tắc-đầy-đủ) | Quy tắc ảnh |
| [10](#10-chạy-validate-và-đọc-lỗi) | Chạy validate + đọc lỗi |
| [11](#11-quy-trình-làm-1-món-bản-đầy-đủ) | Quy trình làm 1 món |
| [12](#12-câu-hỏi-thường-gặp) | Câu hỏi thường gặp |
| [13](#13-giới-hạn-đã-biết) | Giới hạn đã biết |

---

## 0. Tóm tắt 30 giây

Một món ăn = **1 file JSON** + **1 ảnh** + **các nguyên liệu phải có trong catalog**.

```
dataset/clean/thit-kho-tau.json     ← dữ liệu món
dataset/images/thit-kho-tau.jpg     ← ảnh đại diện (cùng tên id)
dataset/catalog/ingredients.json    ← nguyên liệu dùng chung (chỉ thêm những cái chưa có)
```

Quy tắc bất biến:

1. `id` trong JSON **trùng** tên file (bỏ `.json`), viết thường, có gạch nối, không dấu.
2. Mỗi `ingredient_id` phải tồn tại trong `catalog/ingredients.json`.
3. Chạy `node dataset/validate.mjs` phải ra `OK` cho file của bạn.
4. Không sửa `schema/`, `validate.mjs` để file mình pass.

---

## 1. Dataset này dùng để làm gì

Dữ liệu món ăn là **nguồn chuẩn** cho app Bếp Nhà Mình ở các bước sau:

| Bước sau | Dùng trường nào |
|---|---|
| Hiển thị danh sách / chi tiết món | `name`, `images`, `tags`, `time`, `difficulty` |
| Gợi ý thực đơn tuần (4 bữa/ngày) | `meal_slots`, `region`, `servings` |
| Gợi ý đi chợ | `ingredients[]` (định lượng + đơn vị) |
| Hiển thị dinh dưỡng | `nutrition_per_serving` |
| Nấu theo hướng dẫn | `steps[]` |
| Lọc theo vùng miền | `region`, `regional_name` |
| Ghép nguyên liệu giữa các món | `ingredient_id` (qua catalog) |

Vì vậy dữ liệu phải **máy đọc được**, không phải bài viết. Một câu văn hay nhưng thiếu `unit` là dữ liệu hỏng.

---

## 2. Bản đồ thư mục

```
dataset/
├── README.md                  ← tài liệu này
├── CONTRIBUTING.md            ← checklist 1 trang trước khi push
├── ASSIGNMENT.md              ← phân công, chỉ tiêu, lịch đợt
├── SCHEMA-GAPS.md             ← danh sách lỗ hổng schema đã biết
├── validate.mjs               ← chương trình kiểm tra dữ liệu
├── resize-images.ps1          ← nén ảnh về 1024px
│
├── schema/
│   └── dish.schema.json       ← "luật" mà mỗi file món phải theo
│
├── catalog/
│   └── ingredients.json       ← danh mục nguyên liệu chuẩn dùng chung
│
├── clean/
│   ├── _template.json         ← file rỗng để copy (validate bỏ qua)
│   ├── ba-chi-kho-mam-ruoc.json
│   ├── canh-mong-toi-thit-bam.json
│   └── chao-gao-rang.json
│
├── raw/                       ← ghi chú, nguồn, bản nháp (không cần đúng schema)
│   └── .gitkeep
│
└── images/
    ├── ba-chi-kho-mam-ruoc.jpg
    ├── canh-mong-toi-thit-bam.jpg
    └── chao-gao-rang.jpg
```

Ai được sửa cái gì:

| Đường dẫn | Nội dung | Ai sửa | Ghi chú |
|---|---|---|---|
| `clean/<id>.json` | 1 món ăn | Mỗi người sửa **file của mình** | Đây là sản phẩm chính |
| `catalog/ingredients.json` | Nguyên liệu chuẩn | **Ai cũng được**, nhưng PR riêng | Tránh conflict |
| `images/<id>.jpg` | Ảnh món | Người làm món đó | < 300 KB |
| `schema/dish.schema.json` | Luật dữ liệu | **Chỉ Hiệu** | Sửa là cả nhóm bị ảnh hưởng |
| `validate.mjs` | Máy kiểm tra | **Chỉ Hiệu** | |
| `raw/` | Nháp, nguồn, ảnh gốc | Ai cũng được | Không bị validate |
| `*.md` | Tài liệu | Hiệu | |

---

## 3. Giải thích từng file

### 3.1 `clean/<id>.json` — file chính, mỗi món 1 file

Đây là thứ bạn tạo ra. Tên file = `id` của món.

```
✅ thit-kho-tau.json          id: "thit-kho-tau"
✅ ca-kho-to.json             id: "ca-kho-to"
❌ Thit Kho Tau.json          (có dấu, có hoa, có khoảng trắng)
❌ thit_kho_tau.json          (gạch dưới)
❌ thit-kho-tau-v2.json       (không đánh version trong tên file)
```

Một file chỉ chứa **1 object JSON**, không phải mảng, không có comment (`//` sẽ làm JSON lỗi).
Nếu cần ghi chú, dùng trường `notes` hoặc `source.note`.

Quy ước trạng thái: file có tên bắt đầu bằng `_` (như `_template.json`) **không được validate**,
chỉ dùng làm mẫu — không đặt dữ liệu thật vào đó.

### 3.2 `catalog/ingredients.json` — danh mục nguyên liệu chuẩn

Là **1 mảng JSON** các nguyên liệu. Mọi món đều tham chiếu tới đây bằng `ingredient_id`.

Mục đích: chống trường hợp người ghi "thịt ba chỉ", người ghi "ba rọi", người ghi "ba chỉ heo"
làm app hiểu thành 3 nguyên liệu khác nhau → giỏ đi chợ sai, thống kê sai.

Chi tiết cấu trúc ở **mục 8**.

### 3.3 `schema/dish.schema.json` — luật

File mô tả: trường nào bắt buộc, kiểu gì, giá trị nào được phép.
Bạn **không cần đọc** file này nếu đã đọc mục 5–7 của tài liệu này; nó chỉ là bản máy đọc.

Điều quan trọng: `additionalProperties: false` nghĩa là **thừa 1 trường lạ cũng bị lỗi**.
Ví dụ thêm `"calories": 300` ở cấp ngoài → fail, vì đúng phải là `nutrition_per_serving.calories_kcal`.

### 3.4 `validate.mjs` — máy kiểm tra

Chạy:

```powershell
node dataset/validate.mjs
```

Nó kiểm tra **những việc sau**:

- File có phải JSON hợp lệ.
- Đúng schema: trường bắt buộc, kiểu dữ liệu, enum, độ dài, pattern, `additionalProperties`.
- `id` trùng tên file.
- Mọi `ingredient_id` có trong catalog.
- Catalog: đủ 5 trường, `ingredient_id` đúng slug, không trùng id, `aliases` là mảng.

Nó **KHÔNG** kiểm tra (bạn phải tự đảm bảo):

- `unit` có nằm trong danh sách đơn vị chuẩn hay không (mục 7).
- `name` của nguyên liệu có khớp `name_canonical` trong catalog hay không.
- Hai món có trùng tên/trùng nội dung hay không.
- Định lượng có hợp lý không (400 g muối vẫn pass).
- Dinh dưỡng có đúng không.
- Ảnh có tồn tại thật, đúng dung lượng, đúng bản quyền hay không.

→ Phần "KHÔNG" là việc của review tay. Xem `SCHEMA-GAPS.md`.

### 3.5 `resize-images.ps1` — nén ảnh

```powershell
pwsh -File dataset/resize-images.ps1                 # nén tất cả ảnh trong dataset/images
pwsh -File dataset/resize-images.ps1 -Size 800       # đổi kích thước
```

Nó làm gì: crop vuông ở giữa ảnh → resize về 1024×1024 → JPEG quality 90 → **ghi đè file gốc**.
Vì ghi đè, hãy giữ ảnh gốc ở `raw/` hoặc Drive trước khi nén.

Script dùng WPF nên **chỉ chạy trên Windows**. Trên macOS/Linux:

```bash
# macOS (sips)
sips -Z 1024 dataset/images/<id>.jpg --out dataset/images/<id>.jpg
# hoặc ImageMagick
magick dataset/images/<id>.jpg -resize 1024x1024^ -gravity center -extent 1024x1024 -quality 90 dataset/images/<id>.jpg
```

### 3.6 `images/<id>.jpg` — ảnh trong repo

- Tên file = `id` của món, đuôi `.jpg` (hoặc `.png` nếu ảnh gốc là PNG).
- Đây là ảnh **đã nén**, dùng để hiển thị trong app và xem nhanh trên GitHub.
- Ảnh to / ảnh gốc: để ngoài repo (Drive), dán link vào `images[].url`.

### 3.7 `raw/` — nháp

Nơi để ghi chú nguồn, công thức chép tay, ảnh gốc chưa nén, file CSV nháp.
Không bị validate, không cần đúng schema. Nhưng **vẫn nên commit** để truy vết nguồn.

### 3.8 Các file `.md`

| File | Đọc khi nào |
|---|---|
| `README.md` | Đang đọc — tra cứu cấu trúc, trường, enum |
| `CONTRIBUTING.md` | Trước khi commit/PR — checklist |
| `ASSIGNMENT.md` | Đầu mỗi đợt — chỉ tiêu, lịch, cặp review |
| `SCHEMA-GAPS.md` | Khi thấy thiếu trường/slot — biết cái gì đã biết rồi |

---

## 4. Một món ăn trông như thế nào

Ví dụ rút gọn (file thật: `clean/ba-chi-kho-mam-ruoc.json`):

```json
{
  "id": "ba-chi-kho-mam-ruoc",
  "name": "Ba chỉ kho mắm ruốc",
  "regional_name": "Thịt ba rọi kho mắm ruốc (Nam Bộ), Ba chỉ kho ruốc sả (Miền Trung)",
  "region": ["trung", "nam"],
  "meal_slots": ["mon_mam", "mon_kho"],
  "tags": {
    "taste": ["man", "ngot", "cay", "thom"],
    "dish_type": ["mon_truyen_thong", "dua_com", "kho_keo"],
    "diet": []
  },
  "difficulty": "de",
  "time": { "prep_minutes": 15, "cook_minutes": 25 },
  "servings": 4,
  "nutrition_per_serving": {
    "calories_kcal": 465,
    "protein_g": 17.5,
    "carbs_g": 8.5,
    "fat_g": 40.0,
    "fiber_g": 1.2,
    "sodium_mg": 1180
  },
  "ingredients": [
    {
      "ingredient_id": "thit-ba-chi",
      "name": "Thịt ba chỉ",
      "quantity": 400,
      "unit": "g",
      "preparation": "Rửa sạch, thái miếng dày ~1cm",
      "is_optional": false
    },
    {
      "ingredient_id": "mam-ruoc-hue",
      "name": "Mắm ruốc Huế",
      "quantity": 2,
      "unit": "muong_canh",
      "preparation": "Hòa với 50ml nước, để lắng cặn",
      "is_optional": false
    }
  ],
  "steps": [
    {
      "step": 1,
      "instruction": "Chần sơ thịt qua nước sôi có chút muối 2 phút, vớt ra thái miếng vừa ăn, ướp với hành tỏi băm và đường 10 phút.",
      "duration_minutes": 5
    },
    {
      "step": 2,
      "instruction": "Pha 2 muỗng canh mắm ruốc với 50ml nước lọc, khuấy tan rồi gạn bỏ cặn.",
      "duration_minutes": 2
    }
  ],
  "images": [
    {
      "path": "images/ba-chi-kho-mam-ruoc.jpg",
      "alt": "Ba chỉ kho mắm ruốc",
      "is_primary": true
    }
  ],
  "source": {
    "note": "Công thức gia đình miền Trung - Nam. Dinh dưỡng ước tính từ Bảng TPDD Việt Nam & USDA."
  }
}
```

Đọc theo thứ tự này:

| Khối | Trả lời câu hỏi |
|---|---|
| `id` + `name` + `regional_name` | Món tên gì, gọi khác gì ở từng vùng? |
| `region` | Món của miền nào? |
| `meal_slots` | Đóng vai gì trong mâm cơm? |
| `tags` | Vị gì, kiểu món gì, có phù hợp ăn kiêng? |
| `difficulty` + `time` | Nấu khó không, mất bao lâu? |
| `servings` | Công thức này cho mấy người? |
| `nutrition_per_serving` | 1 người ăn bao nhiêu calo/dinh dưỡng? |
| `ingredients` | Cần mua gì, bao nhiêu? |
| `steps` | Nấu thế nào? |
| `images` | Ảnh ở đâu? |
| `source` | Số liệu lấy từ đâu? |

---

## 5. Từng trường ở cấp ngoài cùng

Ký hiệu: ✅ = bắt buộc, — = không bắt buộc.

| Trường | | Kiểu | Giá trị hợp lệ | Ý nghĩa | Ví dụ |
|---|---|---|---|---|---|
| `id` | ✅ | string | slug: `a-z`, `0-9`, `-` | Khóa duy nhất, **phải trùng tên file** | `"thit-kho-tau"` |
| `name` | ✅ | string | ≥ 1 ký tự | Tên món phổ biến nhất, có dấu | `"Thịt kho tàu"` |
| `regional_name` | — | string | ≥ 1 ký tự | Tên gọi vùng miền khác (nếu có) | `"Thịt kho nước dừa (Nam Bộ)"` |
| `region` | ✅ | array | `bac`, `trung`, `nam`, `quoc_gia` | Vùng miền; ≥1 phần tử, không lặp | `["nam"]` |
| `meal_slots` | ✅ | array | 13 giá trị ở mục 6.3 | Vai trò trong mâm cơm; ≥1 | `["mon_kho","mon_chinh"]` |
| `tags` | ✅ | object | xem 6.2 | Nhãn vị/kiểu/dinh dưỡng | — |
| `difficulty` | ✅ | string | `de`, `trung_binh`, `kho` | Độ khó | `"de"` |
| `time` | ✅ | object | `prep_minutes`, `cook_minutes` (số nguyên ≥0) | Phút sơ chế / phút nấu | `{"prep_minutes":15,"cook_minutes":40}` |
| `servings` | ✅ | integer | ≥ 1 | Số người ăn của **đúng công thức này** | `4` |
| `nutrition_per_serving` | ✅ | object | 6 số ≥ 0 (mục 5.1) | Dinh dưỡng 1 khẩu phần | — |
| `ingredients` | ✅ | array | ≥ 1 object (mục 5.2) | Nguyên liệu + định lượng | — |
| `steps` | ✅ | array | ≥ 1 object (mục 5.3) | Các bước nấu | — |
| `images` | ✅ | array | ≥ 1 object (mục 5.4) | Ảnh món | — |
| `source` | — | object | `author`, `url`, `note` | Nguồn công thức/dinh dưỡng/ảnh | — |
| `notes` | — | string | — | Mẹo, lưu ý thêm | `"Ăn kèm dưa giá"` |

Không được thêm trường ngoài danh sách này (`additionalProperties: false`).
Cần trường mới → báo Hiệu, ghi vào `SCHEMA-GAPS.md`.

### 5.1 `nutrition_per_serving` — 6 trường, tất cả bắt buộc

| Trường | Kiểu | Đơn vị | Cách điền |
|---|---|---|---|
| `calories_kcal` | number ≥ 0 | kcal | Số nguyên |
| `protein_g` | number ≥ 0 | g | 1 chữ số thập phân |
| `carbs_g` | number ≥ 0 | g | 1 chữ số thập phân |
| `fat_g` | number ≥ 0 | g | 1 chữ số thập phân |
| `fiber_g` | number ≥ 0 | g | 1 chữ số thập phân |
| `sodium_mg` | number ≥ 0 | mg | Số nguyên |

Cách tính:

1. Tra từng nguyên liệu trong **Bảng thành phần dinh dưỡng thực phẩm Việt Nam** hoặc **USDA FoodData Central**.
2. Cộng theo lượng **sống** ghi trong `ingredients`.
3. Chia cho `servings`.
4. Sai số chấp nhận ±10%; ghi nguồn vào `source.note`.

Ví dụ kiểm tra nhanh: 400 g thịt ba chỉ (~518 kcal/100 g) đã ~2070 kcal cho cả nồi 4 người
→ ~520 kcal/khẩu phần chỉ riêng thịt. Nếu bạn ghi 150 kcal là sai rõ ràng.

### 5.2 `ingredients[]` — mỗi nguyên liệu

| Trường | | Kiểu | Quy tắc | Ví dụ |
|---|---|---|---|---|
| `ingredient_id` | ✅ | string | slug, **phải có trong catalog** | `"thit-ba-chi"` |
| `name` | ✅ | string | Nên **khớp `name_canonical`** của catalog | `"Thịt ba chỉ"` |
| `quantity` | ✅ | number ≥ 0 | Tính cho đúng `servings` | `400` |
| `unit` | ✅ | string | Dùng danh sách ở mục 7 | `"g"` |
| `is_optional` | ✅ | boolean | Không bắt buộc thì `true` | `false` |
| `preparation` | — | string | Sơ chế; không có thì `"Không"` | `"Rửa sạch, thái miếng"` |
| `note` | — | string | Ghi chú thêm | `"Nước đun sôi để nguội"` |

Lỗi hay gặp:

- `quantity` ghi theo **cả nồi** nhưng `servings` ghi 1 → sai. Hai số phải khớp nhau.
- Ghi `"Thịt ba rọi"` vào `name` (đó là **alias**, phải dùng `"Thịt ba chỉ"`).
- Nguyên liệu có sẵn 2 tên trong catalog nhưng tự tạo id mới → trùng dữ liệu.

### 5.3 `steps[]` — mỗi bước nấu

| Trường | | Kiểu | Quy tắc | Ví dụ |
|---|---|---|---|---|
| `step` | ✅ | integer ≥ 1 | Đánh số 1, 2, 3… **liên tục** | `1` |
| `instruction` | ✅ | string ≥ 1 | 1–3 câu, có **thao tác + lửa + thời gian** | `"Phi thơm tỏi hành ở lửa vừa 2 phút"` |
| `duration_minutes` | — | integer ≥ 0 | Thời gian của bước này | `5` |

Yêu cầu chất lượng: **≥ 3 bước** cho món thường; món đơn giản (luộc, trộn) tối thiểu 2 bước.
Một bước không nên gộp 3 việc ("rửa, thái, ướp, xào") — tách ra.

Ví dụ tốt:

```json
{ "step": 3, "instruction": "Bắc chảo, làm nóng 1 muỗng canh dầu ở lửa vừa, cho sả tỏi hành băm vào phi vàng thơm khoảng 3 phút.", "duration_minutes": 3 }
```

Ví dụ kém: `"Nấu chín"`, `"Làm theo ý thích"`, `"Xào sơ"` (không biết bao lâu, lửa nào).

### 5.4 `images[]` — mỗi ảnh

| Trường | | Kiểu | Quy tắc |
|---|---|---|---|
| `url` | điều kiện | string (URL đầy đủ) | Ảnh gốc trên Drive/S3. Phải có **`url` hoặc `path`** |
| `path` | điều kiện | string | Đường dẫn trong repo: `images/<id>.jpg` |
| `alt` | — | string | Mô tả ảnh cho người khiếm thị / SEO |
| `is_primary` | — | boolean | `true` cho ảnh đại diện (nên có đúng 1 ảnh `true`) |

Mỗi món **bắt buộc ≥ 1 ảnh**, và ảnh đó phải có `url` hoặc `path`.

### 5.5 `source` — nguồn

| Trường | Kiểu | Nội dung |
|---|---|---|
| `author` | string | Tác giả công thức (nếu có) |
| `url` | string (URL) | Link bài gốc |
| `note` | string | Ghi chú: nguồn dinh dưỡng, nguồn ảnh, mức độ ước tính |

`source.note` là chỗ **bắt buộc phải ghi nguồn dinh dưỡng** (vì schema chưa có trường riêng — xem `SCHEMA-GAPS.md` G9).

---

## 6. Các enum — nghĩa và khi nào dùng

### 6.1 `region` — vùng miền

| Giá trị | Nghĩa | Dùng khi |
|---|---|---|
| `bac` | Miền Bắc | Món đặc trưng/ phổ biến ở Bắc |
| `trung` | Miền Trung | |
| `nam` | Miền Nam | |
| `quoc_gia` | Toàn quốc | Món phổ biến khắp nơi, không đặc trưng miền nào |

Một món có thể thuộc nhiều miền: `["trung", "nam"]`. Không dùng `["quoc_gia", "nam"]` cùng lúc
(hoặc là toàn quốc, hoặc là của một miền cụ thể).

### 6.2 `tags`

```json
"tags": {
  "taste": ["man", "ngot"],
  "dish_type": ["kho"],
  "diet": []
}
```

**`taste`** (có thể để `[]`, không nên quá 4 nhãn):

| Giá trị | Nghĩa |
|---|---|
| `man` | Mặn |
| `ngot` | Ngọt |
| `chua` | Chua |
| `cay` | Cay |
| `dang` | Đắng |
| `beo` | Béo, ngậy |
| `thanh` | Thanh, nhẹ (canh, luộc) |
| `dam_da` | Đậm đà |
| `thom` | Thơm (mùi sả, lá chanh, tiêu) |

**`dish_type`**: tự do nhưng dùng **snake_case tiếng Việt không dấu**, 1–3 nhãn.
Nên tái sử dụng các nhãn đã có để lọc được:

```
kho, canh, xao, luoc, hap, chien, nuong, ham, lau, sup, chao,
goi, tron, dua_muoi, mon_truyen_thong, mon_sang, an_kem, trang_mieng
```

**`diet`** (món không phù hợp thì để `[]`):

| Giá trị | Nghĩa |
|---|---|
| `chay` | Món chay (có thể dùng trứng/sữa) |
| `thuan_chay` | Thuần chay (không trứng, sữa) |
| `khong_gluten` | Không gluten |
| `it_duong` | Ít đường |
| `eat_clean` | Ít dầu mỡ, ít gia vị công nghiệp |
| `de_tieu_hoa` | Dễ tiêu hoá |

### 6.3 `meal_slots` — vị trí trong mâm cơm

| Giá trị | Nghĩa | Ví dụ món |
|---|---|---|
| `mon_chinh` | Món chính, ăn với cơm | Thịt kho, cá chiên |
| `mon_mam` | Món mặn đậm | Mắm kho, thịt rim |
| `mon_canh` | Canh | Canh mồng tơi |
| `mon_rau` | Rau | Rau luộc, rau trộn |
| `mon_xao` | Món xào | Rau muống xào tỏi |
| `mon_kho` | Món kho | Cá kho tộ |
| `mon_chien` | Món chiên | Chả giò, cá chiên |
| `mon_hap` | Món hấp | Gà hấp lá chanh |
| `mon_nuong` | Món nướng | Thịt nướng |
| `mon_nuoc` | Món nước (bún, phở, cháo) | Bún riêu |
| `trang_mieng` | Tráng miệng | Chè, bánh flan |
| `an_kem` | Ăn kèm | Dưa muối, rau sống |
| `nuoc_cham` | Nước chấm | Nước mắm chua ngọt |

> ⚠️ **Đang thiếu 4 slot**: `mon_lau` (lẩu), `mon_sup` (súp), `mon_sang` (món sáng), `dua_muoi` (dưa muối).
> Hiệu sẽ bổ sung trước kickoff (`SCHEMA-GAPS.md` G1). Trong lúc chờ, dùng slot gần nhất
> (`mon_nuoc`, `an_kem`…) và ghi rõ trong PR.

### 6.4 `difficulty` — độ khó

| Giá trị | Nghĩa | Dấu hiệu |
|---|---|---|
| `de` | Dễ | ≤ 30 phút, ít bước, không cần kỹ thuật |
| `trung_binh` | Trung bình | 30–60 phút, cần canh lửa/gia vị |
| `kho` | Khó | > 60 phút hoặc cần kỹ thuật (kho tộ, hấp cả con, làm giò) |

---

## 7. Đơn vị — chỉ dùng đúng danh sách này

| Đơn vị | Nghĩa | Quy đổi tham chiếu | Dùng cho |
|---|---|---|---|
| `g` | gram | — | Thịt, cá, rau, gạo, đường |
| `ml` | mililit | — | Nước, nước dừa, nước mắm |
| `muong_canh` | muỗng canh | ≈ 15 ml | Gia vị lỏng |
| `muong_ca_phe` | muỗng cà phê | ≈ 5 ml | Muối, tiêu, hạt nêm |
| `chen` | chén ăn cơm | ≈ 240 ml | Gạo, nước |
| `bat` | bát ăn cơm | ≈ 350 ml | Canh, nước dùng |
| `cai` | cái | — | Trứng, đậu hũ miếng |
| `qua` | quả | — | Chanh, ớt, cà chua |
| `cu` | củ | — | Hành tím, gừng |
| `tep` | tép | — | Tỏi bóc vỏ |
| `nhanh` | nhánh | — | Sả, hành lá |
| `la` | lá | — | Lá chanh, lá ngò |
| `mieng` | miếng | — | Cá khúc, đậu hũ |
| `bo` | bó | — | Rau thơm |
| `lon` | lon | — | Đồ hộp |
| `goi` | gói | — | Gia vị gói, miến |

Không dùng: `gram`, `kg`, `lít`, `l`, `muỗng`, `tbsp`, `tsp`, `vừa đủ`, `một ít`.
Không ghi số thập phân cho đơn vị đếm (`1.5 quả` → `1 quả` hoặc `2 quả`).

---

## 8. Catalog chi tiết

### 8.1 Cấu trúc 1 nguyên liệu

```json
{
  "ingredient_id": "thit-ba-chi",
  "name_canonical": "Thịt ba chỉ",
  "aliases": ["Thịt ba rọi", "Ba rọi", "Ba chỉ"],
  "default_unit": "g",
  "category": "thit"
}
```

| Trường | Bắt buộc | Quy tắc |
|---|---|---|
| `ingredient_id` | ✅ | slug `kebab-case`, không dấu, **duy nhất**, mô tả bản chất (`thit-heo-xay`, không phải `thit-bam`) |
| `name_canonical` | ✅ | Tên chuẩn để hiển thị: có dấu, viết hoa đầu, không viết tắt, không thương hiệu |
| `aliases` | ✅ | Mảng tên gọi khác (kể cả tên vùng miền). Được để `[]` |
| `default_unit` | ✅ | Đơn vị mặc định, lấy từ danh sách mục 7 |
| `category` | ✅ | 1 trong: `thit`, `hai_san`, `trung_sua`, `dau_hu`, `rau_cu`, `nam`, `hat`, `gia_vi`, `nuoc_cham`, `trai_cay`, `khac` |

### 8.2 Khi nào thêm alias, khi nào thêm nguyên liệu mới

| Tình huống | Làm gì | Ví dụ |
|---|---|---|
| Cùng thứ, khác tên gọi | **Thêm alias** | "ba rọi" → alias của `thit-ba-chi` |
| Cùng thứ, khác tên vùng miền | **Thêm alias** | "hột vịt" → alias của `trung-vit` |
| Khác thứ thật sự | **Thêm nguyên liệu mới** | `thit-ba-chi` ≠ `thit-nac-dam` |
| Khác dạng chế biến, cùng dùng thay nhau | Tạo riêng nếu định lượng khác nhau | `thit-heo-xay` vs `thit-heo-bam` → chỉ giữ 1 |

Câu hỏi tự kiểm: *Nếu đi chợ, hai thứ này có mua ở cùng một quầy, cùng một món không?*
Có → cùng `ingredient_id`.

### 8.3 Quy trình thêm nguyên liệu

```powershell
# 1. Tìm theo alias trước khi thêm bất cứ thứ gì
git grep -i "ba roi" dataset/catalog/ingredients.json

# 2. Nếu chưa có, thêm object mới vào ĐÚNG VỊ TRÍ sort theo ingredient_id (A → Z)
# 3. Validate
node dataset/validate.mjs

# 4. PR riêng
git switch -c catalog/add-ca-basa
git commit -m "catalog: add cá basa"
```

Lý do PR riêng: 5 người cùng sửa 1 file → conflict liên tục. PR catalog merge trong 24h.

---

## 9. Ảnh — quy tắc đầy đủ

| Yêu cầu | Chi tiết |
|---|---|
| Số lượng | ≥ 1 ảnh/món, đúng 1 ảnh `is_primary: true` |
| Tên file | `images/<id>.jpg`, trùng `id` của món |
| Kích thước | 1024×1024 (script tự crop vuông), < 300 KB |
| Nội dung | Ảnh chụp món đã nấu, rõ món, không watermark lạ |
| Bản quyền | Ưu tiên tự chụp. Ảnh web chỉ dùng nếu CC0/CC BY hoặc có phép |
| Ghi nguồn | Ghi tác giả + link ảnh vào `source.note` (schema chưa có trường riêng) |
| Ảnh gốc | Để `raw/` hoặc Drive, **không** commit ảnh full-size hàng loạt |

Không có ảnh hợp lệ thì **chưa xong món** — không đẩy `[{ "alt": "..." }]` (thiếu `url`/`path` sẽ fail).

---

## 10. Chạy validate và đọc lỗi

```powershell
node dataset/validate.mjs
```

Kết quả đúng:

```
OK  dataset\clean\ba-chi-kho-mam-ruoc.json
OK  dataset\clean\canh-mong-toi-thit-bam.json
OK  dataset\clean\chao-gao-rang.json

Checked 3 dish file(s), catalog 19 ingredient(s). ALL OK.
```

Kết quả lỗi:

```
FAILED:
- dataset\clean\thit-kho-tau.json
  - $.servings: expected integer
  - $.ingredients[0].ingredient_id: "thit-ba-roi" not found in catalog/ingredients.json
```

`$` là gốc file; `$.ingredients[0]` là nguyên liệu đầu tiên. Đọc từ trái sang phải là biết chỗ sai.

| Thông báo | Nguyên nhân | Sửa |
|---|---|---|
| `missing required "servings"` | Thiếu trường bắt buộc | Thêm theo mục 5 |
| `unexpected property "calories"` | Sai/ thừa tên trường | Đổi thành `nutrition_per_serving.calories_kcal` |
| `does not match pattern` | Slug có dấu/ gạch dưới/ khoảng trắng | Sửa `id` hoặc `ingredient_id` |
| `"x" does not match filename "y.json"` | `id` khác tên file | Đổi tên file hoặc `id` cho khớp |
| `"..." not found in catalog` | Dùng id chưa có | Thêm vào catalog (mục 8.3) |
| `must be one of [...]` | Enum sai (`"mien_bac"`, `"Miền Bắc"`) | Dùng đúng giá trị mục 6 |
| `expected integer` | `servings: 4.0`, `step: 1.5` | Bỏ phần thập phân |
| `expected number` | Ghi `"400"` (chuỗi) thay vì `400` | Bỏ dấu ngoặc kép |
| `minItems 1` | Mảng rỗng | Thêm ≥ 1 phần tử |
| `items must be unique` | Trùng phần tử trong mảng | Xoá phần tử lặp |
| `invalid uri` | Link ảnh thiếu `https://` | Thêm scheme |
| `invalid JSON` | Thừa dấu phẩy cuối, có comment `//` | Sửa cú pháp JSON |

---

## 11. Quy trình làm 1 món (bản đầy đủ)

```powershell
git switch main
git pull
git switch -c data/<ten>/dot-<n>
```

1. **Chọn món** theo `ASSIGNMENT.md`; kiểm tra chưa ai làm:
   `git grep -i "tên món" dataset/clean/`
2. **Tra nguyên liệu** trong catalog (mục 8.2). Thiếu → ghi lại, gom thành 1 PR catalog.
3. **Copy mẫu**: `cp dataset/clean/_template.json dataset/clean/<id>.json`
4. **Điền** theo mục 5–7. Bắt đầu từ `id`, `name`, `servings`, rồi `ingredients`, cuối cùng `steps`.
5. **Ảnh**: để file vào `dataset/images/<id>.jpg`, chạy `pwsh -File dataset/resize-images.ps1`.
6. **Validate**: `node dataset/validate.mjs` → `OK` cho file của bạn.
7. **Commit**:
   ```powershell
   git add dataset/clean/<id>.json dataset/images/<id>.jpg
   git commit -m "data: add <tên món>"
   git push -u origin data/<ten>/dot-<n>
   ```
8. **PR** theo mẫu trong `CONTRIBUTING.md`, gán reviewer theo cặp ở `ASSIGNMENT.md`.

Quy ước commit:

```
data: add thịt kho tàu
data: update canh mồng tơi
data: fix đơn vị món bún chả
catalog: add cá basa
```

Nhánh: `data/<tên>/dot-<n>` (mỗi đợt 1 nhánh, 10–15 món).

---

## 12. Câu hỏi thường gặp

**Một món có 2 tên vùng miền thì làm 2 file?**
Không. 1 file, `region: ["trung","nam"]`, `regional_name` ghi cả hai:
`"Ba chỉ kho ruốc sả (Miền Trung); Thịt ba rọi kho mắm ruốc (Nam Bộ)"`.
(Tương lai sẽ tách thành mảng có cấu trúc — `SCHEMA-GAPS.md` G3.)

**Món đã có người làm nhưng mình làm khác công thức?**
Không tạo file thứ hai. Bổ sung/ sửa file đó nếu công thức của bạn chuẩn hơn, ghi rõ trong PR.

**Nguyên liệu ghi "vừa đủ" thì điền gì?**
Phải quy ra số. "Vừa đủ" không dùng được cho giỏ đi chợ. Ước lượng theo khẩu phần rồi ghi số cụ thể.

**Gia vị như muối, nước mắm có cần ghi không?**
Có. Đây là phần quan trọng nhất của dinh dưỡng (natri) và giỏ đi chợ.

**Món chay có cần ghi `diet`?**
Có: `["chay"]` hoặc `["thuan_chay"]` nếu không trứng/sữa.

**Ảnh tìm trên Google có được không?**
Chỉ khi ảnh có giấy phép cho phép dùng lại, hoặc bạn tự chụp. Ghi nguồn vào `source.note`.

**Có được để `regional_name` trống?**
Được, đây là trường không bắt buộc — nhưng phải **bỏ hẳn trường**, không để `"regional_name": ""`
(schema yêu cầu nếu có thì ≥ 1 ký tự).

**Tại sao file cháo lại có `mon_chinh`?**
Đó là chỗ schema đang thiếu slot `mon_sang` (G1), sẽ sửa trước kickoff. Không copy cách này cho món sáng mới.

**Validate pass rồi có được merge luôn?**
Không. Còn review của Hiệu (schema/catalog) và 1 bạn review nội dung.

**Muốn thêm trường `video_url` thì sao?**
Báo Hiệu. Schema đóng (`additionalProperties: false`), thêm trường là thay đổi cả nhóm.

---

## 13. Giới hạn đã biết

Schema hiện tại chưa hỗ trợ:

- Slot lẩu/ súp/ món sáng/ dưa muối (G1).
- Tên vùng miền có cấu trúc (G3).
- Danh sách đơn vị đóng (G4).
- Chống trùng món, trùng alias (G5, G6).
- Bản quyền ảnh có trường riêng (G8).
- Metadata nguồn dinh dưỡng (G9).
- Map sang bảng `Recipe` của backend (G11 — giai đoạn ERD).

Chi tiết + đề xuất: `SCHEMA-GAPS.md`.
