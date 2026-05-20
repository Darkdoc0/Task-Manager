import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type FilterType = "all" | "active" | "completed";

export default function Index() {
  const [taskText, setTaskText] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [tasks]);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem("tasks");
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.log("Error loading tasks:", error);
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
      console.log("Error saving tasks:", error);
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

  const handleAddOrUpdateTask = () => {
    const trimmed = taskText.trim();

    if (!trimmed) {
      if (Platform.OS === "web") {
        showToast("Please enter a task.");
      } else {
        Alert.alert("Empty Task", "Please enter a task.");
      }
      return;
    }

    if (editTaskId) {
      const updatedTasks = tasks.map((task) =>
        task.id === editTaskId ? { ...task, title: trimmed } : task,
      );
      setTasks(updatedTasks);
      setEditTaskId(null);

      if (Platform.OS === "web") {
        showToast("Task updated successfully.");
      } else {
        Alert.alert("Updated", "Task updated successfully.");
      }
    } else {
      const newTask: Task = {
        id: Date.now().toString(),
        title: trimmed,
        completed: false,
      };
      setTasks([newTask, ...tasks]);

      if (Platform.OS === "web") {
        showToast(`Task "${trimmed}" added successfully.`);
      } else {
        Alert.alert("Task Added", `"${trimmed}" added successfully.`);
      }
    }

    setTaskText("");
  };

  const deleteTask = (id: string) => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this task?",
      );
      if (confirmed) {
        setTasks((prevTasks) => prevTasks.filter((t) => t.id !== id));
        showToast("Task deleted successfully.");
      }
    } else {
      Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setTasks((prevTasks) => prevTasks.filter((t) => t.id !== id));
          },
        },
      ]);
    }
  };

  const toggleComplete = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    );
  };

  const editTask = (task: Task) => {
    setTaskText(task.title);
    setEditTaskId(task.id);
  };

  const filteredTasks = useMemo(() => {
    if (filter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (filter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }, [tasks, filter]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Task Manager</Text>
      <Text style={styles.subheading}>Organize your day efficiently</Text>

      {toastMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{tasks.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{activeCount}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter task"
          placeholderTextColor="#7a7a7a"
          value={taskText}
          onChangeText={setTaskText}
        />
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddOrUpdateTask}
        >
          <Text style={styles.buttonText}>{editTaskId ? "Update" : "Add"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, filter === "all" && styles.activeFilter]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.activeFilterText,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "active" && styles.activeFilter,
          ]}
          onPress={() => setFilter("active")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "active" && styles.activeFilterText,
            ]}
          >
            Active
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "completed" && styles.activeFilter,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "completed" && styles.activeFilterText,
            ]}
          >
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      {filteredTasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No tasks found</Text>
          <Text style={styles.emptyText}>
            {filter === "all"
              ? "Add your first task to get started."
              : filter === "active"
                ? "No active tasks remaining."
                : "No completed tasks yet."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity
                style={styles.taskInfo}
                onPress={() => toggleComplete(item.id)}
              >
                <View
                  style={[
                    styles.statusDot,
                    item.completed && styles.statusDotCompleted,
                  ]}
                />
                <View style={styles.taskTextWrap}>
                  <Text
                    style={[
                      styles.taskText,
                      item.completed && styles.completedTask,
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.subText}>
                    {item.completed ? "Completed" : "Tap to mark complete"}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => editTask(item)}
                >
                  <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteTask(item.id)}
                >
                  <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#0f172a",
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    color: "#ffffff",
    marginTop: 10,
  },
  subheading: {
    fontSize: 15,
    color: "#94a3b8",
    marginTop: 6,
    marginBottom: 18,
  },
  toast: {
    backgroundColor: "#111827",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  toastText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1e293b",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
  },
  statLabel: {
    fontSize: 13,
    color: "#94a3b8",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  input: {
    flex: 1,
    backgroundColor: "#1e293b",
    color: "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 18,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  filterRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  filterChip: {
    backgroundColor: "#1e293b",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  activeFilter: {
    backgroundColor: "#38bdf8",
  },
  filterText: {
    color: "#cbd5e1",
    fontWeight: "600",
  },
  activeFilterText: {
    color: "#0f172a",
  },
  emptyContainer: {
    marginTop: 40,
    backgroundColor: "#1e293b",
    padding: 24,
    borderRadius: 18,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 20,
  },
  listContent: {
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#1e293b",
    marginBottom: 12,
    padding: 14,
    borderRadius: 16,
  },
  taskInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#f59e0b",
    marginRight: 12,
  },
  statusDotCompleted: {
    backgroundColor: "#22c55e",
  },
  taskTextWrap: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  completedTask: {
    textDecorationLine: "line-through",
    color: "#94a3b8",
  },
  subText: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  editButton: {
    backgroundColor: "#3b82f6",
  },
  deleteButton: {
    backgroundColor: "#ef4444",
  },
});
