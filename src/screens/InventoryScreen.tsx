import DateTimePicker from "@react-native-community/datetimepicker";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Button,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../services/firebaseConfig";

export default function InventoryScreen() {
  const [items, setItems] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newDate, setNewDate] = useState<Date>(new Date());
  const [newDaysLasts, setNewDaysLasts] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0); 

  // Fetch inventory items
  const fetchInventory = async () => {
    const querySnapshot = await getDocs(collection(db, "inventory"));
    const list: any[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const itemName = data.name || data.itemName || "Unnamed Item";
      const purchaseDate = data.purchaseDate
        ? new Date(data.purchaseDate)
        : null;
      const daysLasts = parseInt(data.daysLasts) || 0;
      const nextPurchase =
        purchaseDate && daysLasts
          ? new Date(purchaseDate.getTime() + daysLasts * 24 * 60 * 60 * 1000)
          : null;

      list.push({
        id: docSnap.id,
        name: itemName,
        purchaseDate,
        daysLasts,
        nextPurchase,
      });
    });
    setItems(list);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openEditModal = (item: any) => {
    setSelectedItem(item);
    setNewDate(item.purchaseDate || new Date());
    setNewDaysLasts(item.daysLasts?.toString() || "");
    setModalVisible(true);
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;
    const days = parseInt(newDaysLasts) || 0;
    const nextPurchase = new Date(newDate.getTime() + days * 24 * 60 * 60 * 1000);

    const updatedItem = {
      ...selectedItem,
      purchaseDate: newDate.toISOString(),
      daysLasts: days,
      nextPurchase: nextPurchase.toISOString(),
    };

    try {
      await updateDoc(doc(db, "inventory", selectedItem.id), updatedItem);

      // Update local state
      setItems((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id
            ? { ...item, ...updatedItem, purchaseDate: newDate, nextPurchase }
            : item
        )
      );

      // Reset modal state
      setModalVisible(false);
      setSelectedItem(null);
      setNewDaysLasts("");
      setNewDate(new Date());
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        title="Pull Grocery List"
        onPress={fetchInventory}
        color="#007AFF"
      />

     
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const today = new Date();
          const nextPurchaseDate =
            item.nextPurchase instanceof Date
              ? item.nextPurchase
              : item.nextPurchase
              ? new Date(item.nextPurchase)
              : null;

          const isOverdue = nextPurchaseDate
            ? nextPurchaseDate.getTime() < today.getTime()
            : false;

          return (
            <TouchableOpacity
              style={[styles.card, isOverdue ? styles.overdueCard : undefined]}
              onPress={() => openEditModal(item)}
            >
              <Text style={styles.itemName}>{item.name || item.itemName}</Text>
              <Text style={styles.itemDetail}>
                Purchase Date:{" "}
                {item.purchaseDate
                  ? new Date(item.purchaseDate).toDateString()
                  : "N/A"}
              </Text>
              <Text style={styles.itemDetail}>
                Days Last: {String(item.daysLast ?? "N/A")}
              </Text>
              <Text style={styles.itemDetail}>
                Next Purchase: {nextPurchaseDate ? nextPurchaseDate.toDateString() : "N/A"}
              </Text>
            </TouchableOpacity>
          );
        }}
      />


      {/* Edit Modal */}
      {modalVisible && (
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update Item</Text>

              {/* Purchase Date */}
              <Text style={styles.label}>Purchase Date</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text>{newDate.toDateString()}</Text>
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={newDate}
                  mode="date"
                  display="spinner"
                  onChange={(event, date) => {
                    if (event.type === "set" && date) setNewDate(date);
                    setShowDatePicker(false); // hide picker after OK or Cancel
                  }}
                  style={{ width: "100%", marginVertical: 10 }}
                />
              )}

              {/* Days Last */}
              <Text style={styles.label}>Days Item Would Last</Text>
              <TextInput
                placeholder="Enter number of days"
                value={newDaysLasts.toString()}
                onChangeText={(text) => setNewDaysLasts(text)}
                keyboardType="numeric"
                style={styles.input}
              />

              <Button title="Update Item" onPress={handleUpdateItem} />
              <Button
                title="Cancel"
                onPress={() => setModalVisible(false)}
                color="#888"
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  card: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  itemName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  itemDetail: {
    fontSize: 14,
    color: "#ccc",
    marginBottom: 2,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    width: "100%",
    marginVertical: 10,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 10,
    alignSelf: "flex-start",
    color: "#333",
  },
  overdueCard: {
    backgroundColor:"#FF0000",
  },
});
