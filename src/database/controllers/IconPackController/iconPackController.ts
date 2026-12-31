import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { IconPack } from "./iconPacks";

export interface IconPackSetting {
  icon_pack: IconPack;
  animate_background: number; // SQLite stores booleans as 0 or 1
}

export type IconPackPayload = {
  icon_pack: IconPack;
};

export type AnimateBackgroundPayload = {
  animate_background: boolean;
};

export default function useIconPackContext() {
  const db = useSQLiteContext();

  const fetchIconPack = useCallback(async () => {
    const query = `
      SELECT icon_pack, animate_background FROM setting
      WHERE id = 1
    `;

    return await db.getFirstAsync<IconPackSetting>(query);
  }, [db]);

  const changeIconPack = useCallback(
    async (payload: IconPackPayload): Promise<boolean> => {
      const query = `
        UPDATE setting
        SET icon_pack = ?
        WHERE id = 1
      `;

      const result = await db.runAsync(query, [payload.icon_pack]);

      if (result.changes === 0) {
        console.warn("Could not edit icon pack");
        return false;
      }

      return true;
    },
    [db],
  );

  const changeAnimateBackground = useCallback(
    async (payload: AnimateBackgroundPayload): Promise<boolean> => {
      const query = `
        UPDATE setting
        SET animate_background = ?
        WHERE id = 1
      `;

      const result = await db.runAsync(query, [
        payload.animate_background ? 1 : 0,
      ]);

      if (result.changes === 0) {
        console.warn("Could not edit background animation setting");
        return false;
      }

      return true;
    },
    [db],
  );

  return {
    fetchIconPack,
    changeIconPack,
    changeAnimateBackground,
  };
}
