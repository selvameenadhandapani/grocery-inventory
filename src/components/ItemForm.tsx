import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { searchItemNames } from '../services/inventoryService';
import { InventoryItem } from '../types';

export type ItemFormProps = {
  initial?: Partial<InventoryItem>;
  onSubmit: (item: { itemName: string; category?: string; quantity: number; daysLast: number; lastBought: Date | null }) => void;
  submitLabel?: string;
};

export default function ItemForm({ initial, onSubmit, submitLabel = 'Save' }: ItemFormProps) {
  const [itemName, setItemName] = useState(initial?.itemName ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? ''));
  const [daysLast, setDaysLast] = useState(String(initial?.daysLast ?? ''));
  const [lastBought, setLastBought] = useState<Date | null>(initial?.lastBought ?? new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;
    const run = async () => {
      if (itemName.length >= 2) {
        const res = await searchItemNames(itemName);
        if (!isCancelled) setSuggestions(res);
      } else {
        setSuggestions([]);
      }
    };
    run();
    return () => {
      isCancelled = true;
    };
  }, [itemName]);

  const hasQtyError = quantity !== '' && Number.isNaN(Number(quantity));
  const hasDaysError = daysLast !== '' && Number.isNaN(Number(daysLast));

  return (
    <View style={{ gap: 12 }}>
      <TextInput label="Item Name" value={itemName} onChangeText={setItemName} autoCapitalize="words" />
      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(s) => s}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => setItemName(item)}>
              <View style={{ paddingVertical: 8 }}>
                <HelperText type="info">{item}</HelperText>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <TextInput label="Category" value={category} onChangeText={setCategory} />
      <TextInput label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="numeric" />
      <HelperText type={hasQtyError ? 'error' : 'info'}>{hasQtyError ? 'Enter a number' : ' '}</HelperText>

      <TextInput label="Days item would last" value={daysLast} onChangeText={setDaysLast} keyboardType="numeric" />
      <HelperText type={hasDaysError ? 'error' : 'info'}>{hasDaysError ? 'Enter a number' : ' '}</HelperText>

      <Button mode="outlined" onPress={() => setShowPicker(true)}>
        Last Bought: {lastBought ? format(lastBought, 'yyyy-MM-dd') : 'Not set'}
      </Button>
      {showPicker && (
        <DateTimePicker
          mode="date"
          value={lastBought ?? new Date()}
          onChange={(e, date) => {
            setShowPicker(false);
            if (date) setLastBought(date);
          }}
        />
      )}

      <Button
        mode="contained"
        onPress={() =>
          onSubmit({
            itemName: itemName.trim(),
            category: category.trim(),
            quantity: Number(quantity || 0),
            daysLast: Number(daysLast || 0),
            lastBought,
          })
        }
        disabled={!itemName || hasQtyError || hasDaysError}
      >
        {submitLabel}
      </Button>
    </View>
  );
}
