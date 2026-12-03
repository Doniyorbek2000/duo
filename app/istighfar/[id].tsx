import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { JourneyPlayer } from '@/components/JourneyPlayer';
import { EmptyState, Header, Screen } from '@/components/ui';
import { journeyForIstighfar } from '@/data/istighfarJourney';

export default function IstighfarJourneyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const journey = useMemo(() => (typeof id === 'string' ? journeyForIstighfar(id) : undefined), [id]);
  if (!journey) {
    return (
      <Screen>
        <Header title="Istig'for" />
        <EmptyState icon="water" title="Topilmadi" message="Bunday istig'for topilmadi." />
      </Screen>
    );
  }
  return <JourneyPlayer key={journey.id} journey={journey} />;
}
