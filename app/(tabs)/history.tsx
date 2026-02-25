import GroceryItemCard from '@/components/GroceryItemCard';
import { clearCheckedItems, deleteItem, getCheckedItems, GroceryItem } from '@/db/groceryService';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { MD3Theme } from 'react-native-paper';
import {
  Button, Divider,
  Text,
  useTheme
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HistoryScreen() {
  const theme = useTheme();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await getCheckedItems();
    setItems(data);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleClearAll = () => {
    if (!items.length) return;
    Alert.alert('Clear History', 'Remove all purchased items?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All', style: 'destructive', onPress: async () => {
          await clearCheckedItems();
          await load();
        },
      },
    ]);
  };

  const handleDelete = async (item: GroceryItem) => {
    await deleteItem(item.id);
    await load();
  };

  const s = styles(theme);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <View>
          <Text variant="headlineMedium" style={s.title}> Purchased</Text>
          <Text variant="bodySmall" style={s.subtitle}>
            {items.length} item{items.length !== 1 ? 's' : ''} bought
          </Text>
        </View>
        {items.length > 0 && (
          <Button
            mode="outlined"
            onPress={handleClearAll}
            textColor={theme.colors.error}
            style={{ borderColor: theme.colors.error }}
            compact
          >
            Clear All
          </Button>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[s.content, items.length === 0 && s.emptyContainer]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            tintColor={theme.colors.primary} colors={[theme.colors.primary]} />
        }
      >
        {items.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>🎉</Text>
            <Text variant="titleLarge" style={s.emptyTitle}>Nothing here yet</Text>
            <Text variant="bodyMedium" style={s.emptyText}>
              Items you check off your list will appear here
            </Text>
          </View>
        ) : (
          <View style={s.group}>
            {items.map((item, idx) => (
              <React.Fragment key={item.id}>
                <View style={s.itemRow}>
                  <GroceryItemCard
                    item={item}
                    onToggle={async () => { /* already checked */ }}
                    onEdit={() => { }}
                    onDelete={() => handleDelete(item)}
                    isHistory
                  />
                </View>
                {idx < items.length - 1 && <Divider style={s.divider} />}
              </React.Fragment>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = (theme: MD3Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16,
  },
  title: { color: theme.colors.onSurface, fontWeight: '700' },
  subtitle: { color: theme.colors.onSurfaceVariant, marginTop: 2 },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { color: theme.colors.onSurface, marginBottom: 8 },
  emptyText: { color: theme.colors.onSurfaceVariant, textAlign: 'center', paddingHorizontal: 32 },
  group: {
    backgroundColor: theme.colors.surface, borderRadius: 16,
    borderWidth: 1, borderColor: theme.colors.outline, overflow: 'hidden',
  },
  itemRow: {},
  divider: { backgroundColor: theme.colors.outline, marginHorizontal: 16 },
});
