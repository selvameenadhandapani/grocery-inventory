import { ScrollView } from 'react-native';
import { Card, Text } from 'react-native-paper';
import ItemForm from '../components/ItemForm';
import { addItem } from '../services/inventoryService';

export default function InventoryInput() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card style={{ padding: 16 }}>
        <Text variant="titleLarge" style={{ marginBottom: 12 }}>Add / Update Inventory Item</Text>
        <ItemForm
          onSubmit={async (payload) => {
            await addItem(payload);
            alert('Item saved');
          }}
          submitLabel="Save to Inventory"
        />
      </Card>
    </ScrollView>
  );
}