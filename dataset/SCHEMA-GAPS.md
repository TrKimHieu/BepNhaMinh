# Lỗ hổng schema/validator — cần chốt trước kickoff

Phân tích trên `dataset/schema/dish.schema.json`, `dataset/validate.mjs`,
`dataset/catalog/ingredients.json` và 3 món mẫu (2026-12-06).

Lưu ý kỹ thuật: `validate.mjs` là validator tự viết, **chỉ hỗ trợ** một tập con của JSON Schema:
`type`, `required`, `properties`, `additionalProperties`, `enum`, `items`, `minItems`, `uniqueItems`,
`minLength`, `pattern`, `format: uri`, `minimum`, `anyOf` (chỉ kiểm tra key bắt buộc).
**Không hỗ trợ**: `exclusiveMinimum`, `maximum`, `oneOf`, `allOf`, `if/then`, `$ref`, `const`.
→ Mọi ràng buộc mới phải viết thêm code trong `validate.mjs`, không chỉ thêm vào schema.

---

## P0 — chặn tiến độ, phải xong trước D0

### G1. `meal_slots` thiếu slot cho lẩu / súp / món sáng / dưa muối — ✅ đã xong
**Ảnh hưởng:** Minh (lẩu, súp), Long (món sáng, dưa muối) — không có giá trị hợp lệ để dùng.
Trước đây `chao-gao-rang` (món sáng) bị gán `["mon_chinh","mon_nuoc"]` → sai ngữ nghĩa.

Thêm vào enum `meal_slots`:
```
"mon_lau", "mon_sup", "mon_sang", "dua_muoi"
```
Kiểm tra lại 3 món mẫu sau khi thêm (đổi `chao-gao-rang` → `mon_sang`).

### G2. Catalog quá mỏng (19 nguyên liệu)
**Ảnh hưởng:** cả 5 người. Hiện catalog chỉ có thịt ba chỉ, thịt heo xay, mắm ruốc, sả, tỏi, hành tím,
ớt, đường, dầu, tiêu, nước, mồng tơi, nước mắm, hạt nêm, muối, gạo tẻ, gạo nếp, gừng, hành lá.
Thiếu: bò, gà, vịt, cá, tôm, mực, trứng, đậu hũ, cà chua, cà rốt, khoai tây, nấm, bún/miến/phở,
nước dừa, me, tương, mắm tôm, riềng, nghệ, sả băm... → mọi PR sẽ phải sửa catalog.

Cần: ≥ 120 nguyên liệu, phủ 5 nhóm; mỗi nhóm trưởng đề xuất 15–20 nguyên liệu đầu tiên của mình
trước D0 để Hiệu gộp 1 lần, tránh 5 người cùng sửa 1 file.

### G3. `regional_name` là 1 string cho nhiều vùng
**Ảnh hưởng:** yêu cầu "tên/tên vùng miền". Mẫu hiện tại nhồi 2 tên vào 1 chuỗi:
`"Thịt ba rọi kho mắm ruốc (Nam Bộ), Ba chỉ kho ruốc sả (Miền Trung)"` → không parse được, không hiển thị theo vùng được.

Đề xuất: thêm mảng có cấu trúc, giữ `regional_name` làm deprecated:
```json
"regional_names": [
  { "region": "nam",   "name": "Thịt ba rọi kho mắm ruốc" },
  { "region": "trung", "name": "Ba chỉ kho ruốc sả" }
]
```
Ràng buộc: nếu có `regional_names` thì mọi `region` trong mảng phải xuất hiện, và ngược lại.
Schema: `type: array`, `items` object có `region` + `name`, `additionalProperties: false`.
Validator: thêm check chéo với `region`.

---

## P1 — phải xong trước PR dữ liệu đầu tiên

### G4. `unit` không có allowlist, `quantity` cho phép 0
Hiện `unit` là string tự do → sẽ có `g`, `gram`, `G`, `muỗng`, `muỗng canh`, `tbsp` trong cùng dataset.
`quantity: {"minimum": 0}` cho phép món không có muối vẫn pass.

Đề xuất:
- `unit` → `enum`: `g`, `ml`, `muong_canh`, `muong_ca_phe`, `chen`, `cai`, `qua`, `cu`, `tep`,
  `nhanh`, `la`, `mieng`, `bo`, `lon`, `goi`, `bat`.
