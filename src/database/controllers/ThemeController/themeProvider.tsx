import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import useThemeContext, { Setting, SettingPayload } from "./themeController";

import { Colors, ColorPalette, ColorPaletteName } from "./colors";

interface ThemeContextType {
  setting: Setting | null;
  colors: ColorPalette;
  isLoading: boolean;
  fetchSetting: () => Promise<void>;
  changeColorPalette: (payload: SettingPayload) => Promise<void>;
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
        await context.changeColorPalette(payload);

        setSetting(
          (previous) =>
            ({
              ...(previous ?? {}),
              color_palette: payload.color_palette,
            }) as Setting,
        );
      } catch (error) {
        console.error("Failed to change color palette:", error);
      }
    },
    [context.changeColorPalette],
  );

  const colors = useMemo(() => {
    const paletteName = setting?.color_palette as ColorPaletteName;

    return Colors[paletteName] ?? Colors["rose_gold"];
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
        fetchSetting,
        changeColorPalette,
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
