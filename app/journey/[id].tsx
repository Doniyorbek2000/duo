import { useLocalSearchParams } from 'expo-router';
import { JourneyPlayer } from '@/components/JourneyPlayer';
import { EmptyState, Header, Screen } from '@/components/ui';
import { getJourney } from '@/data/journeys';

export default function JourneyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const journey = typeof id === 'string' ? getJourney(id) : undefined;
  if (!journey) {
    return (
      <Screen>
        <Header title="Sayohat" />
        <EmptyState icon="compass" title="Topilmadi" message="Bunday zikr sayohati mavjud emas." />
      </Screen>
    );
  }
  return <JourneyPlayer key={journey.id} journey={journey} />;
}
