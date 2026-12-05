// Khối wireframe dùng chung. Quy tắc layout:
// - Lưới 8pt: khoảng cách chỉ dùng spacing token (4/8/16/24/32).
// - Vùng chạm ≥ 44pt; nút icon nhỏ được nới bằng hitSlop.
// - Tiêu đề section nằm NGOÀI thẻ (Gestalt: nhãn + nội dung nhóm theo khoảng cách).
// - Mỗi màn chỉ 1 CTA chính, đặt ở thanh dưới cố định (vùng ngón cái).
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../../constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const ICON = { sm: 16, md: 20, lg: 24 } as const;
const TOUCH = 44;

/** Khung màn: ScrollView + thanh CTA cố định đáy (nếu có), chừa safe-area. */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={[s.screen, footer ? { paddingBottom: 96 } : null]}>{children}</ScrollView>
      {footer && (
        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>{footer}</View>
      )}
    </View>
  );
}

/** Section = nhãn số + tiêu đề + action phụ, rồi thẻ nội dung. */
export function Block({ n, title, right, children, style, bare }: {
  n?: number; title?: string; right?: ReactNode; children?: ReactNode; style?: ViewStyle; bare?: boolean;
}) {
  return (
    <View style={[{ marginBottom: spacing.lg }, style]}>
      {(title || n !== undefined || right) && (
        <View style={s.sectionHead}>
          <View style={s.row}>
            {n !== undefined && <Text style={s.badge} accessibilityLabel={`Khối ${n}`}>{n}</Text>}
            {title && <Text style={s.sectionTitle} accessibilityRole="header">{title}</Text>}
          </View>
          {right}
        </View>
      )}
      {bare ? children : <View style={s.card}>{children}</View>}
    </View>
  );
}

export function ImgBox({ label, h = 160 }: { label: string; h?: number }) {
  return (
    <View style={[s.img, { height: h }]} accessibilityRole="image" accessibilityLabel={`Ảnh ${label}`}>
      <Ionicons name="image-outline" size={ICON.lg} color={colors.textMuted} />
      <Text style={s.caption}>{label}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={4}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={onPress ? { selected: !!active } : undefined}
      style={({ pressed }) => [s.chip, active && s.chipOn, pressed && { opacity: 0.7 }]}
    >
      {icon && <Ionicons name={icon} size={ICON.sm} color={active ? colors.surface : colors.text} />}
      <Text style={[s.chipText, active && { color: colors.surface }]}>{label}</Text>
    </Pressable>
  );
}

type BtnKind = 'primary' | 'secondary' | 'ghost';
export function Btn({ label, onPress, kind = 'secondary', icon, full, primary }: {
  label: string; onPress?: () => void; kind?: BtnKind; icon?: IconName; full?: boolean; primary?: boolean;
}) {
  const k: BtnKind = primary ? 'primary' : kind;
  const fg = k === 'primary' ? colors.surface : k === 'ghost' ? colors.primary : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, s[`btn_${k}`], full && { flex: 1 }, pressed && { opacity: 0.75 }]}
    >
      {icon && <Ionicons name={icon} size={ICON.md} color={fg} />}
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconBtn({ icon, label, onPress, color = colors.text }: {
  icon: IconName; label: string; onPress?: () => void; color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: colors.primarySoft }]}
    >
      <Ionicons name={icon} size={ICON.lg} color={color} />
    </Pressable>
  );
}

/** Bộ tăng/giảm số người — một mẫu dùng ở mọi màn. */
export function Stepper({ value, onChange, unit }: { value: number; onChange: (v: number) => void; unit: string }) {
  return (
    <View style={[s.row, s.stepper]}>
      <IconBtn icon="remove" label={`Giảm ${unit}`} onPress={() => onChange(Math.max(1, value - 1))} />
      <Text style={[s.body, { minWidth: 72, textAlign: 'center', fontWeight: '600' }]}>{value} {unit}</Text>
      <IconBtn icon="add" label={`Tăng ${unit}`} onPress={() => onChange(value + 1)} />
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.row, s.wrap, style]}>{children}</View>;
}

export function ListItem({ left, sub, right, icon, onPress, last, chevron = !!onPress }: {
  left: string; sub?: string; right?: string; icon?: IconName; onPress?: () => void; last?: boolean; chevron?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [s.item, !last && s.divider, pressed && { backgroundColor: colors.background }]}
    >
      {icon && <Ionicons name={icon} size={ICON.md} color={colors.primary} style={{ marginRight: spacing.md }} />}
      <View style={{ flex: 1 }}>
        <Text style={s.body}>{left}</Text>
        {sub && <Text style={s.caption}>{sub}</Text>}
      </View>
      {right && <Text style={[s.caption, { marginLeft: spacing.sm }]}>{right}</Text>}
      {chevron && <Ionicons name="chevron-forward" size={ICON.sm} color={colors.textMuted} style={{ marginLeft: spacing.xs }} />}
    </Pressable>
  );
}

export const s = StyleSheet.create({
  screen: { padding: spacing.md, paddingBottom: spacing.xl, backgroundColor: colors.background },
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: spacing.sm,
    paddingHorizontal: spacing.md, paddingTop: spacing.sm + 4, backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  sectionHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.sm, minHeight: 28,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  badge: {
    backgroundColor: colors.primarySoft, color: colors.primary, width: 22, height: 22, borderRadius: 11,
    textAlign: 'center', lineHeight: 22, fontSize: 12, fontWeight: '700', marginRight: spacing.sm, overflow: 'hidden',
  },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  img: {
    backgroundColor: colors.border, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
  },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 36,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill,
    paddingHorizontal: spacing.md - 4, marginRight: spacing.sm, marginBottom: spacing.sm, backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.text, borderColor: colors.text },
  chipText: { fontSize: 13, fontWeight: '500', color: colors.text },
  btn: {
    minHeight: TOUCH + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    paddingHorizontal: spacing.md, borderRadius: radius.md,
  },
  btn_primary: { backgroundColor: colors.primary },
  btn_secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  btn_ghost: { minHeight: TOUCH, paddingHorizontal: spacing.sm },
  btnText: { fontSize: 15, fontWeight: '600' },
  iconBtn: { width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, alignItems: 'center', justifyContent: 'center' },
  stepper: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingVertical: spacing.sm },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, lineHeight: 28 },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  small: { fontSize: 13, color: colors.text },
  caption: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  muted: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  input: {
    minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md,
    backgroundColor: colors.surface, color: colors.text, fontSize: 15,
  },
});
