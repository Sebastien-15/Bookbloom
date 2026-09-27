import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { colors, test } from "./src/themes";
import HomeScreen from "./src/screens/home";
import SettingsScreen from "./src/screens/settings";
import WelcomeScreen from "./src/screens/welcome";
import BookShelvesScreen from "./src/screens/bookshelves";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import Header from "./src/components/header";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabsLayout() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,

        tabBarStyle: {
          backgroundColor: colors.tabBackground,
          borderWidth: 1,
          borderTopColor: colors.tabBorder,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          height: 90,
          paddingTop: 10,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, size, color }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={size}
              color={color}
            />
          ),

          header: () => (
            <Header
              headerText={"Welcome"}
              headerSubText={"Where the wildest dreams take place!"}
            />
          ),
        }}
      />
      <Tab.Screen
        name="BookShelves"
        component={BookShelvesScreen}
        options={{
          tabBarIcon: ({ focused, size, color }) => (
            <Ionicons
              name={focused ? "library" : "library-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ focused, size, color }) => (
            <Ionicons
              name={focused ? "settings" : "settings-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    const hasSeenWelcome = false;

    if (hasSeenWelcome) {
      setInitialRoute("MainTabs");
    } else {
      setInitialRoute("Welcome");
    }
  }, []);

  if (!initialRoute) {
    return (
      <View style={test.styles.centerContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="MainTabs" component={MainTabsLayout} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
