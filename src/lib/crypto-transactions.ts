export function isTrc20Network(network: string): boolean {
  return network.toUpperCase().replace(/[^A-Z0-9]/g, "") === "TRC20";
}

export function validCryptoTransaction(tx: string, network: string): boolean {
  const value = tx.trim();
  return isTrc20Network(network)
    ? /^[0-9a-fA-F]{64}$/.test(value)
    : value.length >= 10 && value.length <= 200;
}

export function normalizeCryptoTransaction(tx: string, network: string): string {
  return isTrc20Network(network) ? tx.trim().toLowerCase() : tx.trim();
}

export function canApproveCryptoPurchase(tx: string, network: string, verified: boolean): boolean {
  return verified && validCryptoTransaction(tx, network);
}