import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function MixedDriverToggleExample() {
  const [useNativeDriverFlag, setUseNativeDriverFlag] = useState(true);

  // Recreate Animated Values every time driver changes
  const valuesRef = useRef({});
  if (!valuesRef.current[useNativeDriverFlag]) {
    valuesRef.current[useNativeDriverFlag] = {
      opacity: new Animated.Value(1),
      translateY: new Animated.Value(0),
      bgColor: new Animated.Value(0),
      width: new Animated.Value(100),
    };
  }
  const { opacity, translateY, bgColor, width } =
    valuesRef.current[useNativeDriverFlag];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(translateY, {
            toValue: -50,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(bgColor, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(width, {
            toValue: 200,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(bgColor, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
          Animated.timing(width, {
            toValue: 100,
            duration: 1000,
            useNativeDriver: useNativeDriverFlag,
          }),
        ]),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [useNativeDriverFlag]);

  const backgroundColor = bgColor.interpolate({
    inputRange: [0, 1],
    outputRange: ["tomato", "royalblue"],
  });

  const animatedStyle = {
    opacity,
    transform: [{ translateY }],
    width,
    backgroundColor,
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎚️ useNativeDriver Toggle Demo</Text>
      <Animated.View style={[styles.box, animatedStyle]} />

      <TouchableOpacity
        style={styles.button}
        onPress={() => setUseNativeDriverFlag((v) => !v)}
      >
        <Text style={styles.buttonText}>
          Toggle useNativeDriver: {useNativeDriverFlag ? "true" : "false"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.info}>
        {useNativeDriverFlag
          ? "Now using native driver (unsupported props will warn)"
          : "Now using JS driver (everything runs on JS thread)"}
      </Text>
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
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 24 },
  box: { height: 100, borderRadius: 16 },
  button: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#222",
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  info: { marginTop: 16, color: "#555", fontSize: 14 },
});
