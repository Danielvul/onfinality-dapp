"use client";

import { useAccount } from "wagmi";
import { useEffect, useState } from "react";

const RPC_URL = process.env.NEXT_PUBLIC_ONFINALITY_RPC_URL!;

export function WalletBalance() {
  const { address, isConnected } = useAccount();
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  console.log("WalletBalance render - isConnected:", isConnected, "address:", address);

  useEffect(() => {
    console.log("WalletBalance useEffect - isConnected:", isConnected, "address:", address);
    if (!isConnected || !address) {
      setBalance(null);
      return;
    }

    async function fetchBalance() {
      setLoading(true);
      try {
        const response = await fetch(RPC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            method: "eth_getBalance",
            params: [address, "latest"],
            id: 1,
          }),
        });

        const data = await response.json();
        console.log("RPC response:", data);
        if (data.result) {
          const weiBalance = BigInt(data.result);
          const ethBalance = Number(weiBalance) / 1e18;
          setBalance(ethBalance.toFixed(4));
        } else {
          console.error("No result in response:", data);
          setBalance("Error");
        }
      } catch (error) {
        console.error("Failed to fetch balance:", error);
        setBalance("Error");
      } finally {
        setLoading(false);
      }
    }

    fetchBalance();
  }, [address, isConnected]);

  if (!isConnected) {
    console.log("WalletBalance: not connected, returning null");
    return null;
  }

  return (
    <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
      {loading ? "Loading..." : balance ? `${balance} ETH` : "—"}
    </div>
  );
}