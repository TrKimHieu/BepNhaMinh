# Dataset món ăn (Giai đoạn 1.1)

Thư mục này chứa dữ liệu món ăn đã chuẩn hóa để dùng chung cho nhóm.

## Cấu trúc

- `raw/` — dữ liệu thô/ghi chú nguồn (chưa cần đúng schema), giữ để truy vết.
- `clean/` — **dữ liệu chính** (đã chuẩn hóa). Mỗi món = 1 file JSON, bám schema.
- `schema/` — JSON Schema (`dish.schema.json`) dùng để validate.
- `catalog/` — danh mục chuẩn dùng chung (`ingredients.json`).
- `images/` — ảnh món ăn đã nén, tên file = `<id>.jpg`. **Không** commit ảnh đầy đủ hàng loạt.

## Quy chuẩn

### Tên file / id
- 1 món = 1 file JSON, tên file = `id` = slug `kebab-case` không dấu: `ba-chi-kho-mam-ruoc.json`.
- `id` trong JSON phải trùng tên file (không đuôi `.json`).
- `ingredient_id` cũng là slug `kebab-case` và phải tồn tại trong `catalog/ingredients.json`.

### Đồng bộ nguyên liệu (bắt buộc)
- Trước khi thêm nguyên liệu mới trong món, tra `catalog/ingredients.json`.
- Dùng đúng `ingredient_id` + `name` (=`name_canonical`). Nếu cùng một nguyên liệu nhưng tên khác (vd. "thịt ba rọi" = "thịt ba chỉ"), **không tạo id mới** — dùng `ingredient_id` đã có (`thit-ba-chi`) và thêm alias vào catalog nếu thiếu.
- Chỉ tạo `ingredient_id` mới khi catalog chưa có nguyên liệu đó.

### Đơn vị (`unit`) — quy ước
- Ưu tiên đơn vị chuẩn: `g`, `ml`.
- Gia vị/lượng nhỏ: `muong_canh`, `muong_ca_phe`.
- Đếm được: `cai`, `qua`, `la`, `nhanh`, `tep`, `cu`, `bo`, `mieng`, `lon`, `goi`.
- Nếu cần đơn vị khác, ghi rõ bằng slug không dấu (vd. `chen`) và bổ sung quy ước tại đây.

### Dinh dưỡng & khẩu phần
- `servings`: số người ăn.
- `nutrition_per_serving`: tính trên **1 khẩu phần** (calories_kcal, protein_g, carbs_g, fat_g, fiber_g, sodium_mg). Ghi nguồn/ước tính trong `source.note`.

### Ảnh
- Ảnh đầy đủ: lưu ngoài repo (Drive/S3/...), điền `images[].url`.
- Ảnh trong repo: đặt tại `images/<id>.jpg` (nén, < 300KB) và điền `images[].path`.
- Mỗi món có ít nhất 1 ảnh; đánh dấu `is_primary: true` cho ảnh đại diện.

### Cách đóng góp
1. Copy một món có sẵn trong `clean/` (vd. `ba-chi-kho-mam-ruoc.json`) thành `clean/<id>.json`.
2. Điền dữ liệu; đảm bảo mọi `ingredient_id` có trong `catalog/ingredients.json` (thêm alias/id mới vào catalog nếu cần).
3. Chạy validate: `node dataset/validate.mjs`.
4. Commit. Quy ước message: `data: add <ten-mon>` / `data: update <ten-mon>` / `catalog: add <nguyen-lieu>`.

## Validate

```sh
node dataset/validate.mjs
```

Script kiểm tra: JSON hợp lệ, đúng schema (field bắt buộc/kiểu/enum/pattern), `id` khớp tên file, và `ingredient_id` tồn tại trong catalog. (Không cần cài thêm dependency.)
