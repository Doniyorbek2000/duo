import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { DuaCard } from '@/components/DuaCard';
import { EmptyState, Header, Screen } from '@/components/ui';
import { getCategory, getDuasByCategory } from '@/data/duas';

export default function DuaCategoryScreen() {
  const { category: categoryId } = useLocalSearchParams<{ category: string }>();
  const category = getCategory(categoryId ?? '');
  const duas = useMemo(() => getDuasByCategory(categoryId ?? ''), [categoryId]);

  return (
    <Screen>
      <Header title={category?.title ?? 'Duolar'} subtitle={category ? `${category.subtitle} · ${duas.length} ta` : undefined} />
      {duas.length === 0 ? (
        <EmptyState icon="search-outline" title="Bo'lim topilmadi" message="Duolar ro'yxatiga qayting." />
      ) : (
        duas.map((dua) => <DuaCard key={dua.id} dua={dua} />)
      )}
    </Screen>
  );
}
