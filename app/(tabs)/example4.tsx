import React, { useRef, useState } from "react";
import {
  Animated,
  Button,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Example3() {
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [countdown, setCountdown] = useState(0);
  const [isBlocking, setIsBlocking] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => pan.setValue({ x: g.dx, y: g.dy }),
      onPanResponderGrant: () =>
        Animated.spring(scale, {
          toValue: 1.2,
          useNativeDriver: false,
        }).start(),
      onPanResponderRelease: () =>
        Animated.parallel([
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }),
          Animated.spring(scale, { toValue: 1, useNativeDriver: false }),
        ]).start(),
    })
  ).current;

  const animatedStyle = {
    transform: [...pan.getTranslateTransform(), { scale }],
    backgroundColor: isBlocking ? "gray" : "tomato",
  };

  const runBlockingWithCountdown = () => {
    setIsBlocking(true);
    let t = 3; // seconds before blocking
    setCountdown(t);

    const interval = setInterval(() => {
      t -= 1;
      setCountdown(t);
      if (t <= 0) {
        clearInterval(interval);

        // === now block JS for 5 seconds ===
        const start = Date.now();
        while (Date.now() - start < 10000) {} // UI frozen here

        setIsBlocking(false);
        setCountdown(0);
      }
    }, 1000);
  };

  return (
    <View style={styles.root}>
      <Text style={styles.info}>
        {isBlocking
          ? countdown > 0
            ? `Blocking starts in ${countdown}s`
            : "JS thread frozen..."
          : "Drag the box or press the button"}
      </Text>

      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.box, animatedStyle]}
      />

      <Button
        title={isBlocking ? "Running..." : "Block JS Thread (10s)"}
        onPress={runBlockingWithCountdown}
        disabled={isBlocking}
        color={isBlocking ? "gray" : "black"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
  box: { width: 120, height: 120, borderRadius: 12, marginVertical: 40 },
  info: { fontSize: 16, textAlign: "center", paddingHorizontal: 20 },
});
