import { ConnectButton } from "@/components/ConnectButton";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="flex justify-end p-4">
        <ConnectButton />
      </header>
    </main>
  );
}
