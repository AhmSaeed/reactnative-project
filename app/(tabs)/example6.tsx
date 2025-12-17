import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { PerformanceMonitor } from "react-native-reanimated";
import {
  createWorkletRuntime,
  runOnRuntime,
  runOnUIAsync,
} from "react-native-worklets";

const workletRuntime = createWorkletRuntime({ name: "background" });

export default function HeavyTaskDemo() {
  const [status, setStatus] = useState("Idle");

  // ----------- JS THREAD BLOCKING TASK -----------
  const runHeavyJSTask = () => {
    setStatus("💥 Running heavy task on JS thread...");
    const start = Date.now();
    // This loop blocks the JS thread (and the UI updates) for ~3s
    let total = 0;
    for (let i = 0; i < 2000; i++) {
      for (let j = 0; j < 20000; j++) {
        total += Math.sqrt(i * j + (i % 10));
      }
    }
    const took = Date.now() - start;
    setStatus(`✅ JS task finished in ${took}ms`);
  };

  // ----------- UI THREAD BLOCKING TASK -----------
  const runHeavyUITask = () => {
    setStatus("⚙️ Running heavy task on UI thread...");
    runOnUIAsync(() => {
      "worklet";
      const start = Date.now();
      // This loop will run entirely on the UI thread (worklet)
      let total = 0;
      while (Date.now() - start < 3000) {
        for (let i = 0; i < 10000; i++) {
          total += Math.sqrt(i * Math.random());
        }
      }
    })();

    setTimeout(() => {
      setStatus("✅ UI task finished");
    }, 3100);
  };

  // ----------- Wroker THREAD BLOCKING TASK -----------
  const runHeavyWorkerTask = () => {
    setStatus("⚙️ Running heavy task on Worker thread...");
    runOnRuntime(workletRuntime, () => {
      "worklet";
      const start = Date.now();
      // This loop will run entirely on the UI thread (worklet)
      let total = 0;
      while (Date.now() - start < 3000) {
        for (let i = 0; i < 10000; i++) {
          total += Math.sqrt(i * Math.random());
        }
      }
    })();

    setTimeout(() => {
      setStatus("✅ Worker task finished");
    }, 3100);
  };

  return (
    <View style={styles.container}>
      <PerformanceMonitor />
      <Text style={styles.title}>⚡ Heavy Task Demo (No Animation)</Text>
      <Text style={styles.desc}>
        Open Performance Monitor to watch FPS drop when tasks run.
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#c0392b" }]}
        onPress={runHeavyJSTask}
      >
        <Text style={styles.buttonText}>💥 Run Heavy JS Task</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#27ae60" }]}
        onPress={runHeavyUITask}
      >
        <Text style={styles.buttonText}>⚙️ Run Heavy UI Task</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#27ae60" }]}
        onPress={runHeavyWorkerTask}
      >
        <Text style={styles.buttonText}>☑️ Run Heavy Worker Task</Text>
      </TouchableOpacity>

      <Text style={styles.status}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  desc: {
    fontSize: 13,
    color: "#555",
    marginBottom: 30,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  button: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  status: {
    marginTop: 25,
    fontSize: 15,
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
});
