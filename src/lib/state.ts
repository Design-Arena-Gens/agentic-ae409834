"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { KnowledgeItem, ProviderConfig, ProviderId } from "./types";

export interface SettingsState {
  providerKeys: Partial<Record<ProviderId, string>>;
  providers: ProviderConfig[];
  setProviderKey: (id: ProviderId, key: string) => void;
  setProviderModel: (id: ProviderId, model: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      providerKeys: {},
      providers: [
        { id: "openai", name: "OpenAI", model: "gpt-4o-mini" },
        { id: "openrouter", name: "OpenRouter", model: "openrouter/auto" },
      ],
      setProviderKey: (id, key) =>
        set((s) => ({ providerKeys: { ...s.providerKeys, [id]: key } })),
      setProviderModel: (id, model) =>
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === id ? { ...p, model } : p
          ),
        })),
    }),
    { name: "agentic-settings" }
  )
);

export interface KnowledgeBaseState {
  items: KnowledgeItem[];
  selectedIds: string[]; // injected into chat
  addItem: (item: Omit<KnowledgeItem, "id" | "createdAt">) => void;
  removeItem: (id: string) => void;
  toggleSelected: (id: string) => void;
  updateItem: (id: string, patch: Partial<KnowledgeItem>) => void;
  clearAll: () => void;
}

export const useKnowledgeBase = create<KnowledgeBaseState>()(
  persist(
    (set, get) => ({
      items: [],
      selectedIds: [],
      addItem: (item) =>
        set((s) => ({
          items: [
            ...s.items,
            {
              ...item,
              id: crypto.randomUUID(),
              createdAt: Date.now(),
            },
          ],
        })),
      removeItem: (id) =>
        set((s) => ({
          items: s.items.filter((i) => i.id !== id),
          selectedIds: s.selectedIds.filter((x) => x !== id),
        })),
      toggleSelected: (id) =>
        set((s) => ({
          selectedIds: s.selectedIds.includes(id)
            ? s.selectedIds.filter((x) => x !== id)
            : [...s.selectedIds, id],
        })),
      updateItem: (id, patch) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),
      clearAll: () => set({ items: [], selectedIds: [] }),
    }),
    { name: "agentic-knowledge-base" }
  )
);
