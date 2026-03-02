"use client";

import { useState, useEffect } from "react";
import { useAccount, useSendTransaction } from "wagmi";
import { parseEther } from "viem";

const RPC_URL = process.env.NEXT_PUBLIC_ONFINALITY_RPC_URL!;

interface SendModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SendModal({ isOpen, onClose }: SendModalProps) {
  const { address } = useAccount();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState<string | null>(null);
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);
  const [estimatedGas, setEstimatedGas] = useState<bigint | null>(null);
  const [estimatingFee, setEstimatingFee] = useState(false);
  const [feeError, setFeeError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const { sendTransaction, isPending, isSuccess, isError, error, reset } = useSendTransaction();

  const fetchBalance = async () => {
    if (!address) return;
    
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
      if (data.result) {
        setBalance(data.result);
      }
    } catch (err) {
      console.error("Failed to fetch balance:", err);
    }
  };

  const fetchGasPrice = async () => {
    try {
      const response = await fetch(RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "eth_gasPrice",
          params: [],
          id: 1,
        }),
      });
      const data = await response.json();
      if (data.result) {
        setGasPrice(BigInt(data.result));
      }
    } catch (err) {
      console.error("Failed to fetch gas price:", err);
    }
  };

  const estimateGas = async () => {
    if (!address || !recipient || !amount) return;
    
    const isValidAddress = /^0x[a-fA-F0-9]{40}$/.test(recipient);
    const parsedAmount = parseFloat(amount);
    
    if (!isValidAddress || isNaN(parsedAmount) || parsedAmount <= 0) {
      setEstimatedGas(null);
      return;
    }

    setEstimatingFee(true);
    setFeeError(null);

    try {
      const valueInWei = BigInt(Math.floor(parsedAmount * 1e18));
      const response = await fetch(RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "eth_estimateGas",
          params: [{
            from: address,
            to: recipient,
            value: "0x" + valueInWei.toString(16),
          }],
          id: 1,
        }),
      });
      const data = await response.json();
      if (data.result) {
        setEstimatedGas(BigInt(data.result));
      } else if (data.error) {
        setFeeError(data.error.message);
        setEstimatedGas(null);
      }
    } catch (err) {
      console.error("Failed to estimate gas:", err);
      setFeeError("Failed to estimate fee");
    } finally {
      setEstimatingFee(false);
    }
  };

  useEffect(() => {
    if (isOpen && address) {
      fetchBalance();
      fetchGasPrice();
    }
  }, [isOpen, address]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (recipient && amount) {
        estimateGas();
      }
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [recipient, amount, address]);

  const handleClose = () => {
    setRecipient("");
    setAmount("");
    setBalance(null);
    setGasPrice(null);
    setEstimatedGas(null);
    setFeeError(null);
    setTxHash(null);
    reset();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recipient || !amount) return;

    sendTransaction(
      {
        to: recipient as `0x${string}`,
        value: parseEther(amount),
      },
      {
        onSuccess: (hash) => {
          setTxHash(hash);
        },
      }
    );
  };

  const formatEth = (wei: bigint) => {
    const eth = Number(wei) / 1e18;
    if (eth < 0.000001) {
      return eth.toExponential(2);
    }
    return eth.toFixed(6);
  };

  const balanceInWei = balance ? BigInt(balance) : null;
  const estimatedFee = gasPrice && estimatedGas ? gasPrice * estimatedGas : null;
  const amountInWei = amount && !isNaN(parseFloat(amount)) ? BigInt(Math.floor(parseFloat(amount) * 1e18)) : null;
  const totalCost = amountInWei && estimatedFee ? amountInWei + estimatedFee : null;
  const hasInsufficientFunds = balanceInWei && totalCost ? totalCost > balanceInWei : false;

  if (!isOpen) return null;

  if (isSuccess && txHash) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div 
          className="absolute inset-0 bg-black/50" 
          onClick={handleClose}
        />
        <div className="relative bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Transaction Sent
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
              Your transaction has been submitted to the network.
            </p>
            <div className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-3 mb-6">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Transaction Hash</p>
              <p className="text-sm font-mono text-zinc-900 dark:text-zinc-100 break-all">
                {txHash}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full px-4 py-3 rounded-full bg-foreground text-background font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50" 
        onClick={handleClose}
      />
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Send Base Sepolia (Testnet) ETH
          </h3>
          <button
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {balanceInWei !== null && (
          <div className="mb-4 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Available Balance</p>
            <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatEth(balanceInWei)} ETH
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label 
              htmlFor="recipient" 
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
            >
              Recipient Address
            </label>
            <input
              id="recipient"
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="0x..."
              disabled={isPending}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 font-mono text-sm disabled:opacity-50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label 
                htmlFor="amount" 
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Amount (ETH)
              </label>
              {balanceInWei && gasPrice && !isPending && (
                <button
                  type="button"
                  onClick={() => {
                    const gasUnits = estimatedGas ?? BigInt(21000);
                    const maxFee = gasPrice * gasUnits;
                    const maxAmount = balanceInWei - maxFee;
                    if (maxAmount > 0) {
                      const ethAmount = Number(maxAmount) / 1e18;
                      setAmount(ethAmount.toString());
                    }
                  }}
                  className="text-xs font-medium text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Max
                </button>
              )}
            </div>
            <input
              id="amount"
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              disabled={isPending}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 text-sm disabled:opacity-50"
            />
          </div>

          {(estimatedFee || estimatingFee || feeError) && (
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 space-y-2">
              {estimatingFee ? (
                <p className="text-sm text-zinc-500">Estimating fee...</p>
              ) : feeError ? (
                <p className="text-sm text-red-500">Insufficient funds</p>
              ) : estimatedFee && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">Estimated Fee</span>
                    <span className="text-zinc-900 dark:text-zinc-100">{formatEth(estimatedFee)} ETH</span>
                  </div>
                  {totalCost && (
                    <div className="flex justify-between text-sm font-medium border-t border-zinc-200 dark:border-zinc-700 pt-2">
                      <span className="text-zinc-600 dark:text-zinc-400">Total</span>
                      <span className={hasInsufficientFunds ? "text-red-500" : "text-zinc-900 dark:text-zinc-100"}>
                        {formatEth(totalCost)} ETH
                      </span>
                    </div>
                  )}
                  {hasInsufficientFunds && (
                    <p className="text-sm text-red-500">Insufficient funds</p>
                  )}
                </>
              )}
            </div>
          )}

          {isError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
              <p className="text-sm text-red-500">
                {error?.message || "Transaction failed"}
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="flex-1 px-4 py-3 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!estimatedFee || hasInsufficientFunds || estimatingFee || isPending}
              className="flex-1 px-4 py-3 rounded-full bg-foreground text-background font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Confirming..." : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
