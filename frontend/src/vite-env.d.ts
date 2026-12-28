/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_DEMO_ACCOUNTS?: string;
}

/** demo.vite.ts */
declare module "virtual:demo-data" {
  export const spaces: Omit<import("./types/Space").Space, "id" | "rating" | "reviews" | "hidden">[];
  export const reviews: { workspace: string; author: string; rating: number; comment?: string }[];
}
