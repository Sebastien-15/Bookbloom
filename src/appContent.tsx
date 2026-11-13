import { useState, useEffect } from "react";
import { View, ActivityIndicator, StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { PortalProvider } from "@gorhom/portal";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { test } from "./themes";
import WelcomeScreen from "./screens/welcome";
import MainTabsLayout from "./screens/_layout";
import AddBookOptions from "./screens/stack/addBookOptions";
import AddBookManual from "./screens/stack/addBookManual";
import AddBookshelf from "./screens/stack/addBookshelf";
import BookInfoPage from "./screens/stack/bookInfo";
import Bookshelf from "./screens/stack/bookshelf";
import AddBookScanner from "./screens/stack/addBookScanner";
import { initializeDatabase } from "./database/db";
import { SQLiteProvider } from "expo-sqlite";
import { BookProvider } from "./database/controllers/BookController/bookProvider";
import { GlobalModalProvider } from "./components/confirmationModal";
import { GenreProvider } from "./database/controllers/GenreController/genreProvider";
import { PaperProvider } from "react-native-paper";
import { BookshelfProvider } from "./database/controllers/BookshelfController/bookshelfProvider";
import { StatProvider } from "./database/controllers/StatController/statProvider";
import { BookCountProvider } from "./database/controllers/BookCountController/bookCountProvider";
import {
  ThemeProvider,
  useThemeProvider,
} from "./database/controllers/ThemeController/themeProvider";
import BookNotes from "./screens/stack/bookNotes";
import { BookNotesProvider } from "./database/controllers/NotesController/notesProvider";
import ReadingGoal from "./screens/stack/readingGoal";
import { ReadingGoalsProvider } from "./database/controllers/ReadingGoalController/readingGoalProvider";
import LetterPage from "./screens/stack/surprise";

export default function AppContent({ Stack }: any) {
  const { colors, isLoading } = useThemeProvider();
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    const hasSeenWelcome = false;

    setInitialRoute(hasSeenWelcome ? "MainTabs" : "Welcome");
  }, []);

  if (isLoading || !initialRoute) {
    return (
      <View style={test.styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  return (
    // Move your existing providers and NavigationContainer here.
    // Your navigation code can now access `colors`.
    <BookCountProvider>
      <StatusBar barStyle={`${colors.mode}-content`} />
      <ReadingGoalsProvider>
        <BookNotesProvider>
          <StatProvider>
            <BookshelfProvider>
              <PaperProvider>
                <GlobalModalProvider>
                  <GenreProvider>
                    <BookProvider>
                      <PortalProvider>
                        <NavigationContainer
                          theme={{
                            dark: false,
                            colors: {
                              primary: colors.primary,
                              background: colors.background,
                              card: colors.card_1,
                              text: colors.text,
                              border: colors.border,
                              notification: colors.primary,
                            },
                            fonts: {
                              regular: {
                                fontFamily: "System",
                                fontWeight: "400",
                              },
                              medium: {
                                fontFamily: "System",
                                fontWeight: "500",
                              },
                              bold: { fontFamily: "System", fontWeight: "700" },
                              heavy: {
                                fontFamily: "System",
                                fontWeight: "900",
                              },
                            },
                          }}
                        >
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
                              contentStyle: {
                                backgroundColor: colors.background,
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
                            <Stack.Screen
                              name="MainTabs"
                              component={MainTabsLayout}
                            />
                            <Stack.Screen
                              name="AddBookOptions"
                              component={AddBookOptions}
                            />
                            <Stack.Screen
                              name="AddBookManual"
                              component={AddBookManual}
                              options={{
                                headerShown: true,
                                title: "Add Book",
                              }}
                            />
                            <Stack.Screen
                              name="AddBookScanner"
                              component={AddBookScanner}
                              options={{
                                headerShown: true,
                                title: "Scan Barcode",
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
                            <Stack.Screen
                              name="BookNotes"
                              component={BookNotes}
                              options={{
                                headerShown: true,
                                title: "",
                              }}
                            />
                            <Stack.Screen
                              name="ReadingGoal"
                              component={ReadingGoal}
                              options={{
                                headerShown: true,
                                title: "",
                              }}
                            />
                            <Stack.Screen
                              name="Surprise"
                              component={LetterPage}
                              options={{
                                title: "",
                              }}
                            />
                          </Stack.Navigator>
                        </NavigationContainer>
                      </PortalProvider>
                    </BookProvider>
                  </GenreProvider>
                </GlobalModalProvider>
              </PaperProvider>
            </BookshelfProvider>
          </StatProvider>
        </BookNotesProvider>
      </ReadingGoalsProvider>
    </BookCountProvider>
  );
}
