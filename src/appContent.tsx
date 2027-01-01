import { useState, useEffect, useRef } from "react";
import {
  View,
  StatusBar,
  KeyboardAvoidingView,
  Animated,
  StyleSheet,
} from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { PortalProvider } from "@gorhom/portal";
import WelcomeScreen from "./screens/welcome";
import MainTabsLayout from "./screens/_layout";
import AddBookOptions from "./screens/stack/addBookOptions";
import AddBookManual from "./screens/stack/addBookManual";
import AddBookshelf from "./screens/stack/addBookshelf";
import BookInfoPage from "./screens/stack/bookInfo";
import Bookshelf from "./screens/stack/bookshelf";
import AddBookScanner from "./screens/stack/addBookScanner";
import BookNotes from "./screens/stack/bookNotes";
import ReadingGoal from "./screens/stack/readingGoal";
import LetterPage from "./screens/stack/surprise";
import { BookProvider } from "./database/controllers/BookController/bookProvider";
import { GenreProvider } from "./database/controllers/GenreController/genreProvider";
import { BookshelfProvider } from "./database/controllers/BookshelfController/bookshelfProvider";
import { StatProvider } from "./database/controllers/StatController/statProvider";
import { BookCountProvider } from "./database/controllers/BookCountController/bookCountProvider";
import { BookNotesProvider } from "./database/controllers/NotesController/notesProvider";
import { ReadingGoalsProvider } from "./database/controllers/ReadingGoalController/readingGoalProvider";
import { GlobalModalProvider } from "./components/confirmationModal";
import { PaperProvider } from "react-native-paper";
import { useThemeProvider } from "./database/controllers/ThemeController/themeProvider";

import BookLoader from "./components/bookLoader";

import { Platform } from "react-native";
import { ISBNProvider } from "./database/controllers/IsbnScannerController/IsbnScannerProvider";

export default function AppContent({ Stack }: any) {
  const { colors, isLoading, isFirstUse, setting } = useThemeProvider();

  const [initialRoute, setInitialRoute] = useState<string | null>(null);
  const [showLoader, setShowLoader] = useState(true);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isLoading && setting) {
      setInitialRoute(!isFirstUse ? "Welcome" : "MainTabs");
    }
  }, [isLoading, setting, isFirstUse]);

  useEffect(() => {
    if (!initialRoute) return;

    const animation = Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 700,
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished) {
        setShowLoader(false);
      }
    });

    return () => animation.stop();
  }, [initialRoute, fadeAnim]);

  return (
    <BookCountProvider>
      <View style={{ flex: 1 }}>
        {initialRoute && (
          <>
            <StatusBar barStyle={`${colors.mode}-content`} />

            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
              style={{ flex: 1, width: "100%" }}
            >
              <ReadingGoalsProvider>
                <BookNotesProvider>
                  <StatProvider>
                    <BookshelfProvider>
                      <PaperProvider>
                        <GlobalModalProvider>
                          <GenreProvider>
                            <BookProvider>
                              <PortalProvider>
                                <ISBNProvider>
                                  <NavigationContainer
                                    theme={{
                                      dark: false,
                                      colors: {
                                        primary: colors.primary,
                                        background: "transparent",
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
                                        bold: {
                                          fontFamily: "System",
                                          fontWeight: "700",
                                        },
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
                                </ISBNProvider>
                              </PortalProvider>
                            </BookProvider>
                          </GenreProvider>
                        </GlobalModalProvider>
                      </PaperProvider>
                    </BookshelfProvider>
                  </StatProvider>
                </BookNotesProvider>
              </ReadingGoalsProvider>
            </KeyboardAvoidingView>
          </>
        )}

        {/* Loading overlay */}
        {showLoader && (
          <Animated.View
            pointerEvents="auto"
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: fadeAnim,
                zIndex: 999,
                backgroundColor: colors.background,
              },
            ]}
          >
            <BookLoader />
          </Animated.View>
        )}
      </View>
    </BookCountProvider>
  );
}
