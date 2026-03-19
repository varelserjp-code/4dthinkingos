import { useState, useCallback } from "react";

export type ContextMenuState = {
  x: number;
  y: number;
  nodeId?: string;
} | null;

export function useContextMenu() {
  const [menu, setMenu] = useState<ContextMenuState>(null);
  const openMenu = useCallback((x: number, y: number, nodeId?: string) => {
    setMenu({ x, y, nodeId });
  }, []);
  const closeMenu = useCallback(() => setMenu(null), []);
  return { menu, openMenu, closeMenu };
}
