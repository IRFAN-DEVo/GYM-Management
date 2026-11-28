import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "₹"): string {
  return `${currency} ${amount.toLocaleString('en-IN')}`;
}

export function generateId(prefix: string = "id"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

export function generateMemberCode(existingCodes: string[]): string {
  let nextNum = 101;
  const numbers = existingCodes
    .map(code => {
      const match = code.match(/IF-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(n => !isNaN(n) && n > 0);

  if (numbers.length > 0) {
    nextNum = Math.max(...numbers) + 1;
  }
  return `IF-${nextNum.toString().padStart(4, '0')}`;
}
