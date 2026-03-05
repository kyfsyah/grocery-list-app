import AddItemModal from '@/components/AddItemModal';
import GroceryItemCard from '@/components/GroceryItemCard';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/theme';
import {
  deleteItem,
  getActiveItems,
  GroceryItem,
  toggleItem,
} from '@/db/groceryService';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert, RefreshControl,
  ScrollView, StyleSheet,
  View
} from 'react-native';
import {
  Badge,
  Chip, Divider,
  FAB,
  Text,
  useTheme
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const theme = useTheme();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<GroceryItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch active grocery items from the SQLite database
  const loadItems = useCallback(async () => {
    const data = await getActiveItems();
    setItems(data);
  }, []);

  // Reload items every time this screen (tab) gains focus
  // This ensures the list is fresh if we switch back from the History tab
  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  }, [loadItems]);

  const handleToggle = async (item: GroceryItem) => {
    await toggleItem(item.id, true);
    await loadItems();
  };

  const handleDelete = (item: GroceryItem) => {
    Alert.alert('Remove Item', `Remove "${item.name}" from your list?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          await deleteItem(item.id);
          await loadItems();
        },
      },
    ]);
  };

  const handleEdit = (item: GroceryItem) => {
    setEditItem(item);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditItem(null);
    loadItems();
  };

  // Group by category for the UI
  // 1. Get unique categories present in the current items
  const categories = [...new Set(items.map(i => i.category))].sort();

  // 2. Filter items if a specific category chip is strongly selected
  const filtered = selectedCategory
    ? items.filter(i => i.category === selectedCategory)
    : items;

  // 3. Group the filtered list into an object map: { [CategoryName]: GroceryItem[] }
  const grouped = categories.reduce<Record<string, GroceryItem[]>>((acc, cat) => {
    const list = filtered.filter(i => i.category === cat);
    if (list.length) acc[cat] = list;
    return acc;
  }, {});

  const s = styles(theme);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text variant="headlineMedium" style={s.title}> GroceryList</Text>
          <Text variant="bodySmall" style={s.subtitle}>
            {items.length} item{items.length !== 1 ? 's' : ''} remaining
          </Text>
        </View>
        <View style={s.headerRight}>
          {items.length > 0 && (
            <Badge size={22} style={s.badge}>{items.length}</Badge>
          )}
        </View>
      </View>

      {/* Category Filter */}
      {categories.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, flexShrink: 0 }}
          contentContainerStyle={s.chipRow}
        >
          <Chip
            selected={!selectedCategory}
            onPress={() => setSelectedCategory(null)}
            style={[s.chip, !selectedCategory && s.chipActive]}
            textStyle={s.chipText}
            compact
          >
            All
          </Chip>
          {categories.map(cat => (
            <Chip
              key={cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
              style={[s.chip, selectedCategory === cat && { backgroundColor: CATEGORY_COLORS[cat] + '33' }]}
              textStyle={s.chipText}
              compact
            >
              {CATEGORY_ICONS[cat] ?? '🛒'} {cat}
            </Chip>
          ))}
        </ScrollView>
      )}

      {/* List */}
      <ScrollView
        style={s.list}
        contentContainerStyle={[s.listContent, filtered.length === 0 && s.emptyContainer]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            tintColor={theme.colors.primary} colors={[theme.colors.primary]} />
        }
      >
        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>🌿</Text>
            <Text variant="titleLarge" style={s.emptyTitle}>List is empty</Text>
            <Text variant="bodyMedium" style={s.emptyText}>
              Tap the + button to add your first grocery item
            </Text>
          </View>
        ) : (
          Object.entries(grouped).map(([cat, catItems]) => (
            <View key={cat} style={s.group}>
              <View style={s.groupHeader}>
                <View style={[s.catDot, { backgroundColor: CATEGORY_COLORS[cat] ?? '#B0BEC5' }]} />
                <Text variant="labelLarge" style={s.groupTitle}>
                  {CATEGORY_ICONS[cat] ?? '🛒'} {cat}
                </Text>
                <Text variant="labelSmall" style={s.groupCount}>{catItems.length}</Text>
              </View>
              {catItems.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <GroceryItemCard
                    item={item}
                    onToggle={() => handleToggle(item)}
                    onEdit={() => handleEdit(item)}
                    onDelete={() => handleDelete(item)}
                  />
                  {idx < catItems.length - 1 && (
                    <Divider style={s.divider} />
                  )}
                </React.Fragment>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        label="Add Item"
        onPress={() => { setEditItem(null); setShowModal(true); }}
        style={s.fab}
        color={theme.colors.primaryContainer}
      />

      <AddItemModal
        visible={showModal}
        onDismiss={handleModalClose}
        editItem={editItem}
      />
    </SafeAreaView>
  );
}

const styles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  title: { color: theme.colors.onSurface, fontWeight: '700' },
  subtitle: { color: theme.colors.onSurfaceVariant, marginTop: 2 },
  headerRight: { alignItems: 'flex-end' },
  badge: { backgroundColor: theme.colors.primary, color: theme.colors.primaryContainer },
  chipRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: { backgroundColor: theme.colors.surfaceVariant },
  chipActive: { backgroundColor: theme.colors.primaryContainer },
  chipText: { fontSize: 12 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { color: theme.colors.onSurface, marginBottom: 8 },
  emptyText: { color: theme.colors.onSurfaceVariant, textAlign: 'center', paddingHorizontal: 32 },
  group: {
    marginBottom: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  groupHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: theme.colors.surfaceVariant,
  },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  groupTitle: { color: theme.colors.onSurface, flex: 1 },
  groupCount: {
    color: theme.colors.onSurfaceVariant,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
  },
  divider: { backgroundColor: theme.colors.outline, marginHorizontal: 16 },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    backgroundColor: theme.colors.primary,
  },
});