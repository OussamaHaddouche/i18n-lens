import { z } from "zod";

export const SourceFileInputSchema = z.strictObject({
	fileName: z.string(),
	content: z.string(),
});

export type SourceFileInput = z.infer<typeof SourceFileInputSchema>;
