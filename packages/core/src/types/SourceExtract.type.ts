import { z } from "zod";
import { LocationSchema } from "./Location.type";

export const MessageRefSchema = z.strictObject({
	id: z.string(),
	location: LocationSchema,
});
export type MessageRef = z.infer<typeof MessageRefSchema>;

export const HardcodedStringSchema = z.strictObject({
	text: z.string(),
	location: LocationSchema,
});
export type HardcodedString = z.infer<typeof HardcodedStringSchema>;

export const SourceExtractSchema = z.strictObject({
	messageRefs: z.array(MessageRefSchema),
	hardcoded: z.array(HardcodedStringSchema),
});
export type SourceExtract = z.infer<typeof SourceExtractSchema>;
