import DateTimePicker from "@react-native-community/datetimepicker";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../services/firebaseConfig";

export default function AddItemScreen() {
  const [name, setName] = useState("");
  const [daysLasts, setDaysLasts] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleAddItem = async () => {
    if (!name || !daysLasts) return;

    try {
      await addDoc(collection(db, "inventory"), {
        name,
        daysLasts: parseInt(daysLasts),
        date: date.toISOString(),
      });
      setName("");
      setDaysLasts("");
      setDate(new Date());
      alert("Item added successfully!");
    } catch (error) {
      console.error("Error adding item: ", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Item Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter item name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Days Item Would Last</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter number of days"
        keyboardType="numeric"
        value={daysLasts}
        onChangeText={setDaysLasts}
      />

      <Text style={styles.label}>Purchase Date</Text>
      <Button
        title={date.toDateString()}
        onPress={() => setShowDatePicker(true)}
        color="#007AFF"
      />
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}

      <View style={{ marginTop: 20 }}>
        <Button title="Add Item" onPress={handleAddItem} color="#34C759" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  label: { fontSize: 16, fontWeight: "600", marginVertical: 8, color: "#000" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
});
