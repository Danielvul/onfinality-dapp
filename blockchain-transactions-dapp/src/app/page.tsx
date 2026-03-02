import { ConnectButton } from "@/components/ConnectButton";
import { WalletBalance } from "@/components/WalletBalance";
import { TransactionHistory } from "@/components/TransactionHistory";
import { SendButton } from "@/components/SendButton";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-end gap-4 p-4">
        <WalletBalance />
        <SendButton />
        <ConnectButton />
      </header>
      <div className="flex justify-center py-8">
        <TransactionHistory />
      </div>
    </main>
  );
}
