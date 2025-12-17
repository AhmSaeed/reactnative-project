import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Example React Native component demonstrating an Animated animation
// using useNativeDriver: false while a heavy JS-thread task blocks
// the animation. Run this in a React Native app (iOS/Android) to observe
// dropped frames / stuttering when the heavy task runs.

export default function AnimatedBlockingDemo() {
  const translateX = useRef(new Animated.Value(0)).current;
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState("Idle");

  useEffect(() => {
    // Looping animation that moves a square left <-> right.
    // IMPORTANT: useNativeDriver is false so all animation calculations
    // and JS->native updates happen on the JS thread and WILL be blocked
    // by any heavy JS computation.
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: 220,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    );

    animation.start();

    // cleanup
    return () => animation.stop();
  }, [translateX]);

  // A CPU-heavy synchronous task that blocks the JS thread.
  // This simulates work like large array processing, JSON parsing, or
  // heavy algorithmic calculations done on the JS thread.
  function heavyComputation(iterations = 600) {
    setLog("Running heavy task...");
    const start = Date.now();
    let total = 0;
    // Nested loops to create noticeable blocking on slower devices
    for (let i = 0; i < iterations; i++) {
      for (let j = 0; j < 10000; j++) {
        // some math work
        total += Math.sqrt(i * j + (i % 3));
      }
    }
    const took = Date.now() - start;
    setLog(`Heavy task finished in ${took} ms (result ${Math.floor(total)})`);
    return total;
  }

  // A convenience function to run the heavy computation long enough
  // to visibly block the animation. Tweak iterations to lengthen/shorten.
  function runBlockingTask() {
    setRunning(true);
    // run synchronously (this will block UI updates and the JS thread)
    heavyComputation(1200);
    setRunning(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Animated (useNativeDriver: false) — Blocking Demo
      </Text>

      <View style={styles.stage}>
        <Animated.View style={[styles.box, { transform: [{ translateX }] }]} />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={runBlockingTask}
        disabled={running}
      >
        <Text style={styles.buttonText}>
          {running ? "Running..." : "Run heavy JS task (blocks)"}{" "}
        </Text>
      </TouchableOpacity>

      <Text style={styles.log}>{log}</Text>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.hint}>What to expect:</Text>
        <Text style={styles.hintText}>
          When you press the button the JS thread will be blocked by the heavy
          task — because the animation uses{" "}
          <Text style={{ fontWeight: "600" }}>useNativeDriver: false</Text>, you
          will see frame drops or stuttering while the task runs.
        </Text>
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.hint}>How to fix / experiments:</Text>
        <Text style={styles.hintText}>
          1. Set useNativeDriver: true (animation runs on native thread).
        </Text>
        <Text style={styles.hintText}>
          2. Move heavy work off the JS thread (native module, JSI, or
          background thread).
        </Text>
        <Text style={styles.hintText}>
          3. Break up the heavy task into smaller chunks and yield between them
          (setTimeout/Promise/yielding techniques).
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  stage: {
    height: 120,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
    justifyContent: "center",
  },
  box: { width: 60, height: 60, backgroundColor: "#4a90e2", borderRadius: 8 },
  button: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#222",
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  log: { marginTop: 12, color: "#333" },
  hint: { fontWeight: "700", marginTop: 4 },
  hintText: { color: "#444" },
});
