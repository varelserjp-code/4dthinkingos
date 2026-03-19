import { useState, useCallback, useEffect } from "react";

export type ThemeMode = "dark" | "light" | "midnight";

export type ThemeSettings = {
  mode: ThemeMode;
  fontSize: number;       // 基準フォントサイズ倍率 (0.8 ~ 1.4)
  leftPanelWidth: number; // px (120 ~ 300)
  rightPanelWidth: number; // px (200 ~ 500)
};

const STORAGE_KEY = "tw-theme-settings";

const DEFAULT_SETTINGS: ThemeSettings = {
  mode: "dark",
  fontSize: 1.0,
  leftPanelWidth: 168,
  rightPanelWidth: 286,
};

const THEMES: Record<ThemeMode, Record<string, string>> = {
  dark: {
    "--tw-bg": "#020202",
    "--tw-bg-panel": "rgba(5,5,5,0.80)",
    "--tw-bg-card": "rgba(255,255,255,0.03)",
    "--tw-bg-input": "rgba(0,0,0,0.40)",
    "--tw-border": "rgba(255,255,255,0.10)",
    "--tw-text": "rgba(255,255,255,0.92)",
    "--tw-text-dim": "rgba(255,255,255,0.60)",
    "--tw-text-muted": "rgba(255,255,255,0.30)",
    "--tw-accent": "#3b82f6",
    "--tw-danger": "#ef4444",
  },
  light: {
    "--tw-bg": "#f5f5f5",
    "--tw-bg-panel": "rgba(255,255,255,0.90)",
    "--tw-bg-card": "rgba(0,0,0,0.03)",
    "--tw-bg-input": "rgba(255,255,255,0.80)",
    "--tw-border": "rgba(0,0,0,0.12)",
    "--tw-text": "rgba(0,0,0,0.88)",
    "--tw-text-dim": "rgba(0,0,0,0.55)",
    "--tw-text-muted": "rgba(0,0,0,0.30)",
    "--tw-accent": "#2563eb",
    "--tw-danger": "#dc2626",
  },
  midnight: {
    "--tw-bg": "#0a0a14",
    "--tw-bg-panel": "rgba(12,12,24,0.85)",
    "--tw-bg-card": "rgba(255,255,255,0.02)",
    "--tw-bg-input": "rgba(0,0,10,0.50)",
    "--tw-border": "rgba(100,120,255,0.12)",
    "--tw-text": "rgba(200,210,255,0.90)",
    "--tw-text-dim": "rgba(160,170,220,0.55)",
    "--tw-text-muted": "rgba(120,130,180,0.35)",
    "--tw-accent": "#6366f1",
    "--tw-danger": "#f43f5e",
  },
};

function loadSettings(): ThemeSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      mode: ["dark", "light", "midnight"].includes(parsed.mode) ? parsed.mode : "dark",
      fontSize: typeof parsed.fontSize === "number" ? Math.max(0.8, Math.min(1.4, parsed.fontSize)) : 1.0,
      leftPanelWidth: typeof parsed.leftPanelWidth === "number" ? Math.max(120, Math.min(300, parsed.leftPanelWidth)) : 168,
      rightPanelWidth: typeof parsed.rightPanelWidth === "number" ? Math.max(200, Math.min(500, parsed.rightPanelWidth)) : 286,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useTheme() {
  const [settings, setSettingsRaw] = useState<ThemeSettings>(loadSettings);

  const setSettings = useCallback((patch: Partial<ThemeSettings>) => {
    setSettingsRaw((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /** ルートdiv に注入するインラインstyle（キャンバスに影響しないよう zoom は含めない） */
  const rootStyle: React.CSSProperties & Record<string, string> = {
    ...THEMES[settings.mode],
    "--tw-font-scale": String(settings.fontSize),
    "--tw-left-w": `${settings.leftPanelWidth}px`,
    "--tw-right-w": `${settings.rightPanelWidth}px`,
    background: THEMES[settings.mode]["--tw-bg"],
    color: THEMES[settings.mode]["--tw-text"],
  };

  /** サイドパネル専用のstyle。zoom でテキストのみスケーリング */
  const panelZoom: React.CSSProperties = {
    zoom: settings.fontSize,
  };

  return { settings, setSettings, rootStyle, panelZoom };
}
