import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { AppText } from '@/components/AppText';
import { BEAD_SKINS, type BeadSkinStyle } from '@/components/BeadRing';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

function Swatch({ skin, size }: { skin: BeadSkinStyle; size: number }) {
  const id = `swatch-${skin.id}`;
  const r = size / 2;
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={id} cx="35%" cy="30%" r="75%">
          <Stop offset="0" stopColor={skin.stops[0]} />
          <Stop offset="0.5" stopColor={skin.stops[1]} />
          <Stop offset="1" stopColor={skin.stops[2]} />
        </RadialGradient>
      </Defs>
      <Circle cx={r} cy={r} r={r - 1} fill={`url(#${id})`} />
      <Circle cx={r * 0.7} cy={r * 0.62} r={r * 0.24} fill="#FFFFFF" opacity={skin.shine * 0.7} />
    </Svg>
  );
}

/** Horizontal gem picker for misbaha bead skins. */
export function BeadSkinPicker({ bleed = true }: { bleed?: boolean }) {
  const palette = usePalette();
  const current = useAppStore((state) => state.settings.beadSkin);
  const updateSettings = useAppStore((state) => state.updateSettings);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={bleed ? styles.bleed : undefined}
      contentContainerStyle={[styles.row, bleed && styles.bleedContent]}
    >
      {BEAD_SKINS.map((skin) => {
        const selected = skin.id === current;
        return (
          <Pressable
            key={skin.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={skin.name}
            onPress={() => {
              haptic.selection();
              updateSettings({ beadSkin: skin.id });
            }}
            style={[
              styles.item,
              { backgroundColor: palette.surface, borderColor: selected ? palette.gold : palette.border },
            ]}
          >
            <View style={styles.beads}>
              <Swatch skin={skin} size={22} />
              <Swatch skin={skin} size={30} />
              <Swatch skin={skin} size={22} />
            </View>
            <AppText variant="caption" tone={selected ? 'gold' : 'muted'}>
              {skin.name}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -SPACE.lg },
  bleedContent: { paddingHorizontal: SPACE.lg },
  row: { gap: SPACE.sm },
  item: { alignItems: 'center', gap: 6, paddingHorizontal: SPACE.md, paddingVertical: SPACE.sm, borderRadius: RADIUS.md, borderWidth: 1.5 },
  beads: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
