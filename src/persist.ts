import { invoke } from "@tauri-apps/api/core";
import type { InventoryState } from "./types";

export async function loadFromDisk(): Promise<InventoryState | null> {
  const raw = await invoke<string | null>("load_inventory");
  if (raw == null || raw === "") return null;
  return JSON.parse(raw) as InventoryState;
}

export async function saveToDisk(data: InventoryState): Promise<void> {
  await invoke("save_inventory", { data: JSON.stringify(data, null, 2) });
}
