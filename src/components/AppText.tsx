import { StyleSheet, Text, useWindowDimensions, type TextProps, type TextStyle } from 'react-native';
import { FONTS, usePalette } from '@/theme';
import { useAppStore } from '@/store/useAppStore';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'caption' | 'overline' | 'label';
type Tone = 'default' | 'muted' | 'faint' | 'gold' | 'emerald' | 'danger' | 'onGold';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  center?: boolean;
}

const VARIANTS: Record<Variant, TextStyle> = {
  display: { fontFamily: FONTS.display, fontSize: 30, lineHeight: 38 },
  title: { fontFamily: FONTS.uiExtraBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  heading: { fontFamily: FONTS.uiBold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: FONTS.uiRegular, fontSize: 15, lineHeight: 23 },
  bodyStrong: { fontFamily: FONTS.uiSemiBold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: FONTS.uiMedium, fontSize: 12.5, lineHeight: 17 },
  overline: { fontFamily: FONTS.uiBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.6, textTransform: 'uppercase' },
  label: { fontFamily: FONTS.uiSemiBold, fontSize: 13.5, lineHeight: 18 },
};

export function AppText({ variant = 'body', tone = 'default', center, style, ...rest }: AppTextProps) {
  const palette = usePalette();
  const color: Record<Tone, string> = {
    default: palette.text,
    muted: palette.textMuted,
    faint: palette.textFaint,
    gold: palette.gold,
    emerald: palette.emeraldBright,
    danger: palette.danger,
    onGold: palette.onGold,
  };
  return (
    <Text
      {...rest}
      style={[VARIANTS[variant], { color: color[tone] }, center && styles.center, style]}
    />
  );
}

interface ArabicTextProps extends TextProps {
  size?: number;
  quran?: boolean;
  tone?: Tone;
  center?: boolean;
}

/** Right-to-left Arabic with Quranic/naskh font, scaled by user preference. */
export function ArabicText({ size = 26, quran = false, tone = 'default', center = true, style, ...rest }: ArabicTextProps) {
  const palette = usePalette();
  const scale = useAppStore((state) => state.settings.arabicScale);
  const { width, height } = useWindowDimensions();
  const tabletBoost = Math.min(width, height) >= 600 ? 1.15 : 1;
  const fontSize = size * scale * tabletBoost;
  const color = tone === 'gold' ? palette.goldSoft : tone === 'muted' ? palette.textMuted : palette.text;
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: quran ? FONTS.quran : FONTS.arabic,
          fontSize,
          lineHeight: fontSize * (quran ? 2.05 : 1.85),
          color,
          writingDirection: 'rtl',
          textAlign: center ? 'center' : 'right',
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
