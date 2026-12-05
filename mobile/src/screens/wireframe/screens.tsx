// Wireframe click được cho buổi bàn luận layout. Throwaway: dữ liệu giả, không gọi API.
import { Ionicons } from '@expo/vector-icons';
import { MEAL_TYPES, MEAL_TYPE_LABEL, type MealType } from '@bepnhaminh/shared';
import { useNavigation, type RouteProp, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import type { RootStackParamList } from '../../navigation/RootNavigator';
import {
  DISHES, FAMILY, INGREDIENT_FILTERS, REGION_FILTERS, TASTE_FILTERS, TODAY_PLAN, TRAYS, getDish, getTray,
} from './mockData';
import { Block, Btn, Chip, ICON, IconBtn, type IconName, ImgBox, ListItem, Row, Screen, Stepper, s } from './ui';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const useNav = () => useNavigation<Nav>();
const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MEAL_ICON: Record<MealType, IconName> = {
  breakfast: 'sunny-outline', lunch: 'restaurant-outline', dinner: 'moon-outline', snack: 'cafe-outline',
};

function weekOf(base: Date) {
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

/* ---------- (1) Trang chủ ----------
 * Thứ tự theo tần suất dùng: ngày → ăn gì → kế hoạch → ghi chú.
 * Lịch tuần cố định trên đỉnh để luôn biết đang xem ngày nào. */
export function WfHomeScreen() {
  const nav = useNav();
  const [weekShift, setWeekShift] = useState(0);
  const [selected, setSelected] = useState(new Date().toDateString());
  const base = new Date();
  base.setDate(base.getDate() + weekShift * 7);
  const week = weekOf(base);
  const tray = TRAYS[0]!;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ backgroundColor: colors.surface, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm, borderBottomWidth: 0.5, borderColor: colors.border }}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <IconBtn icon="chevron-back" label="Tuần trước" onPress={() => setWeekShift(weekShift - 1)} />
          <View style={s.row}>
            <Text style={s.badge}>1</Text>
            <Text style={[s.body, { fontWeight: '600' }]}>Tháng {week[0]!.getMonth() + 1}, {week[0]!.getFullYear()}</Text>
          </View>
          <IconBtn icon="chevron-forward" label="Tuần sau" onPress={() => setWeekShift(weekShift + 1)} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          {week.map((d, i) => {
            const on = d.toDateString() === selected;
            const hasPlan = i < 4; // giả lập: ngày đã có plan
            return (
              <Pressable
                key={i}
                onPress={() => setSelected(d.toDateString())}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${DAYS[i]} ngày ${d.getDate()}`}
                style={{
                  flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.md, minHeight: 56,
                  backgroundColor: on ? colors.primary : 'transparent',
                }}
              >
                <Text style={[s.caption, on && { color: colors.surface }]}>{DAYS[i]}</Text>
                <Text style={[s.body, { fontWeight: '700' }, on && { color: colors.surface }]}>{d.getDate()}</Text>
                <View style={{ width: 4, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: hasPlan ? (on ? colors.surface : colors.primary) : 'transparent' }} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={s.screen}>
        <Block n={2} title="Hôm nay ăn gì?" right={<Btn kind="ghost" icon="refresh" label="Đổi mâm" />}>
          <TrayCarousel dishIds={tray.dishIds} />
          <View style={[s.row, { gap: spacing.sm, marginTop: spacing.md }]}>
            <Btn full label="Xem cả mâm" onPress={() => nav.navigate('TrayDetail', { id: tray.id })} />
            <Btn full primary icon="flame-outline" label="Nấu mâm này" onPress={() => nav.navigate('Cooking', { dishIds: tray.dishIds })} />
          </View>
        </Block>

        <Block n={3} title="Kế hoạch trong ngày">
          {MEAL_TYPES.map((m, i) => (
            <ListItem
              key={m}
              icon={MEAL_ICON[m]}
              left={MEAL_TYPE_LABEL[m]}
              sub={TODAY_PLAN[m] ?? 'Chưa có món — chạm để thêm'}
              last={i === MEAL_TYPES.length - 1}
              onPress={() => nav.navigate('MealEdit', { meal: MEAL_TYPE_LABEL[m] })}
            />
          ))}
        </Block>

        <Block n={4} title="Ghi chú">
          <TextInput
            style={[s.input, { minHeight: 88, paddingTop: spacing.sm, textAlignVertical: 'top' }]}
            multiline
            accessibilityLabel="Ghi chú cho ngày đang chọn"
            placeholder="Ví dụ: tối nay có khách, nấu thêm 2 suất"
            placeholderTextColor={colors.textMuted}
          />
        </Block>
      </ScrollView>
    </View>
  );
}

function TrayCarousel({ dishIds }: { dishIds: string[] }) {
  const nav = useNav();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const [w, setW] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Tự chuyển món mỗi 5s; dừng khi user đang vuốt hoặc mở chi tiết.
  useEffect(() => {
    if (paused || expanded || !w) return;
    const t = setInterval(() => {
      setPage((p) => {
        const next = (p + 1) % dishIds.length;
        ref.current?.scrollTo({ x: next * w, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(t);
  }, [paused, expanded, w, dishIds.length]);

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setPaused(true)}
        onMomentumScrollEnd={(e) => {
          setPage(Math.round(e.nativeEvent.contentOffset.x / w));
          setPaused(false);
        }}
      >
        {dishIds.map((id, idx) => {
          const d = getDish(id);
          const open = expanded === id;
          return (
            <View key={id} style={{ width: w }}>
              <Pressable onPress={() => nav.navigate('DishDetail', { id })} accessibilityRole="button" accessibilityLabel={`Mở ${d.name}`}>
                <ImgBox label={d.name} h={180} />
              </Pressable>
              <View style={[s.row, { justifyContent: 'space-between', marginTop: spacing.md }]}>
                <Text style={[s.title, { flex: 1 }]}>{d.name}</Text>
                <Text style={s.caption}>Món {idx + 1}/{dishIds.length}</Text>
              </View>
              <Text style={[s.caption, { marginBottom: spacing.sm }]}>~{d.kcal} kcal/người · {d.taste}</Text>
              <Row>{d.nutrients.map((n) => <Chip key={n} label={n} />)}</Row>
              <Text style={s.body}>
                <Text style={{ fontWeight: '600' }}>Nguyên liệu chính: </Text>{d.mainIngredients.join(', ')}
              </Text>
              <Pressable
                onPress={() => setExpanded(open ? null : id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                style={[s.row, { minHeight: 44, gap: spacing.xs }]}
              >
                <Text style={[s.body, { color: colors.primary, fontWeight: '600' }]}>{open ? 'Thu gọn' : 'Chi tiết nguyên liệu'}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={ICON.sm} color={colors.primary} />
              </Pressable>
              {open && d.ingredients.map((i) => (
                <Text key={i.name} style={s.caption}>• {i.name}: {i.amountPerPerson} {i.unit}/người</Text>
              ))}
            </View>
          );
        })}
      </ScrollView>
      <View style={[s.row, { justifyContent: 'center', marginTop: spacing.sm }]}>
        {dishIds.map((id, i) => (
          <View key={id} style={{
            width: i === page ? 16 : 6, height: 6, borderRadius: 3, marginHorizontal: 3,
            backgroundColor: i === page ? colors.primary : colors.border,
          }} />
        ))}
      </View>
    </View>
  );
}

export function WfMealEditScreen() {
  const { meal } = useRoute<RouteProp<RootStackParamList, 'MealEdit'>>().params;
  const nav = useNav();
  const [people, setPeople] = useState(3);
  return (
    <Screen footer={<Btn full primary label="Lưu bữa" onPress={() => nav.goBack()} />}>
      <Block n={1} title={`Bữa ${meal}`}>
        {DISHES.slice(0, 2).map((d) => (
          <View key={d.id} style={[s.row, s.divider]}>
            <View style={{ flex: 1 }}>
              <ListItem left={d.name} sub={`${d.kcal} kcal`} onPress={() => nav.navigate('DishDetail', { id: d.id })} last />
            </View>
            <IconBtn icon="trash-outline" label={`Xoá ${d.name}`} color={colors.danger} />
          </View>
        ))}
        <View style={[s.row, { gap: spacing.sm, marginTop: spacing.md }]}>
          <Btn full icon="add" label="Thêm món" onPress={() => nav.navigate('Tabs', { screen: 'Explore' })} />
          <Btn full icon="grid-outline" label="Chọn mâm" />
        </View>
      </Block>
      <Block n={2} title="Số người ăn">
        <Stepper value={people} onChange={setPeople} unit="người" />
      </Block>
    </Screen>
  );
}

/* ---------- (2) Khám phá ----------
 * Tìm kiếm → phân loại (tab) → lọc → kết quả: đi từ rộng đến hẹp. */
export function WfExploreScreen() {
  const nav = useNav();
  const [tab, setTab] = useState<'dish' | 'tray'>('dish');
  const [filters, setFilters] = useState<string[]>([]);
  const toggle = (f: string) => setFilters((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));
  const second = tab === 'dish' ? TASTE_FILTERS : REGION_FILTERS;

  return (
    <ScrollView contentContainerStyle={[s.screen, { paddingTop: 0 }]} stickyHeaderIndices={[0]}>
      <View style={{ backgroundColor: colors.background, paddingTop: spacing.md }}>
        <View style={[s.row, s.input, { gap: spacing.sm }]}>
          <Ionicons name="search" size={ICON.md} color={colors.textMuted} />
          <TextInput
            style={{ flex: 1, fontSize: 15, color: colors.text }}
            accessibilityLabel="Tìm kiếm"
            placeholder="Tìm món, mâm cơm, nguyên liệu"
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <View style={{ flexDirection: 'row', marginTop: spacing.sm, backgroundColor: colors.border, borderRadius: radius.md, padding: 3 }}>
          {(['dish', 'tray'] as const).map((t) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              onPress={() => { setTab(t); setFilters([]); }}
              style={{ flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, backgroundColor: tab === t ? colors.surface : 'transparent' }}
            >
              <Text style={[s.body, { fontWeight: '600' }]}>{t === 'dish' ? 'Món ăn' : 'Mâm cơm'}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
          {INGREDIENT_FILTERS.map((f) => <Chip key={f} label={f} active={filters.includes(f)} onPress={() => toggle(f)} />)}
          <View style={{ width: 1, backgroundColor: colors.border, marginRight: spacing.sm, marginBottom: spacing.sm }} />
          {second.map((f) => <Chip key={f} label={f} active={filters.includes(f)} onPress={() => toggle(f)} />)}
        </ScrollView>
        <Text style={[s.caption, { marginBottom: spacing.sm }]}>
          Lọc theo nguyên liệu · {tab === 'dish' ? 'khẩu vị' : 'vùng miền'}{filters.length ? ` — đang chọn ${filters.length}` : ''}
        </Text>
      </View>

      <Block title={tab === 'dish' ? 'Gợi ý món ăn' : 'Gợi ý mâm cơm'} bare>
        {tab === 'dish' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {DISHES.map((d) => (
              <Pressable key={d.id} accessibilityRole="button" style={[s.card, { width: '48%', marginBottom: spacing.md, padding: spacing.sm }]} onPress={() => nav.navigate('DishDetail', { id: d.id })}>
                <ImgBox label={d.name} h={110} />
                <Text style={[s.body, { fontWeight: '600', marginTop: spacing.sm }]} numberOfLines={1}>{d.name}</Text>
                <Text style={s.caption}>{d.taste} · {d.kcal} kcal</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          TRAYS.map((t) => (
            <Pressable key={t.id} accessibilityRole="button" style={[s.card, { marginBottom: spacing.md, padding: spacing.sm }]} onPress={() => nav.navigate('TrayDetail', { id: t.id })}>
              <ImgBox label={t.name} h={140} />
              <Text style={[s.body, { fontWeight: '600', marginTop: spacing.sm }]}>{t.name}</Text>
              <Text style={s.caption}>{t.region} · {t.dishIds.length} món · ~{t.minutes} phút</Text>
            </Pressable>
          ))
        )}
      </Block>
    </ScrollView>
  );
}

export function WfDishDetailScreen() {
  const { id } = useRoute<RouteProp<RootStackParamList, 'DishDetail'>>().params;
  const d = getDish(id);
  const [people, setPeople] = useState(3);
  return (
    <Screen footer={<Btn full primary icon="add" label="Thêm vào bữa" />}>
      <ImgBox label={d.name} h={220} />
      <Text style={[s.title, { marginTop: spacing.md }]}>{d.name}</Text>
      <Text style={[s.caption, { marginBottom: spacing.lg }]}>{d.taste} · {d.kcal} kcal/người · {d.steps.length} bước</Text>

      <Block n={1} title="Dinh dưỡng" bare>
        <Row>{d.nutrients.map((n) => <Chip key={n} label={n} />)}</Row>
      </Block>
      <Block n={2} title="Nguyên liệu">
        <View style={{ marginBottom: spacing.sm }}><Stepper value={people} onChange={setPeople} unit="người" /></View>
        {d.ingredients.map((i, k) => (
          <ListItem key={i.name} left={i.name} right={`${+(i.amountPerPerson * people).toFixed(1)} ${i.unit}`} last={k === d.ingredients.length - 1} />
        ))}
        <Btn kind="ghost" icon="cart-outline" label="Thêm vào danh sách đi chợ" />
      </Block>
      <Block n={3} title="Cách nấu">
        {d.steps.map((st, i) => (
          <View key={i} style={[s.row, { alignItems: 'flex-start', marginBottom: spacing.sm }]}>
            <Text style={s.badge}>{i + 1}</Text>
            <Text style={[s.body, { flex: 1 }]}>{st}</Text>
          </View>
        ))}
      </Block>
    </Screen>
  );
}

export function WfTrayDetailScreen() {
  const { id } = useRoute<RouteProp<RootStackParamList, 'TrayDetail'>>().params;
  const nav = useNav();
  const t = getTray(id);
  const dishes = t.dishIds.map(getDish);
  return (
    <Screen footer={<>
      <Btn full icon="flame-outline" label="Nấu" onPress={() => nav.navigate('Cooking', { dishIds: t.dishIds })} />
      <Btn full primary icon="add" label="Thêm vào bữa" />
    </>}>
      <ImgBox label={t.name} h={200} />
      <Text style={[s.title, { marginTop: spacing.md }]}>{t.name}</Text>
      <Text style={[s.caption, { marginBottom: spacing.lg }]}>
        {t.region} · {dishes.length} món · ~{t.minutes} phút · {dishes.reduce((a, d) => a + d.kcal, 0)} kcal/người
      </Text>
      <Block n={1} title="Các món trong mâm">
        {dishes.map((d, i) => (
          <ListItem key={d.id} left={d.name} sub={`${d.taste} · ${d.kcal} kcal`} last={i === dishes.length - 1} onPress={() => nav.navigate('DishDetail', { id: d.id })} />
        ))}
      </Block>
      <Block n={2} title="Dinh dưỡng cả mâm" bare>
        <Row>{[...new Set(dishes.flatMap((d) => d.nutrients))].map((n) => <Chip key={n} label={n} />)}</Row>
      </Block>
    </Screen>
  );
}

/* ---------- (5) Màn nấu từng bước ----------
 * Chế độ "tay bẩn": chữ to, nút lớn ở đáy, mỗi màn một việc. */
export function WfCookingScreen() {
  const { dishIds } = useRoute<RouteProp<RootStackParamList, 'Cooking'>>().params;
  const dishes = dishIds.map(getDish);
  // shortcut: xếp xen kẽ bước giữa các món; thuật toán tối ưu thật bàn sau.
  const plan: { dish: string; step: string }[] = [];
  const maxLen = Math.max(...dishes.map((d) => d.steps.length));
  for (let i = 0; i < maxLen; i++) dishes.forEach((d) => { const st = d.steps[i]; if (st) plan.push({ dish: d.name, step: st }); });
  const [cur, setCur] = useState(0);
  const step = plan[cur]!;

  return (
    <Screen footer={<>
      <Btn full icon="chevron-back" label="Trước" onPress={() => setCur(Math.max(0, cur - 1))} />
      <Btn full primary label={cur === plan.length - 1 ? 'Hoàn thành' : 'Bước tiếp'} onPress={() => setCur(Math.min(plan.length - 1, cur + 1))} />
    </>}>
      <Text style={s.caption}>Bước {cur + 1}/{plan.length}</Text>
      <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, marginTop: spacing.xs, marginBottom: spacing.lg }}>
        <View style={{ height: 6, width: `${((cur + 1) / plan.length) * 100}%`, backgroundColor: colors.primary, borderRadius: 3 }} />
      </View>

      <Block n={1}>
        <Row><Chip label={step.dish} /></Row>
        <Text style={[s.title, { fontSize: 26, lineHeight: 34, marginBottom: spacing.md }]}>{step.step}</Text>
        <ImgBox label="minh hoạ bước" h={140} />
        <View style={[s.row, { gap: spacing.sm, marginTop: spacing.md }]}>
          <Btn full icon="timer-outline" label="Hẹn giờ" />
          <Btn full icon="volume-high-outline" label="Đọc to" />
        </View>
      </Block>

      <Block n={2} title="Lộ trình">
        {plan.map((p, i) => (
          <ListItem
            key={i}
            icon={i < cur ? 'checkmark-circle' : i === cur ? 'radio-button-on' : 'ellipse-outline'}
            left={p.step}
            sub={p.dish}
            last={i === plan.length - 1}
            onPress={() => setCur(i)}
            chevron={false}
          />
        ))}
      </Block>
    </Screen>
  );
}

/* ---------- (4) Đi chợ ---------- */
export function WfMarketScreen() {
  const [range, setRange] = useState<'today' | 'pick'>('today');
  const [done, setDone] = useState<string[]>([]);
  const items = DISHES.flatMap((d) => d.ingredients.map((i) => ({ key: `${d.id}-${i.name}`, name: i.name, qty: `${+(i.amountPerPerson * 3).toFixed(1)} ${i.unit}` })));
  const left = items.filter((i) => !done.includes(i.key)).length;
  return (
    <Screen>
      <Block n={1} title="Mua cho" bare>
        <Row>
          <Chip icon="today-outline" label="Hôm nay" active={range === 'today'} onPress={() => setRange('today')} />
          <Chip icon="calendar-outline" label="Nhiều ngày" active={range === 'pick'} onPress={() => setRange('pick')} />
        </Row>
        {range === 'pick' && <Row>{DAYS.map((d) => <Chip key={d} label={d} onPress={() => {}} />)}</Row>}
      </Block>
      <Block n={2} title={`Cần mua · còn ${left}/${items.length}`} right={<Btn kind="ghost" icon="add" label="Thêm" />}>
        {items.map((it, k) => {
          const on = done.includes(it.key);
          return (
            <ListItem
              key={it.key}
              icon={on ? 'checkbox' : 'square-outline'}
              left={it.name}
              right={it.qty}
              chevron={false}
              last={k === items.length - 1}
              onPress={() => setDone(on ? done.filter((x) => x !== it.key) : [...done, it.key])}
            />
          );
        })}
      </Block>
      <Block n={3} title="Để bàn thêm">
        <Text style={s.caption}>Gom theo nhóm (thịt/cá/rau), chia sẻ danh sách cho người nhà, ước tính tiền.</Text>
      </Block>
    </Screen>
  );
}

/* ---------- (3) Hồ sơ ---------- */
export function WfProfileScreen() {
  const nav = useNav();
  const [noti, setNoti] = useState(true);
  return (
    <Screen>
      <Block n={1}>
        <View style={[s.row, { gap: spacing.md }]}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="person" size={ICON.lg} color={colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.body, { fontWeight: '700', fontSize: 17 }]}>Nguyễn Văn A</Text>
            <Text style={s.caption}>email@example.com</Text>
          </View>
          <IconBtn icon="create-outline" label="Sửa thông tin" />
        </View>
      </Block>
      <Block n={2} title="Gia đình" right={<Btn kind="ghost" icon="person-add-outline" label="Thêm" />}>
        {FAMILY.map((f, i) => <ListItem key={f.name} icon="person-circle-outline" left={f.name} sub={f.note} last={i === FAMILY.length - 1} onPress={() => {}} />)}
      </Block>
      <Block n={3} title="Cài đặt">
        <View style={[s.row, s.divider, { minHeight: 52 }]}>
          <Ionicons name="notifications-outline" size={ICON.md} color={colors.primary} style={{ marginRight: spacing.md }} />
          <Text style={[s.body, { flex: 1 }]}>Nhắc giờ ăn</Text>
          <Switch value={noti} onValueChange={setNoti} accessibilityLabel="Nhắc giờ ăn" />
        </View>
        <ListItem icon="nutrition-outline" left="Khẩu vị & dị ứng" onPress={() => {}} />
        <ListItem icon="language-outline" left="Ngôn ngữ" right="Tiếng Việt" onPress={() => {}} />
        <ListItem icon="server-outline" left="Kiểm tra kết nối server" onPress={() => nav.navigate('Home')} last />
      </Block>
      <Btn kind="ghost" icon="log-out-outline" label="Đăng xuất" />
    </Screen>
  );
}

/* ---------- (6) Tiện ích: mở từ nút góc trên ---------- */
export function WfExtensionsScreen() {
  const tools: [IconName, string, string][] = [
    ['mic-outline', 'Giọng nói', 'Hỏi "hôm nay ăn gì?"'],
    ['camera-outline', 'Camera', 'Chụp tủ lạnh, gợi ý món'],
    ['receipt-outline', 'Quét hoá đơn', 'Thêm nguyên liệu đã mua'],
    ['sparkles-outline', 'Tạo mâm nhanh', 'Từ nguyên liệu có sẵn'],
  ];
  return (
    <Screen>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {tools.map(([icon, name, desc]) => (
          <Pressable key={name} accessibilityRole="button" style={({ pressed }) => [s.card, { width: '48%', marginBottom: spacing.md, minHeight: 120 }, pressed && { opacity: 0.7 }]}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
              <Ionicons name={icon} size={ICON.lg} color={colors.primary} />
            </View>
            <Text style={[s.body, { fontWeight: '600' }]}>{name}</Text>
            <Text style={s.caption}>{desc}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.caption}>Wireframe: các tiện ích chưa có chức năng.</Text>
    </Screen>
  );
}

/* ---------- (5) Tab Nấu ăn: chọn món/mâm rồi vào lộ trình nấu ---------- */
export function WfCookHubScreen() {
  const nav = useNav();
  const [source, setSource] = useState<'plan' | 'tray' | 'free'>('plan');
  const [picked, setPicked] = useState<string[]>(TRAYS[0]!.dishIds);
  const [people, setPeople] = useState(3);
  const toggle = (id: string) => setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const totalSteps = picked.map(getDish).reduce((a, d) => a + d.steps.length, 0);

  return (
    <Screen footer={
      <Btn full primary icon="flame-outline" label={`Bắt đầu nấu ${picked.length} món`} onPress={() => picked.length && nav.navigate('Cooking', { dishIds: picked })} />
    }>
      <Block n={1} title="Đang nấu dở" bare>
        <Pressable accessibilityRole="button" style={[s.card, s.row, { gap: spacing.md, backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }]}>
          <Ionicons name="play-circle" size={32} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[s.body, { fontWeight: '600' }]}>Mâm cơm miền Nam</Text>
            <Text style={s.caption}>Bước 4/11 · chạm để tiếp tục</Text>
          </View>
        </Pressable>
      </Block>

      <Block n={2} title="Nấu từ đâu?" bare>
        <Row>
          <Chip icon="calendar-outline" label="Bữa trong plan" active={source === 'plan'} onPress={() => setSource('plan')} />
          <Chip icon="grid-outline" label="Mâm cơm" active={source === 'tray'} onPress={() => setSource('tray')} />
          <Chip icon="list-outline" label="Tự chọn" active={source === 'free'} onPress={() => setSource('free')} />
        </Row>
        {source === 'plan' && <Row>{MEAL_TYPES.map((m) => <Chip key={m} label={MEAL_TYPE_LABEL[m]} active={m === 'lunch'} onPress={() => {}} />)}</Row>}
        {source === 'tray' && (
          <View style={s.card}>
            {TRAYS.map((t, i) => <ListItem key={t.id} left={t.name} sub={`${t.dishIds.length} món`} last={i === TRAYS.length - 1} onPress={() => setPicked(t.dishIds)} />)}
          </View>
        )}
      </Block>

      <Block n={3} title={`Món sẽ nấu · ${picked.length}`}>
        {DISHES.map((d, i) => (
          <ListItem key={d.id} icon={picked.includes(d.id) ? 'checkbox' : 'square-outline'} left={d.name} right={`${d.steps.length} bước`} chevron={false} last={i === DISHES.length - 1} onPress={() => toggle(d.id)} />
        ))}
      </Block>

      <Block n={4} title="Chuẩn bị">
        <Stepper value={people} onChange={setPeople} unit="người" />
        <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
          <Text style={s.body}>{totalSteps} bước gộp · khoảng {totalSteps * 6} phút</Text>
          <Text style={s.caption}>Món lâu (kho, hầm) làm trước, món xào làm cuối.</Text>
        </View>
        <Btn kind="ghost" icon="checkbox-outline" label="Checklist nguyên liệu & dụng cụ" />
      </Block>
    </Screen>
  );
}
