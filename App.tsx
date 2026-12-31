import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { initializeDatabase } from "./src/database/db";
import { SQLiteProvider } from "expo-sqlite";
import { ThemeProvider } from "./src/database/controllers/ThemeController/themeProvider";
import AppContent from "./src/appContent";
import { MessageModalProvider } from "./src/components/messageModal";
import { IconPackProvider } from "./src/database/controllers/IconPackController/iconPackProvider";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SQLiteProvider databaseName="test.db" onInit={initializeDatabase}>
      <ThemeProvider>
        <IconPackProvider>
          <MessageModalProvider>
            <AppContent Stack={Stack} />
          </MessageModalProvider>
        </IconPackProvider>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
