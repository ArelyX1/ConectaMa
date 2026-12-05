import React from "react";
import { View, StyleSheet } from "react-native";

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

const DateTimePicker = ({ value, mode = "datetime", onChange }) => {
  return (
    <View>
      <input
        type={inputTypeFor(mode)}
        value={toInputValue(value, mode)}
        onChange={(e) => {
          if (onChange) {
            onChange({ type: "set" }, fromInputValue(e.target.value, value));
          }
        }}
        style={styles.input}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    padding: 10,
    width: "100%",
    boxSizing: "border-box",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
  },
});

export default DateTimePicker;
