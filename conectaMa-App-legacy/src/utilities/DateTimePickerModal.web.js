import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";

const pad = (n) => String(n).padStart(2, "0");

const inputTypeFor = (mode) =>
  mode === "time" ? "time" : mode === "date" ? "date" : "datetime-local";

const toInputValue = (date, mode) => {
  const d = date instanceof Date && !isNaN(date) ? date : new Date();
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const h = pad(d.getHours());
  const min = pad(d.getMinutes());
  if (mode === "time") return `${h}:${min}`;
  if (mode === "date") return `${y}-${m}-${day}`;
  return `${y}-${m}-${day}T${h}:${min}`;
};

const fromInputValue = (value, base) => {
  if (!value) return base instanceof Date ? base : new Date();
  const [datePart, timePart] = value.split("T");
  const [y, m, d] = (datePart || "").split("-").map(Number);
  let hh = 0;
  let mm = 0;
  if (timePart) {
    const parts = timePart.split(":");
    hh = Number(parts[0]) || 0;
    mm = Number(parts[1]) || 0;
  }
  return new Date(y || 1970, (m || 1) - 1, d || 1, hh, mm);
};

const DateTimePickerModal = ({
  isVisible,
  mode = "date",
  date,
  onConfirm,
  onCancel,
}) => {
  const [value, setValue] = useState(toInputValue(date, mode));

  useEffect(() => {
    if (isVisible) {
      setValue(toInputValue(date, mode));
    }
  }, [isVisible, date, mode]);

  if (!isVisible) return null;

  return (
    <Modal
      transparent
      visible={isVisible}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <input
            type={inputTypeFor(mode)}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            style={styles.input}
          />
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.button} onPress={onCancel}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.button}
              onPress={() => onConfirm(fromInputValue(value, date))}
            >
              <Text style={[styles.buttonText, styles.confirmText]}>Aceptar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    width: 320,
    maxWidth: "90%",
  },
  input: {
    fontSize: 18,
    padding: 10,
    width: "100%",
    boxSizing: "border-box",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 15,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  buttonText: {
    fontSize: 16,
  },
  confirmText: {
    color: "#43A89B",
    fontWeight: "bold",
  },
});

export default DateTimePickerModal;
