import { queryOptions } from "@tanstack/react-query";
import { getSpallReadings, getSpallWallet } from "@/lib/spall.functions";

export const spallReadingsOptions = (userId: string) => queryOptions({ queryKey: ["spall", "readings", userId], queryFn: () => getSpallReadings() });
export const spallWalletOptions = (userId: string) => queryOptions({ queryKey: ["spall", "wallet", userId], queryFn: () => getSpallWallet() });