- Thêm check trong validator: nguyên liệu `is_optional: false` phải có `quantity > 0`
  (không dùng `exclusiveMinimum` được, phải code).

### G5. Không phát hiện trùng món
Hai người có thể tạo `thit-kho-tau` và `thit-kho-nuoc-dua` cho cùng một món, hoặc cùng tên khác id.
`validate.mjs` hiện chỉ kiểm tra `id` khớp tên file.

Đề xuất thêm vào `validate.mjs`:
- Chuẩn hoá `name` (bỏ dấu, lowercase, bỏ khoảng trắng thừa) → báo lỗi nếu trùng giữa 2 file.
- Cảnh báo (không fail) nếu `name` của món A là substring của món B → để Hiệu review tay.
- Cảnh báo nếu `regional_names[].name` trùng với `name` của món khác.

### G6. Catalog không kiểm tra alias/category trùng
- `aliases` chưa check trùng giữa các `ingredient_id` → "ba rọi" có thể map vào 2 nguyên liệu khác nhau.
- `category` là string tự do → `thit` vs `meat` vs `Thịt`.

Đề xuất trong `validate.mjs`:
- Alias chuẩn hoá (bỏ dấu, lowercase) phải **duy nhất toàn catalog**, và không trùng `name_canonical` của id khác.
- `name_canonical` duy nhất sau chuẩn hoá.
- `category` → enum: `thit`, `hai_san`, `trung_sua`, `dau_hu`, `rau_cu`, `nam`, `hat`, `gia_vi`,
  `nuoc_cham`, `trai_cay`, `khac`.

### G7. `name` trong ingredient không được đối chiếu catalog
Validator chỉ kiểm tra `ingredient_id` tồn tại. `name` có thể ghi "Thịt ba rọi" trong khi
`name_canonical` là "Thịt ba chỉ" → lệch hiển thị.

Đề xuất: lỗi nếu `ing.name !== catalog[ing.ingredient_id].name_canonical`.
(Nếu muốn cho phép, đổi thành warning + in danh sách để Hiệu xử lý.)

---

## P2 — làm trong lúc thu thập, không chặn dữ liệu

### G8. Ảnh không có trường bản quyền/tác giả
`images[]` có `url/path/alt/is_primary`, `additionalProperties: false`.
Yêu cầu "đầy đủ hình ảnh" đi kèm rủi ro bản quyền nếu lấy ảnh web.

Đề xuất thêm vào `images[]`: `credit` (string), `license` (enum: `tu_chup`, `cc0`, `cc_by`,
`duoc_phep`, `khac`).
Trong lúc chờ: ghi nguồn ảnh vào `source.note` (đã ghi trong CONTRIBUTING).

### G9. Dinh dưỡng không có metadata nguồn/phương pháp
`source.note` là free text; không lọc được món "ước tính" vs "số liệu nhà sản xuất".

Đề xuất thêm object `nutrition_meta`:
```json
{ "basis": "per_serving", "method": "uoc_tinh", "reference": "Bang TPDD VN 2017" }
```
`method` enum: `tinh_toan`, `uoc_tinh`, `nha_san_xuat`, `phan_mem`.

### G10. Không có trạng thái review trong file
Không biết món nào đã review, ai làm. Hiện theo dõi qua PR + `ASSIGNMENT.md` — chấp nhận được
cho 1.1. Nếu muốn lưu trong file: thêm `meta: { contributor, reviewed_by, batch }` (P3).

---

## P3 — thuộc giai đoạn ERD/Prototype, chỉ cần ghi nhận

### G11. Dataset không map được sang `Recipe` hiện tại
`backend/prisma/schema.prisma`:
```
Recipe { title, imageUrl?, servings, steps String[], ingredients RecipeIngredient[] }
RecipeIngredient { name, ... }
```
Thiếu: `region`, `meal_slots`, `tags`, `time`, `difficulty`, `nutrition*`, `ingredient_id` (chỉ có `name`),
`regional_name`. `steps` là `String[]` trong khi dataset là object `{step, instruction, duration_minutes}`.

→ Cần ADR mapping (dataset là nguồn chuẩn, DB migrate theo) trước khi làm seed/import.
Không chặn 1.1, nhưng nếu bỏ qua thì bước ERD sẽ phải sửa lại toàn bộ dataset.
