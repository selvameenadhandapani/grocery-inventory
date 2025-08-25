import { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { listDueInNextWeek } from '../services/inventoryService';
import { InventoryItem } from '../types';

export default function GroceryList() {
  const [items, setItems] = useState<InventoryItem[]>([]);

  const load = async () => {
    const res = await listDueInNextWeek();
    setItems(res);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Button mode="contained" onPress={load} style={{ marginBottom: 12 }}>Pull Grocery List (Next 7 days)</Button>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id!}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: 10, padding: 12 }}>
            <Text variant="titleMedium">{item.itemName}</Text>
            <Text>Category: {item.category || '-'}</Text>
            <Text>Quantity: {item.quantity}</Text>
            <Text>Next Purchase: {item.nextPurchase.toDateString()}</Text>
          </Card>
        )}
        ListEmptyComponent={<Text>No items due in the next 7 days.</Text>}
      />
    </View>
  );
}
