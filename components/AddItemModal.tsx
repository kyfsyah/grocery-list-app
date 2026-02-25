import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/theme';
import { Category, GroceryItem, addItem, getCategories, updateItem } from '@/db/groceryService';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Chip,
  MD3Theme,
  Modal, Portal, Text, TextInput,
  useTheme
} from 'react-native-paper';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  editItem: GroceryItem | null;
}

const UNITS = ['', 'kg', 'g', 'L', 'ml', 'pcs', 'pack', 'box', 'can'];

export default function AddItemModal({ visible, onDismiss, editItem }: Props) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('Other');
  const [note, setNote] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    if (visible) {
      loadCategories();
      if (editItem) {
        setName(editItem.name);
        setQuantity(editItem.quantity);
        setUnit(editItem.unit);
        setCategory(editItem.category);
        setNote(editItem.note);
      } else {
        setName(''); setQuantity('1'); setUnit(''); setCategory('Other'); setNote('');
      }
      setNameError('');
    }
  }, [visible, editItem]);

  const loadCategories = async () => {
    const cats = await getCategories();
    setCategories(cats);
  };

  const handleSave = async () => {
    if (!name.trim()) { setNameError('Item name is required'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await updateItem(editItem.id, name.trim(), quantity, unit, category, note);
      } else {
        await addItem(name.trim(), quantity, unit, category, note);
      }
      onDismiss();
    } finally {
      setSaving(false);
    }
  };

  const s = styles(theme);

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={s.modal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Title */}
            <Text variant="titleLarge" style={s.title}>
              {editItem ? '✏️ Edit Item' : '➕ Add Item'}
            </Text>

            {/* Name */}
            <TextInput
              label="Item name *"
              value={name}
              onChangeText={v => { setName(v); setNameError(''); }}
              error={!!nameError}
              mode="outlined"
              style={s.input}
              outlineColor={theme.colors.outline}
              activeOutlineColor={theme.colors.primary}
              textColor={theme.colors.onSurface}
              autoFocus
            />
            {!!nameError && <Text style={s.error}>{nameError}</Text>}

            {/* Quantity + Unit */}
            <View style={s.row}>
              <TextInput
                label="Qty"
                value={quantity}
                onChangeText={setQuantity}
                mode="outlined"
                keyboardType="decimal-pad"
                style={[s.input, s.qtyInput]}
                outlineColor={theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
                textColor={theme.colors.onSurface}
              />
              <View style={s.unitWrap}>
                <Text variant="labelSmall" style={s.sectionLabel}>Unit</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={s.unitRow}>
                    {UNITS.map(u => (
                      <Chip
                        key={u || 'none'}
                        selected={unit === u}
                        onPress={() => setUnit(u)}
                        compact
                        style={[s.unitChip, unit === u && s.unitChipActive]}
                        textStyle={{ fontSize: 11 }}
                      >
                        {u || 'none'}
                      </Chip>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>

            {/* Category */}
            <Text variant="labelSmall" style={s.sectionLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
              <View style={s.catRow}>
                {categories.map(cat => {
                  const active = category === cat.name;
                  return (
                    <Chip
                      key={cat.id}
                      selected={active}
                      onPress={() => setCategory(cat.name)}
                      compact
                      style={[
                        s.catChip,
                        active && { backgroundColor: (CATEGORY_COLORS[cat.name] ?? '#B0BEC5') + '33' },
                      ]}
                      textStyle={{ fontSize: 12 }}
                    >
                      {CATEGORY_ICONS[cat.name] ?? '🛒'} {cat.name}
                    </Chip>
                  );
                })}
              </View>
            </ScrollView>

            {/* Note */}
            <TextInput
              label="Note (optional)"
              value={note}
              onChangeText={setNote}
              mode="outlined"
              style={s.input}
              outlineColor={theme.colors.outline}
              activeOutlineColor={theme.colors.primary}
              textColor={theme.colors.onSurface}
              multiline
              numberOfLines={2}
            />

            {/* Actions */}
            <View style={s.actions}>
              <Button mode="outlined" onPress={onDismiss} style={s.btn} textColor={theme.colors.onSurfaceVariant}>
                Cancel
              </Button>
              <Button mode="contained" onPress={handleSave} loading={saving} style={s.btnSave}>
                {editItem ? 'Save Changes' : 'Add to List'}
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </Portal>
  );
}

const styles = (theme: MD3Theme) => StyleSheet.create({
  modal: {
    backgroundColor: theme.colors.surface,
    margin: 20, borderRadius: 24,
    padding: 24, maxHeight: '90%',
  },
  title: { color: theme.colors.onSurface, fontWeight: '700', marginBottom: 20 },
  input: { backgroundColor: theme.colors.background, marginBottom: 12 },
  error: { color: theme.colors.error, fontSize: 12, marginTop: -8, marginBottom: 8, marginLeft: 4 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  qtyInput: { width: 80, marginBottom: 0, flex: 0 },
  unitWrap: { flex: 1 },
  unitRow: { flexDirection: 'row', gap: 6 },
  unitChip: { backgroundColor: theme.colors.surfaceVariant },
  unitChipActive: { backgroundColor: theme.colors.primaryContainer },
  sectionLabel: { color: theme.colors.onSurfaceVariant, marginBottom: 8, marginTop: 4 },
  catScroll: { marginBottom: 16 },
  catRow: { flexDirection: 'row', gap: 8 },
  catChip: { backgroundColor: theme.colors.surfaceVariant },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btn: { flex: 1, borderColor: theme.colors.outline },
  btnSave: { flex: 2, backgroundColor: theme.colors.primary },
});
