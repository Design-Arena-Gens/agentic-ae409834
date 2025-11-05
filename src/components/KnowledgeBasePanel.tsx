"use client";

import { useMemo, useState } from "react";
import { useKnowledgeBase } from "@/lib/state";
import { Plus, Pin, Trash2, Search, Tag, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function KnowledgeBasePanel() {
  const { items, addItem, removeItem, updateItem, selectedIds, toggleSelected } = useKnowledgeBase();
  const [query, setQuery] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return items
      .filter((i) =>
        !q
          ? true
          : i.title.toLowerCase().includes(q) ||
            i.content.toLowerCase().includes(q) ||
            i.tags.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);
  }, [items, query]);

  function addNew() {
    if (!newTitle || !newContent) return;
    const tags = newTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    addItem({ title: newTitle, content: newContent, tags, pinned: false });
    setNewTitle("");
    setNewContent("");
    setNewTags("");
  }

  return (
    <section className="flex min-h-[70dvh] flex-col gap-4 rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/60 md:h-[calc(100dvh-8rem)]">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Knowledge Base</h2>
        <span className="text-xs text-zinc-500">{selectedIds.length} selected</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            placeholder="Search..."
            className="w-full rounded-md border border-zinc-300 bg-white py-2 pl-8 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {filtered.map((i) => (
            <motion.div
              key={i.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`group rounded-lg border p-3 text-sm shadow-sm transition-colors dark:border-zinc-800 ${
                selectedIds.includes(i.id)
                  ? "border-emerald-400/60 bg-emerald-50/50 dark:bg-emerald-950/30"
                  : "border-zinc-200 bg-white dark:bg-zinc-900"
              }`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <h3 className="font-medium">{i.title}</h3>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {i.tags.map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        <Tag size={10} /> {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    title="Pin"
                    onClick={() => updateItem(i.id, { pinned: !i.pinned })}
                    className={`rounded-md p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${i.pinned ? "text-amber-600" : "text-zinc-500"}`}
                  >
                    <Pin size={16} />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => removeItem(i.id)}
                    className="rounded-md p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="line-clamp-3 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{i.content}</p>
              <div className="mt-2 flex items-center justify-between">
                <button
                  onClick={() => toggleSelected(i.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition ${
                    selectedIds.includes(i.id)
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                  }`}
                >
                  {selectedIds.includes(i.id) ? <Check size={14} /> : null}
                  {selectedIds.includes(i.id) ? "Selected" : "Inject"}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-auto rounded-lg border border-dashed border-zinc-300 p-3 dark:border-zinc-700">
        <h3 className="mb-2 text-xs font-semibold text-zinc-500">Add new</h3>
        <div className="mb-2 grid grid-cols-1 gap-2 md:grid-cols-2">
          <input
            placeholder="Title"
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <input
            placeholder="Tags (comma separated)"
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={newTags}
            onChange={(e) => setNewTags(e.target.value)}
          />
        </div>
        <textarea
          placeholder="Content"
          rows={3}
          className="mb-2 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
        />
        <button
          onClick={addNew}
          className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <Plus size={16} /> Add to knowledge base
        </button>
      </div>
    </section>
  );
}
