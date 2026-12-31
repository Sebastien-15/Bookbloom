import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import useIconPackContext, { IconPackPayload } from "./iconPackController";

import { IconPack } from "./iconPacks";

interface IconPackContextType {
  iconPack: IconPack;
  isLoading: boolean;
  fetchIconPack: () => Promise<void>;
  changeIconPack: (payload: IconPackPayload) => Promise<void>;
}

const IconPackContext = createContext<IconPackContextType | undefined>(
  undefined,
);

export function IconPackProvider({ children }: { children: React.ReactNode }) {
  const context = useIconPackContext();

  const [iconPack, setIconPack] = useState<IconPack>("books");
  const [isLoading, setIsLoading] = useState(true);

  const fetchIconPack = useCallback(async () => {
    try {
      setIsLoading(true);

      const result = await context.fetchIconPack();

      setIconPack(result?.icon_pack ?? "books");
    } catch (error) {
      console.error("Failed to fetch icon pack:", error);
    } finally {
      setIsLoading(false);
    }
  }, [context.fetchIconPack]);

  const changeIconPack = useCallback(
    async (payload: IconPackPayload) => {
      try {
        const success = await context.changeIconPack(payload);

        if (success) {
          setIconPack(payload.icon_pack);
        }
      } catch (error) {
        console.error("Failed to change icon pack:", error);
      }
    },
    [context.changeIconPack],
  );

  useEffect(() => {
    fetchIconPack();
  }, [fetchIconPack]);

  return (
    <IconPackContext.Provider
      value={{
        iconPack,
        isLoading,
        fetchIconPack,
        changeIconPack,
      }}
    >
      {children}
    </IconPackContext.Provider>
  );
}

export function useIconPackProvider() {
  const context = useContext(IconPackContext);

  if (!context) {
    throw new Error(
      "useIconPackProvider must be used within an IconPackProvider",
    );
  }

  return context;
}
