import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import useThemeContext, { Setting, SettingPayload } from "./themeController";
import { Colors, ColorPalette } from "./colors";

interface ThemeContextType {
  setting: Setting | null;
  colors: ColorPalette;
  isLoading: boolean;
  isFirstUse: boolean;
  fetchSetting: () => Promise<void>;
  changeColorPalette: (payload: SettingPayload) => Promise<void>;
  completeFirstUse: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const context = useThemeContext();

  const [setting, setSetting] = useState<Setting | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSetting = useCallback(async () => {
    try {
      setIsLoading(true);

      const result = await context.fetchSetting();
      setSetting(result[0] ?? null);
    } catch (error) {
      console.error("Failed to fetch theme setting:", error);
    } finally {
      setIsLoading(false);
    }
  }, [context.fetchSetting]);

  const changeColorPalette = useCallback(
    async (payload: SettingPayload) => {
      try {
        const success = await context.changeColorPalette(payload);

        if (success) {
          setSetting((previous) =>
            previous
              ? {
                  ...previous,
                  color_palette: payload.color_palette,
                }
              : previous,
          );
        }
      } catch (error) {
        console.error("Failed to change color palette:", error);
      }
    },
    [context.changeColorPalette],
  );

  const completeFirstUse = useCallback(async () => {
    try {
      const success = await context.completeFirstUse();

      if (success) {
        setSetting((previous) =>
          previous
            ? {
                ...previous,
                first_use: 1,
              }
            : previous,
        );
      }
    } catch (error) {
      console.error("Failed to update first use setting:", error);
    }
  }, [context.completeFirstUse]);

  const isFirstUse = setting?.first_use === 1;

  const colors = useMemo(() => {
    return (
      Colors[setting?.color_palette as keyof typeof Colors] ??
      Colors["rose_gold"]
    );
  }, [setting?.color_palette]);

  useEffect(() => {
    fetchSetting();
  }, [fetchSetting]);

  return (
    <ThemeContext.Provider
      value={{
        setting,
        colors,
        isLoading,
        isFirstUse,
        fetchSetting,
        changeColorPalette,
        completeFirstUse,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeProvider() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useThemeProvider must be used within a ThemeProvider");
  }

  return context;
}
