import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

const PerformanceMonitor = () => {
  const [fps, setFps] = useState(0);
  const frameCount = useRef(0);
  const lastTime = useRef(Date.now());

  useEffect(() => {
    let animationFrameId;

    const calculateFps = () => {
      frameCount.current += 1;
      const now = Date.now();
      const delta = now - lastTime.current;

      if (delta >= 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastTime.current = now;
      }

      animationFrameId = requestAnimationFrame(calculateFps);
    };

    animationFrameId = requestAnimationFrame(calculateFps);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>FPS: {fps}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 8,
    borderRadius: 5,
    zIndex: 9999,
  },
  text: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default PerformanceMonitor;
