import { EthereumBlock } from "@subql/types-ethereum";
import { Transaction } from "../types";

export async function handleBlock(block: EthereumBlock): Promise<void> {
  if (!block.transactions) return;

  for (const tx of block.transactions) {
    const value = BigInt(tx.value?.toString() || "0");
    
    if (value > BigInt(0)) {
      logger.info(`Native ETH transfer at block ${block.number}: ${tx.hash}`);

      const transaction = Transaction.create({
        id: tx.hash,
        blockHeight: BigInt(block.number),
        from: tx.from,
        to: tx.to || undefined,
        value: value,
        gasPrice: tx.gasPrice ? BigInt(tx.gasPrice.toString()) : undefined,
        timestamp: BigInt(block.timestamp),
      });

      await transaction.save();
    }
  }
}
