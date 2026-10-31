import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";

export interface Setting {
  color_palette: string;
}

export type SettingPayload = {
  color_palette: string;
};

export default function useThemeContext() {
  const db = useSQLiteContext();

  const fetchSetting = useCallback(async () => {
    const query = `
      SELECT * FROM setting
    `;

    return await db.getAllAsync<Setting>(query);
  }, [db]);

  const changeColorPalette = useCallback(
    async (payload: SettingPayload): Promise<boolean> => {
      const query = `
        UPDATE setting
        SET color_palette = ?
        WHERE id = 1
      `;

      const result = await db.runAsync(query, [payload.color_palette]);

      if (result.changes === 0) {
        console.warn("Could not edit color palette");
        return false;
      }

      return true;
    },
    [db],
  );

  return {
    fetchSetting,
    changeColorPalette,
  };
}
