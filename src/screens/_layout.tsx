import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Pressable } from "react-native";
import HomeScreen from "./home";
import Ionicons from "@react-native-vector-icons/ionicons";
import Header from "../components/header";
import BookShelvesScreen from "./bookshelves";
import SettingsScreen from "./settings";
import StatScreen from "./stats";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

const Tab = createBottomTabNavigator();

export default function MainTabsLayout() {
  const { colors } = useThemeProvider();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        sceneStyle: {
          backgroundColor: colors.background,
        },

        tabBarStyle: {
          backgroundColor: colors.tabBackground,
          borderWidth: 1,
          borderTopColor: colors.tabBorder,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          height: 90,
          paddingTop: 10,
        },

        tabBarButton: (props) => (
          <Pressable
            {...props}
            android_ripple={undefined}
            style={({ pressed }) => [
              props.style,
              {
                opacity: pressed ? 0.6 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
          />
        ),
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
              headerText={"Your Library"}
              headerSubText={"Where the wildest dreams take place!"}
              icon={<Ionicons name="book" color={colors.primary} size={40} />}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Bookshelves"
        component={BookShelvesScreen}
        options={{
          tabBarIcon: ({ focused, size, color }) => (
            <Ionicons
              name={focused ? "library" : "library-outline"}
              size={size}
              color={color}
            />
          ),
          header: () => (
            <Header
              headerText={"My Bookshelves"}
              headerSubText={"Organized chaos!"}
              icon={
                <Ionicons name="library" color={colors.primary} size={40} />
              }
            />
          ),
        }}
      />

      <Tab.Screen
        name="Statistics"
        component={StatScreen}
        options={{
          tabBarIcon: ({ focused, size, color }) => (
            <Ionicons
              name={focused ? "stats-chart" : "stats-chart-outline"}
              size={size}
              color={color}
            />
          ),
          header: () => (
            <Header
              headerText={"Your Reading Stats"}
              headerSubText={"A look at your library and reading habits"}
              icon={
                <Ionicons name="stats-chart" color={colors.primary} size={40} />
              }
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
          header: () => <Header headerText={"Settings"} headerSubText={""} />,
        }}
      />
    </Tab.Navigator>
  );
}
