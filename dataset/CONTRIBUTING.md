# Checklist trước khi push

Bản 1 trang. Cách làm chi tiết, giải thích từng trường: **`README.md`** (cùng thư mục).
Chỉ tiêu, lịch đợt, cặp review: `ASSIGNMENT.md`.

---

## Trước khi bắt đầu đợt

- [ ] `git switch main && git pull`
- [ ] `node dataset/validate.mjs` → `ALL OK`
- [ ] Đã đọc mục 5 + 6 + 7 của `README.md` (trường, enum, đơn vị)
- [ ] Tạo nhánh: `git switch -c data/<ten>/dot-<n>`
- [ ] Đã đăng ký món sẽ làm trong kênh nhóm (tránh trùng)

## Mỗi món — 6 bước

```powershell
cp dataset/clean/_template.json dataset/clean/<id>.json
# điền dữ liệu...
node dataset/validate.mjs
pwsh -File dataset/resize-images.ps1
git add dataset/clean/<id>.json dataset/images/<id>.jpg
git commit -m "data: add <tên món>"
```

## Checklist từng món

- [ ] `id` = tên file, kebab-case không dấu
- [ ] `name` là tên phổ biến nhất; tên vùng khác để ở `regional_name`
- [ ] `region` đúng (không dùng `quoc_gia` + miền cụ thể cùng lúc)
- [ ] `meal_slots` đúng vai trò trong mâm cơm
- [ ] `servings` khớp với định lượng nguyên liệu
- [ ] Mọi `ingredient_id` có trong `catalog/ingredients.json`
- [ ] `name` của nguyên liệu = `name_canonical` (không dùng alias)
- [ ] `unit` nằm trong danh sách mục 7 của `README.md`
- [ ] Nguyên liệu không bắt buộc có `is_optional: true`
- [ ] Đủ 6 chỉ số dinh dưỡng, đã chia theo `servings`, có nguồn ở `source.note`
- [ ] ≥ 3 bước nấu, mỗi bước có thao tác + lửa/thời gian
- [ ] ≥ 1 ảnh, `is_primary: true`, file < 300 KB, có nguồn ảnh
- [ ] Không sửa `schema/` hay `validate.mjs`
- [ ] Không tự tạo nguyên liệu mới nếu chỉ là tên gọi khác → thêm alias

## Checklist trước khi mở PR

- [ ] PR theo đợt 10–15 món (trừ món calibrate đầu tiên)
- [ ] `node dataset/validate.mjs` → `ALL OK` (chạy lại sau khi pull mới nhất)
- [ ] Không có file rác: ảnh gốc, `_template.json` copy dư, file nháp
- [ ] Commit message đúng: `data: add <món>` / `catalog: add <nguyên liệu>`
- [ ] PR description có danh sách món + checklist này
- [ ] Gán reviewer: Hiệu (schema/catalog) + người cặp theo `ASSIGNMENT.md`

## Không được làm

- Sửa `schema/dish.schema.json` hoặc `validate.mjs` để file mình pass.
- Commit ảnh full-size hoặc ảnh không rõ nguồn.
- Tạo `ingredient_id` mới cho tên gọi khác của nguyên liệu đã có.
- Merge khi còn comment chưa resolve.

## Gặp lỗi?

1. Đọc bảng lỗi ở mục 10 của `README.md`.
2. Không hiểu → gửi nguyên dòng lỗi + tên file vào kênh nhóm.
3. Thiếu trường/ slot → đọc `SCHEMA-GAPS.md` trước khi báo.
