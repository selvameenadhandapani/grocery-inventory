import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";

// Screens
import AddItemScreen from "./src/screens/AddItemScreen";
import InventoryScreen from "./src/screens/InventoryScreen";

// Create bottom tab navigator
const Tab = createBottomTabNavigator();

// Custom monochrome theme
const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#121212", // dark background
    primary: "#00ADB5", // teal accent
    text: "#EEEEEE", // light text
    card: "#1F1F1F", // navbar bg
  },
};

export default function App() {
  return (
    <NavigationContainer theme={AppTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          tabBarShowLabel: false,
          tabBarActiveTintColor: "#00ADB5",
          tabBarInactiveTintColor: "#777",
          tabBarStyle: {
            backgroundColor: "#1F1F1F",
            borderTopWidth: 0,
            elevation: 0,
            height: 65,
          },
          tabBarIcon: ({ color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === "Add Item") {
              iconName = "add-circle";
            } else if (route.name === "Inventory") {
              iconName = "list";
            } else {
              iconName = "ellipse"; // fallback
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Add Item" component={AddItemScreen} />
        <Tab.Screen name="Inventory" component={InventoryScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
