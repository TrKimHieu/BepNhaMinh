# Phân công & tiến độ — Giai đoạn 1.1 (Dataset món ăn)

Cập nhật: sau khi Hiệu đã merge `data/dataset-setup`.
Hướng dẫn đầy đủ: `dataset/README.md`. Checklist nhanh: `dataset/CONTRIBUTING.md`.
Việc cần sửa trước kickoff: `dataset/SCHEMA-GAPS.md`.

---

## 1. Hiện trạng (đã có)

| Hạng mục | Trạng thái |
|---|---|
| Cấu trúc `dataset/{raw,clean,images,catalog,schema}` | ✅ |
| `schema/dish.schema.json` | ✅ (còn lỗ hổng, xem SCHEMA-GAPS) |
| `catalog/ingredients.json` | ⚠️ mới 19 nguyên liệu — **thiếu nặng** |
| Món mẫu | ⚠️ 3 món: 1 thịt kho, 1 canh, 1 cháo → thiếu mẫu cho San & Hoàng |
| `validate.mjs` | ✅ chạy được, đã gắn vào CI |
| `resize-images.ps1` | ✅ |
| CI chạy `node dataset/validate.mjs` | ✅ (`.github/workflows/ci.yml`) |
| Quy ước tên file/commit | ✅ (`dataset/README.md`) |

Kết luận: **hạ tầng xong, dữ liệu chưa có.** Nút thắt là catalog + 4 slot enum còn thiếu, không phải schema tổng thể.

---

## 2. Chỉ tiêu số lượng

Tổng mục tiêu: **205 món**. Mỗi nhóm 40–45 món, chia 3 miền.

| Người | Nhóm món | Chỉ tiêu | Chi tiết |
|---|---|---|---|
| **Vũ** | Mặn chính — thịt | 45 | heo 15, bò 10, gà 12, vịt 8 |
| **San** | Mặn chính — cá/hải sản/trứng/đậu hũ | 40 | cá 16, hải sản 12, trứng 6, đậu hũ 6 |
| **Minh** | Canh & lẩu/súp | 40 | canh 24, lẩu 8, súp/cháo 8 |
| **Hoàng** | Xào & rau/luộc/hấp | 40 | xào 18, luộc 10, hấp 6, rau trộn 6 |
| **Long** | Dưa muối/ăn kèm, món sáng, tráng miệng | 40 | dưa muối/ăn kèm 14, món sáng 12, tráng miệng 14 |

Quy tắc cân bằng vùng miền (bắt buộc, Hiệu kiểm khi review):

- Mỗi nhóm có **≥ 8 món** mà `region` chứa `bac`, **≥ 8** chứa `trung`, **≥ 8** chứa `nam`.
- Một món có thể tính cho nhiều miền (`["trung","nam"]`).
- Món phổ biến toàn quốc dùng `["quoc_gia"]`, **không** tính vào chỉ tiêu 3 miền ở trên.

---

## 3. Lịch đợt

Mỗi đợt = 1 PR = 10–15 món. Theo dõi tiến độ bằng bảng dưới (tick khi merge).

| Đợt | Thời gian | Nội dung | Ai |
|---|---|---|---|
| **D0** | 1–2 ngày | Chốt gap schema, seed catalog ≥ 120 nguyên liệu, thêm 2 mẫu (`ca-kho-to`, `rau-muong-xao-toi`) | Hiệu + San + Hoàng |
| **D0.5** | 1 ngày | Mỗi người làm **1 món calibrate** (PR riêng, 1 món) để Hiệu chỉnh cách hiểu schema | Cả 5 |
| **Đợt 1** | 2 ngày | 10–12 món/người | Cả 5 |
| **Đợt 2** | 2 ngày | 10–12 món/người | Cả 5 |
| **Đợt 3** | 2 ngày | 10–12 món/người | Cả 5 |
| **Đợt 4** | 2 ngày | Phần còn lại + bù món thiếu miền | Cả 5 |
| **Chốt** | 1 ngày | Review chéo toàn bộ, Hiệu chạy kiểm tra cuối, freeze dataset | Cả nhóm |

Tổng ~12–14 ngày làm việc. Nếu trễ, cắt theo thứ tự: đợt 4 → giảm chỉ tiêu mỗi nhóm 5 món, **không** cắt bước review.

