import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { JourneyCard } from '@/components/JourneyCard';
import { Header, Screen } from '@/components/ui';
import { JOURNEYS } from '@/data/journeys';
import { useAppStore } from '@/store/useAppStore';
import { SPACE } from '@/theme';

export default function JourneysScreen() {
  const completed = useAppStore((state) => state.stats.journeysCompleted);
  return (
    <Screen>
      <Header title="Zikr sayohatlari" subtitle={completed > 0 ? `${completed} ta sayohat yakunlangan` : 'Har bir zikr manzarani o\'zgartiradi'} />
      <AppText tone="muted" style={styles.intro}>
        Sahih hadislarda zikr qilingan fazilatlar jonli manzaraga aylandi. Ekranga har bosganingizda bir zikr sanaladi va manzara asta-sekin
        o'zgaradi.
      </AppText>
      <View style={styles.list}>
        {JOURNEYS.map((journey) => (
          <JourneyCard key={journey.id} journey={journey} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: SPACE.lg },
  list: { gap: SPACE.lg },
});
