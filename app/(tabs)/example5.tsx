import React, { useRef, useState } from "react";
import { Animated, Button, PanResponder, StyleSheet, Text } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export default function Example4() {
  // =============== Animated (JS thread) =================
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false } // stays on JS thread
      ),
      onPanResponderGrant: () => {
        Animated.spring(scale, {
          toValue: 1.2,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderRelease: () => {
        Animated.parallel([
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }),
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: false,
          }),
        ]).start();
      },
    })
  ).current;

  const animatedStyle = {
    transform: [...pan.getTranslateTransform(), { scale }],
  };

  // =============== Reanimated (UI thread) =================
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const reScale = useSharedValue(1);

  const gesture = Gesture.Pan()
    .onBegin(() => {
      reScale.value = withSpring(1.2);
    })
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      reScale.value = withSpring(1);
    });

  const reanimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: reScale.value },
    ],
  }));

  // =============== Countdown + Block JS =================
  const [countdown, setCountdown] = useState(0);
  const [isBlocking, setIsBlocking] = useState(false);
  const [status, setStatus] = useState("");

  const runBlockingWithCountdown = () => {
    if (isBlocking) return;

    setIsBlocking(true);
    let t = 3;
    setCountdown(t);
    setStatus(`Blocking starts in ${t}s`);

    const interval = setInterval(() => {
      t -= 1;
      setCountdown(t);
      if (t > 0) {
        setStatus(`Blocking starts in ${t}s`);
      } else {
        clearInterval(interval);
        setStatus("JS thread frozen...");
        // ✅ Delay the blocking loop slightly to allow this render to show first
        setTimeout(() => {
          const start = Date.now();
          while (Date.now() - start < 10000) {} // block for 10s
          setIsBlocking(false);
          setCountdown(0);
          setStatus("JS thread available again");
        }, 50);
      }
    }, 1000);
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <Text style={styles.title}>
        Animated (JS thread) vs Reanimated (UI thread)
      </Text>
      <Text style={styles.info}>
        {status || "Try dragging both boxes, then press the button."}
      </Text>

      {/* Animated card (JS thread) */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.box, { backgroundColor: "tomato" }, animatedStyle]}
      />

      {/* Reanimated card (UI thread) */}
      <GestureDetector gesture={gesture}>
        <Reanimated.View
          style={[
            styles.box,
            { backgroundColor: "royalblue" },
            reanimatedStyle,
          ]}
        />
      </GestureDetector>

      <Button
        title={
          isBlocking
            ? countdown > 0
              ? `Blocking in ${countdown}s...`
              : "Blocking..."
            : "Block JS Thread (10s)"
        }
        onPress={runBlockingWithCountdown}
        disabled={isBlocking}
        color={isBlocking ? "gray" : "black"}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  info: { fontSize: 15, textAlign: "center", marginBottom: 20 },
  box: {
    width: 120,
    height: 120,
    borderRadius: 12,
    marginVertical: 20,
  },
});
