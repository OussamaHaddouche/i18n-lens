import { z } from "zod";

export const LocationSchema = z.strictObject({
	file: z.string(),
	line: z.number().optional(),
	column: z.number().optional(),
});

export type Location = z.infer<typeof LocationSchema>;
