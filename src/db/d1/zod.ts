import { z } from "zod";

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

const optionalText = z.string().trim().optional();

export const evidenceItemSchema = z.object({
  category: z.string().trim().min(1),
  key: z.string().trim().min(1),
  name: z.string().trim().min(1),
  type: z.string().trim().optional(),
  size: z.number().int().nonnegative().optional(),
});

export const victimReportSchema = z
  .object({
    fullName: requiredText("Victim full name"),
    age: optionalText,
    gender: optionalText,
    dateOfDeath: requiredText("Date of death"),
    locationCity: optionalText,
    locationArea: optionalText,
    locationCoordinates: optionalText,
    circumstances: requiredText("Circumstances of death"),
    allegedResponsibleForce: optionalText,
    sourceOfInfo: z.enum(["family", "witness", "media", "hospital", "other"]),
    sourceDetails: optionalText,
    relationshipToVictim: optionalText,
    evidence: z.array(evidenceItemSchema).max(50).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.sourceOfInfo === "other" && !data.sourceDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please describe the source of information",
        path: ["sourceDetails"],
      });
    }
  });

export const detentionReportSchema = z
  .object({
    fullName: requiredText("Person's full name"),
    dateLastSeen: requiredText("Date last seen"),
    placeLastSeen: requiredText("Place last seen"),
    arrestingAuthority: optionalText,
    status: z.enum(["detained", "missing", "unknown"]),
    detentionFacility: optionalText,
    charges: optionalText,
    lastContactDate: optionalText,
    healthConcerns: z.enum(["yes", "no"]),
    healthConcernsDetails: optionalText,
    evidence: z.array(evidenceItemSchema).max(50).optional(),
    familyContact: optionalText,
  })
  .superRefine((data, ctx) => {
    if (data.healthConcerns === "yes" && !data.healthConcernsDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please describe health concerns",
        path: ["healthConcernsDetails"],
      });
    }
  });

export const perpetratorReportSchema = z.object({
  nameOrAlias: requiredText("Name or alias"),
  role: z.enum(["shooter", "commander", "interrogator", "informant", "enabler"]),
  organizationUnit: optionalText,
  rankOrPosition: optionalText,
  locationTimeframe: optionalText,
  actionsAllegedlyCommitted: requiredText("Actions allegedly committed"),
  knowledgeSource: z.enum(["witness", "document", "media"]),
  evidence: z.array(evidenceItemSchema).max(50).optional(),
});

export const witnessTestimonySchema = z.object({
  isEyewitness: z.enum(["yes", "no"]),
  eventType: z.enum([
    "shooting",
    "arrest",
    "torture",
    "execution",
    "protest_violence",
  ]),
  eventDate: requiredText("Event date"),
  eventLocation: requiredText("Event location"),
  narrative: requiredText("What happened"),
  victimsObserved: optionalText,
  identifiableUnits: optionalText,
  weaponsUsed: z.enum(["yes", "no", "unknown"]),
  evidence: z.array(evidenceItemSchema).max(50).optional(),
});

