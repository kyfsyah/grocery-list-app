import { CATEGORY_COLORS } from '@/constants/theme';
import { GroceryItem } from '@/db/groceryService';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

interface Props {
  item: GroceryItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isHistory?: boolean;
}

export default function GroceryItemCard({ item, onToggle, onEdit, onDelete, isHistory }: Props) {
  const theme = useTheme();
  const accentColor = CATEGORY_COLORS[item.category] ?? '#B0BEC5';
  const s = styles(theme);

  return (
    <View style={s.row}>
      {/* Checkbox */}
      <TouchableOpacity onPress={onToggle} style={s.checkbox} activeOpacity={0.7}>
        <View style={[s.checkCircle, item.is_checked ? { backgroundColor: accentColor, borderColor: accentColor } : { borderColor: accentColor }]}>
          {item.is_checked ? (
            <MaterialCommunityIcons name="check" size={14} color="#0F1117" />
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Info */}
      <TouchableOpacity style={s.info} onPress={isHistory ? undefined : onEdit} activeOpacity={isHistory ? 1 : 0.7}>
        <Text
          variant="bodyLarge"
          style={[s.name, item.is_checked && s.strikethrough]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        <View style={s.meta}>
          {item.quantity ? (
            <Text variant="bodySmall" style={s.qty}>
              {item.quantity}{item.unit ? ' ' + item.unit : ''}
            </Text>
          ) : null}
          {item.note ? (
            <Text variant="bodySmall" style={s.note} numberOfLines={1}>
              · {item.note}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Actions */}
      {!isHistory && (
        <IconButton
          icon="pencil-outline"
          size={18}
          iconColor={theme.colors.onSurfaceVariant}
          onPress={onEdit}
          style={s.actionBtn}
        />
      )}
      <IconButton
        icon="trash-can-outline"
        size={18}
        iconColor={theme.colors.error}
        onPress={onDelete}
        style={s.actionBtn}
      />
    </View>
  );
}

const styles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  checkbox: { padding: 4, marginRight: 12 },
  checkCircle: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { color: theme.colors.onSurface, fontWeight: '500' },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: theme.colors.onSurfaceVariant,
  },
  meta: { flexDirection: 'row', gap: 4, marginTop: 2 },
  qty: {
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryContainer + '66',
    paddingHorizontal: 6, paddingVertical: 1,
    borderRadius: 6,
  },
  note: { color: theme.colors.onSurfaceVariant, flex: 1 },
  actionBtn: { margin: 0 },
});
