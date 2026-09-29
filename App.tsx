import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors, test } from "./src/themes";
import WelcomeScreen from "./src/screens/welcome";
import MainTabsLayout from "./src/screens/_layout";
import AddBookOptions from "./src/screens/stack/addBookOptions";
import AddBookManual from "./src/screens/stack/addBookManual";
import AddBookshelf from "./src/screens/stack/addBookshelf";
import BookInfoPage from "./src/screens/stack/bookInfo";
import Bookshelf from "./src/screens/stack/bookshelf";

const Stack = createNativeStackNavigator();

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
        screenOptions={{
          headerShown: false,
          headerShadowVisible: false,
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 18,
          },
        }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen name="MainTabs" component={MainTabsLayout} />
        <Stack.Screen name="AddBookOptions" component={AddBookOptions} />
        <Stack.Screen
          name="AddBookManual"
          component={AddBookManual}
          options={{
            headerShown: true,
            title: "Add Book",
          }}
        />
        <Stack.Screen
          name="AddBookshelf"
          component={AddBookshelf}
          options={{
            headerShown: true,
            title: "Create New Bookshelf",
          }}
        />
        <Stack.Screen
          name="BookInfoPage"
          component={BookInfoPage}
          options={{
            headerShown: true,
            title: "",
          }}
        />
        <Stack.Screen
          name="Bookshelf"
          component={Bookshelf}
          options={{
            headerShown: true,
            title: "",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
