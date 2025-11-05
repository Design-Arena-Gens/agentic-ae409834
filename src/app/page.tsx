"use client";

import { AnimatedBackground } from "@/components/AnimatedBackground";
import { Header } from "@/components/Header";
import { KnowledgeBasePanel } from "@/components/KnowledgeBasePanel";
import { ChatPanel } from "@/components/ChatPanel";

export default function Home() {
  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:from-black dark:via-zinc-950 dark:to-zinc-900">
      <AnimatedBackground />
      <Header />
      <main className="relative z-10 mx-auto grid w-full max-w-7xl grid-rows-[auto_1fr] gap-4 px-4 pb-8 pt-24 md:grid-cols-2 md:grid-rows-1 md:gap-6 md:px-8">
        <KnowledgeBasePanel />
        <ChatPanel />
      </main>
    </div>
  );
}
