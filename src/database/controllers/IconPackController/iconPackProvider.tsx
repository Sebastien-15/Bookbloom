import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import useIconPackContext, {
  IconPackPayload,
  AnimateBackgroundPayload,
} from "./iconPackController";

import { IconPack } from "./iconPacks";

interface IconPackContextType {
  iconPack: IconPack;
  animateBackground: boolean;
  isLoading: boolean;
  fetchIconPack: () => Promise<void>;
  changeIconPack: (payload: IconPackPayload) => Promise<void>;
  changeAnimateBackground: (payload: AnimateBackgroundPayload) => Promise<void>;
}

const IconPackContext = createContext<IconPackContextType | undefined>(
  undefined,
);

export function IconPackProvider({ children }: { children: React.ReactNode }) {
  const context = useIconPackContext();

  const [iconPack, setIconPack] = useState<IconPack>("books");
  const [animateBackground, setAnimateBackground] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchIconPack = useCallback(async () => {
    try {
      setIsLoading(true);

      const result = await context.fetchIconPack();

      setIconPack(result?.icon_pack ?? "books");
      setAnimateBackground(result?.animate_background === 1);
    } catch (error) {
      console.error("Failed to fetch icon pack settings:", error);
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

  const changeAnimateBackground = useCallback(
    async (payload: AnimateBackgroundPayload) => {
      try {
        const success = await context.changeAnimateBackground(payload);

        if (success) {
          setAnimateBackground(payload.animate_background);
        }
      } catch (error) {
        console.error("Failed to change background animation setting:", error);
      }
    },
    [context.changeAnimateBackground],
  );

  useEffect(() => {
    fetchIconPack();
  }, [fetchIconPack]);

  return (
    <IconPackContext.Provider
      value={{
        iconPack,
        animateBackground,
        isLoading,
        fetchIconPack,
        changeIconPack,
        changeAnimateBackground,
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
