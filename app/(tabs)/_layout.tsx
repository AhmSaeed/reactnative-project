import React from "react";

import { createDrawerNavigator } from "@react-navigation/drawer";
import Example1 from "./example1";
import Example2 from "./example2";
import Example3 from "./example3";
import Example4 from "./example4";
import Example5 from "./example5";
import Example6 from "./example6";

const Drawer = createDrawerNavigator();

export default function DrawerLayout() {
  return (
    <Drawer.Navigator initialRouteName="Animated without native driver">
      <Drawer.Screen
        name="Animated without native driver"
        component={Example1}
      />
      <Drawer.Screen name="Animated with native driver" component={Example2} />
      <Drawer.Screen
        name="Supported/Unsupported useNativeDriver properties"
        component={Example3}
      />
      <Drawer.Screen name="Animated with gesture" component={Example4} />
      <Drawer.Screen name="Reanimated with gesture" component={Example5} />
      <Drawer.Screen
        name="Heavy task on UI/JS/Worklet threads"
        component={Example6}
      />
    </Drawer.Navigator>
  );
}
