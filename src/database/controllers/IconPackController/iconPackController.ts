import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { IconPack } from "./iconPacks";

export interface IconPackSetting {
  icon_pack: IconPack;
}

export type IconPackPayload = {
  icon_pack: IconPack;
};

export default function useIconPackContext() {
  const db = useSQLiteContext();

  const fetchIconPack = useCallback(async () => {
    const query = `
      SELECT icon_pack FROM setting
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

  return {
    fetchIconPack,
    changeIconPack,
  };
}
