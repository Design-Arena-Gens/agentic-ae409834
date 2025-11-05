"use client";

import { useState } from "react";
import { useSettingsStore } from "@/lib/state";
import { KeyRound, Settings2 } from "lucide-react";
import { motion } from "framer-motion";

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-zinc-200/60 bg-white/70 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <motion.h1
          className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          Agentic Control Center
        </motion.h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <KeyRound size={16} /> Connect Providers
          </button>
        </div>
      </div>
      {open && <ConnectProviders onClose={() => setOpen(false)} />}
    </header>
  );
}

function ConnectProviders({ onClose }: { onClose: () => void }) {
  const { providerKeys, setProviderKey, providers, setProviderModel } = useSettingsStore();

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 p-4">
      <motion.div
        className="w-full max-w-xl rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Connect Providers</h2>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Settings2 size={18} />
          </button>
        </div>
        <div className="space-y-4">
          {providers.map((p) => (
            <div key={p.id} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">{p.name}</span>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-zinc-500">Model</label>
                  <input
                    className="w-56 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    value={p.model}
                    onChange={(e) => setProviderModel(p.id, e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  placeholder={`${p.name} API Key`}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  value={providerKeys[p.id] || ""}
                  onChange={(e) => setProviderKey(p.id, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
