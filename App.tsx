import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { initializeDatabase } from "./src/database/db";
import { SQLiteProvider } from "expo-sqlite";
import { ThemeProvider } from "./src/database/controllers/ThemeController/themeProvider";
import AppContent from "./src/appContent";
import { MessageModalProvider } from "./src/components/messageModal";

const Stack = createNativeStackNavigator();

export default function App() {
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
