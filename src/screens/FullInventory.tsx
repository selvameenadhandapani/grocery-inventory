import { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { deleteItem, listAllItems, updateItem } from '../services/inventoryService';
import { InventoryItem } from '../types';

export default function FullInventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);

  const load = async () => setItems(await listAllItems());

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Button mode="outlined" onPress={load} style={{ marginBottom: 12 }}>Refresh</Button>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id!}
        renderItem={({ item }) => <InventoryRow item={item} onChanged={load} />}
        ListEmptyComponent={<Text>No items in inventory.</Text>}
      />
    </View>
  );
}

function InventoryRow({ item, onChanged }: { item: InventoryItem; onChanged: () => void }) {
  const [qty, setQty] = useState(String(item.quantity));
  const [days, setDays] = useState(String(item.daysLast));
  const [cat, setCat] = useState(item.category ?? '');

  return (
    <Card style={{ marginBottom: 10, padding: 12 }}>
      <Text variant="titleMedium">{item.itemName}</Text>
      <TextInput label="Category" value={cat} onChangeText={setCat} />
      <TextInput label="Quantity" value={qty} onChangeText={setQty} keyboardType="numeric" />
      <TextInput label="Days Last" value={days} onChangeText={setDays} keyboardType="numeric" />
      <Text>Last Bought: {item.lastBought ? item.lastBought.toDateString() : '—'}</Text>
      <Text>Next Purchase: {item.nextPurchase.toDateString()}</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <Button
          mode="contained"
          onPress={async () => {
            await updateItem(item.id!, { quantity: Number(qty), daysLast: Number(days), category: cat });
            onChanged();
          }}
        >
          Save
        </Button>
        <Button mode="text" onPress={async () => { await deleteItem(item.id!); onChanged(); }}>
          Delete
        </Button>
      </View>
    </Card>
  );
}