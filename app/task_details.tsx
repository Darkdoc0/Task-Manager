import { useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function TaskDetails() {
  const { id, title, completed } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Task Details</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Task ID</Text>
        <Text style={styles.value}>{id}</Text>

        <Text style={styles.label}>Title</Text>
        <Text style={styles.value}>{title}</Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>
          {completed === "true" ? "Completed" : "Pending"}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 14,
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginTop: 12,
  },
  value: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
  },
});
