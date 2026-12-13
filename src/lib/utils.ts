import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const formatPrice = (n: number) => `${new Intl.NumberFormat("ar-EG").format(n)} جنيه`;