---

## 4. Cặp review chéo

| Người làm | Người review nội dung |
|---|---|
| Vũ | San |
| San | Vũ |
| Minh | Hoàng |
| Hoàng | Minh |
| Long | Hiệu |

- **Hiệu review tất cả** về schema/catalog/đơn vị/trùng lặp — đây là gate cứng.
- Reviewer nội dung kiểm: nguyên liệu có đúng món không, định lượng có hợp lý không, bước nấu có thiếu thao tác quan trọng không, dinh dưỡng có lệch bất thường không (ví dụ 1 khẩu phần canh 900 kcal).
- Reviewer để lại comment theo dòng, không sửa trực tiếp file của người khác.

---

## 5. Định nghĩa hoàn thành (DoD) cho 1 món

Một món chỉ được tính là xong khi:

- [ ] `node dataset/validate.mjs` → `OK` cho file đó.
- [ ] `id` = tên file, không trùng món đã có (kể cả tên gọi khác).
- [ ] `region` đúng, `regional_name` ghi rõ vùng nếu tên khác nhau.
- [ ] `servings` khớp với định lượng nguyên liệu.
- [ ] ≥ 3 nguyên liệu, mọi `ingredient_id` có trong catalog, `name` = `name_canonical`.
- [ ] ≥ 3 bước nấu, mỗi bước có thao tác + thời gian/lửa rõ ràng.
- [ ] Đủ 6 chỉ số dinh dưỡng, có nguồn trong `source.note`.
- [ ] 1 ảnh `is_primary: true`, < 300 KB, có nguồn/bản quyền ghi trong `source.note`.
- [ ] PR đã qua Hiệu + reviewer nội dung.

---

## 6. Quy tắc xử lý rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| **Trùng món giữa 2 người** | Đăng ký món trong bảng "Đang làm" của kênh nhóm trước khi bắt đầu; `git grep -i "<tên>"` trước khi tạo file |
| **Trùng nguyên liệu, khác tên** | Alias, không tạo id mới; nếu 2 id đã tồn tại → Hiệu merge, sửa mọi file tham chiếu |
| **Conflict `ingredients.json`** | Sửa catalog bằng PR riêng, sort theo `ingredient_id`, merge trong 24h; không sửa catalog trong PR 12 món nếu tránh được |
| **Schema thiếu trường** | Không tự sửa schema; báo Hiệu, ghi vào `SCHEMA-GAPS.md` |
| **Không có ảnh hợp lệ** | Tự chụp/ nhờ nhóm; tạm để `url` Drive; **không** dùng ảnh không rõ nguồn |
| **Món quá khó tìm công thức** | Đổi món; ưu tiên món phổ biến, công thức kiểm chứng được |
| **Trễ tiến độ** | Báo sớm trong kênh, cắt theo mục 3, không âm thầm bỏ trống |

---

## 7. Bảng theo dõi (điền khi merge)

| Người | Đợt 0 | Đợt 1 | Đợt 2 | Đợt 3 | Đợt 4 | Tổng |
|---|---|---|---|---|---|---|
| Vũ | ☐ | ☐ | ☐ | ☐ | ☐ | 0/45 |
| San | ☐ | ☐ | ☐ | ☐ | ☐ | 0/40 |
| Minh | ☐ | ☐ | ☐ | ☐ | ☐ | 0/40 |
| Hoàng | ☐ | ☐ | ☐ | ☐ | ☐ | 0/40 |
| Long | ☐ | ☐ | ☐ | ☐ | ☐ | 0/40 |

---

## 8. Việc của Hiệu (gate trước khi mọi người bắt đầu)

1. Sửa `SCHEMA-GAPS.md` mục **G1, G3, G4, G5, G6** (blocking).
2. Seed catalog lên ≥ 120 nguyên liệu, phủ đủ 5 nhóm: thịt/gia cầm, hải sản, trứng–đậu, rau–nấm, gia vị–nước chấm.
3. Thêm 2 món mẫu còn thiếu để mỗi nhóm có template.
4. Thêm `PULL_REQUEST_TEMPLATE.md` + `CODEOWNERS` cho `dataset/` (đề xuất, chưa làm).
5. Chốt ngày kickoff và gửi thông báo (mẫu trong chat).
