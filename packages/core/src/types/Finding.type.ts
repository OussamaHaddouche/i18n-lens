import { z } from "zod";
import { LocationSchema } from "./Location.type";
import { RuleSchema } from "./Rules.type";
import { SeveritySchema } from "./Severity.type";

export const FindingSchema = z.strictObject({
	severity: SeveritySchema,
	ruleId: RuleSchema,
	message: z.string(),
	location: LocationSchema,
});

export type Finding = z.infer<typeof FindingSchema>;
