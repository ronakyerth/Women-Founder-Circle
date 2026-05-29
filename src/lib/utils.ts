import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCategoryDisplay = (cat: string) => {
  if (!cat) return '';
  return cat.replace(/DÃ©cor/g, 'Décor').replace(/CafÃ©s/g, 'Cafés').replace(/MacramÃ©/g, 'Macramé');
};
