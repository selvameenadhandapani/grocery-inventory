import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import FullInventory from './screens/FullInventory';
import GroceryList from './screens/GroceryList';
import InventoryInput from './screens/InventoryInput';
import PurchaseUpdate from './screens/PurchaseUpdate';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Add Item" component={InventoryInput} />
          <Stack.Screen name="Purchase Update" component={PurchaseUpdate} />
          <Stack.Screen name="Grocery List" component={GroceryList} />
          <Stack.Screen name="Full Inventory" component={FullInventory} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}