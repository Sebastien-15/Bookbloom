import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { test } from "./src/themes";
import WelcomeScreen from "./src/screens/welcome";
import MainTabsLayout from "./src/screens/_layout";
import AddBookOptions from "./src/screens/stack/addBookOptions";
import AddBookManual from "./src/screens/stack/addBookManual";
import AddBookshelf from "./src/screens/stack/addBookshelf";
import BookInfoPage from "./src/screens/stack/bookInfo";
import Bookshelf from "./src/screens/stack/bookshelf";
import AddBookScanner from "./src/screens/stack/addBookScanner";
import { initializeDatabase } from "./src/database/db";
import { SQLiteProvider } from "expo-sqlite";
import { BookProvider } from "./src/database/controllers/BookController/bookProvider";
import { GlobalModalProvider } from "./src/components/confirmationModal";
import { GenreProvider } from "./src/database/controllers/GenreController/genreProvider";
import { PaperProvider } from "react-native-paper";
import { BookshelfProvider } from "./src/database/controllers/BookshelfController/bookshelfProvider";
import { StatProvider } from "./src/database/controllers/StatController/statProvider";
import { BookCountProvider } from "./src/database/controllers/BookCountController/bookCountProvider";
import { ThemeProvider } from "./src/database/controllers/ThemeController/themeProvider";
import AppContent from "./src/appContent";
import { MessageModalProvider } from "./src/components/messageModal";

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
    <SQLiteProvider databaseName="test.db" onInit={initializeDatabase}>
      <ThemeProvider>
        <MessageModalProvider>
          <AppContent Stack={Stack} />
        </MessageModalProvider>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
