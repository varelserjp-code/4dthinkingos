export type HistoryFrame = {
  id: string;
  label: string;
  createdAt: string;
  nodes: { id: string; position: [number, number, number]; size: number; frameScale?: number }[];
};
