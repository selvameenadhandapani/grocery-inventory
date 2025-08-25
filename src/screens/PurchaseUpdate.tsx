import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, Card, HelperText, Text, TextInput } from 'react-native-paper';
import { listAllItems, recordPurchase } from '../services/inventoryService';
import { InventoryItem } from '../types';

export default function PurchaseUpdate() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [addedQty, setAddedQty] = useState('');
  const [daysLast, setDaysLast] = useState('');

  useEffect(() => {
    listAllItems().then(setItems);
  }, []);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Card style={{ padding: 16 }}>
        <Text variant="titleLarge">Record a Purchase</Text>
        <HelperText type="info">Choose an item, enter added quantity and expected lasting days.</HelperText>
        <TextInput
          label="Pick item (type exact name)"
          value={selected?.itemName ?? ''}
          onChangeText={(v) => {
            const hit = items.find((i) => i.itemName.toLowerCase() === v.toLowerCase());
            setSelected(hit ?? null);
          }}
        />
        <TextInput label="Added Quantity" value={addedQty} onChangeText={setAddedQty} keyboardType="numeric" />
        <TextInput label="Days item would last" value={daysLast} onChangeText={setDaysLast} keyboardType="numeric" />
        <Button
          mode="contained"
          style={{ marginTop: 12 }}
          disabled={!selected || !addedQty || !daysLast}
          onPress={async () => {
            await recordPurchase(selected!.id!, { addedQuantity: Number(addedQty), daysLast: Number(daysLast) });
            alert('Purchase recorded');
          }}
        >
          Update Inventory
        </Button>
      </Card>
    </ScrollView>
  );
}