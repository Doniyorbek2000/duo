import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { GeometricPattern } from '@/components/Decor';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { RADIUS, SPACE, usePalette } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children,
  scroll = true,
  padded = true,
  pattern = true,
  contentStyle,
  scrollProps,
  edges = ['top'],
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  pattern?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollProps?: ScrollViewProps;
  edges?: ('top' | 'bottom')[];
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const padding = {
    paddingTop: edges.includes('top') ? insets.top + SPACE.sm : 0,
    paddingBottom: (edges.includes('bottom') ? insets.bottom : 0) + SPACE.xxl,
    paddingHorizontal: padded ? SPACE.lg : 0,
  };
  return (
    <View style={[styles.flex, { backgroundColor: palette.background }]}>
      {pattern ? <GeometricPattern opacity={palette.mode === 'dark' ? 0.035 : 0.05} /> : null}
      {scroll ? (
        <ScrollView
          {...scrollProps}
          contentContainerStyle={[padding, styles.centered, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, padding, styles.centered, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

export function Header({
  title,
  subtitle,
  back = true,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      {back ? (
        <IconButton
          icon="chevron-back"
          accessibilityLabel="Orqaga"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      ) : null}
      <View style={styles.headerText}>
        <AppText variant="title" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  active = false,
  size = 40,
  tone,
}: {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  active?: boolean;
  size?: number;
  tone?: string;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      onPress={() => {
        haptic.selection();
        onPress();
      }}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: active ? palette.emeraldSoft : palette.surface,
          borderColor: active ? palette.emeraldBright : palette.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={tone ?? (active ? palette.emeraldBright : palette.text)} />
    </Pressable>
  );
}

export function Card({
  children,
  onPress,
  style,
  accessibilityLabel,
  raised = false,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  raised?: boolean;
}) {
  const palette = usePalette();
  const base = [
    styles.card,
    { backgroundColor: raised ? palette.surfaceRaised : palette.surface, borderColor: palette.border },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        haptic.selection();
        onPress();
      }}
      style={({ pressed }) => [base, pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 }]}
    >
      {children}
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        haptic.selection();
        onPress();
      }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.gold : palette.surface,
          borderColor: selected ? palette.gold : palette.border,
        },
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? palette.onGold : palette.textMuted} /> : null}
      <AppText variant="label" tone={selected ? 'onGold' : 'default'}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  variant = 'gold',
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'gold' | 'emerald' | 'ghost';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = usePalette();
  const background = variant === 'gold' ? palette.gold : variant === 'emerald' ? palette.emerald : 'transparent';
  const foreground = variant === 'gold' ? palette.onGold : variant === 'emerald' ? '#FFFFFF' : palette.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: variant === 'ghost' ? palette.borderStrong : background,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={foreground} /> : null}
      <AppText variant="bodyStrong" style={{ color: foreground }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText variant="overline" tone="gold">
        {title}
      </AppText>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <AppText variant="label" tone="emerald">
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ProgressBar({ value, height = 6, color }: { value: number; height?: number; color?: string }) {
  const palette = usePalette();
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View style={[styles.track, { height, borderRadius: height, backgroundColor: palette.border }]}>
      <View style={{ width: `${clamped * 100}%`, height, borderRadius: height, backgroundColor: color ?? palette.emeraldBright }} />
    </View>
  );
}

export function EmptyState({ icon, title, message }: { icon: IconName; title: string; message: string }) {
  const palette = usePalette();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: palette.emeraldSoft }]}>
        <Ionicons name={icon} size={28} color={palette.emeraldBright} />
      </View>
      <AppText variant="heading" center>
        {title}
      </AppText>
      <AppText tone="muted" center>
        {message}
      </AppText>
    </View>
  );
}

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const palette = usePalette();
  return (
    <View style={[styles.toggle, disabled && styles.disabled]}>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{label}</AppText>
        {hint ? (
          <AppText variant="caption" tone="muted">
            {hint}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        disabled={disabled}
        accessibilityLabel={label}
        onValueChange={(next) => {
          haptic.selection();
          onChange(next);
        }}
        trackColor={{ false: palette.border, true: palette.emerald }}
        thumbColor={value ? palette.goldSoft : palette.textFaint}
        ios_backgroundColor={palette.border}
      />
    </View>
  );
}

export function Divider() {
  const palette = usePalette();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginVertical: SPACE.md }} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  disabled: { opacity: 0.45 },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginBottom: SPACE.lg, minHeight: 44 },
  headerText: { flex: 1 },
  iconButton: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  sectionTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.xl, marginBottom: SPACE.md },
  track: { width: '100%', overflow: 'hidden' },
  empty: { alignItems: 'center', gap: SPACE.sm, paddingVertical: 48, paddingHorizontal: SPACE.xl },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: SPACE.sm },
});
