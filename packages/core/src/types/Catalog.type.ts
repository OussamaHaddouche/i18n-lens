import { z } from "zod";

export const CatalogSchema = z.record(z.string(), z.string());
export type Catalog = z.infer<typeof CatalogSchema>;

export const CatalogMapSchema = z.record(z.string(), CatalogSchema);
export type CatalogMap = z.infer<typeof CatalogMapSchema>;
