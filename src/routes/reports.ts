import { Hono } from "hono";
import { cors } from "hono/cors";
import type { z } from "zod";

import { getReportsDb } from "../db/d1/client";
import {
  detentionReports,
  perpetratorReports,
  victimReports,
  witnessTestimonies,
} from "../db/d1/schema";
import {
  detentionReportSchema,
  evidenceItemSchema,
  perpetratorReportSchema,
  victimReportSchema,
  witnessTestimonySchema,
} from "../db/d1/zod";
import { encryptString } from "../lib/crypto";
import { consumeToken, extractClientIp } from "../lib/rateLimit";
import type { Bindings } from "../types/env";

type EvidenceItem = z.infer<typeof evidenceItemSchema>;

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 20;
const RATE_LIMIT = {
  capacity: 8,
  refillPerMs: 8 / (60 * 1000), // 8 requests per minute
};

const trimOptional = (value: string | null) => {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : undefined;
};

const sanitizeFilename = (name: string) =>
  name
    .replaceAll("\\", "_")
    .replaceAll("/", "_")
    .replaceAll("\u0000", "_")
    .slice(0, 160);

async function uploadEvidenceFromForm(
  c: { env: Bindings },
  form: FormData,
  reportType: string,
  reportId: string,
  mapping: Record<string, string>,
) {
  const evidence: EvidenceItem[] = [];
  let fileCount = 0;

  for (const [field, category] of Object.entries(mapping)) {
    const items = form.getAll(field);
    for (const item of items) {
      if (!(item instanceof File)) continue;
      if (!item.name) continue;

      fileCount += 1;
      if (fileCount > MAX_FILES) {
        throw new Error(`Too many files (max ${MAX_FILES}).`);
      }
      if (item.size > MAX_FILE_BYTES) {
        throw new Error(
          `File too large: ${item.name} (max ${MAX_FILE_BYTES} bytes).`,
        );
      }

      const safeName = sanitizeFilename(item.name);
      const key = `reports/${reportType}/${reportId}/${crypto.randomUUID()}-${safeName}`;

      await c.env.REPORTS_BUCKET.put(key, item.stream(), {
        httpMetadata: {
          contentType: item.type || "application/octet-stream",
        },
        customMetadata: {
          originalName: safeName,
          category,
        },
      });

      evidence.push({
        category,
        key,
        name: safeName,
        type: item.type || undefined,
        size: item.size || undefined,
      });
    }
  }

  return evidence.length > 0 ? evidence : undefined;
}

export const reportsApi = new Hono<{ Bindings: Bindings }>()
  .use(
    "/*",
    cors({
      origin: "*",
      allowHeaders: ["Content-Type", "Accept"],
      allowMethods: ["POST", "OPTIONS"],
      maxAge: 86400,
    }),
  )
  .use("/*", async (c, next) => {
    if (c.req.method === "OPTIONS") {
      await next();
      return;
    }

    const ip = extractClientIp(c.req.raw.headers);
    const { ok, retryAfterMs } = consumeToken(ip, RATE_LIMIT);
    if (!ok) {
      const retryAfterSec = Math.ceil(retryAfterMs / 1000);
      c.header("Retry-After", retryAfterSec.toString());
      return c.json(
        {
          error: "Too many requests. Please wait and try again.",
          retryAfterSeconds: retryAfterSec,
        },
        429,
      );
    }

    await next();
  })
  .post("/victims", async (c) => {
    let form: FormData;
    try {
      form = await c.req.raw.formData();
    } catch {
      return c.json({ error: "Expected multipart/form-data" }, 400);
    }

    const id = crypto.randomUUID();
    const payload = {
      fullName: trimOptional(form.get("fullName")?.toString() ?? null),
      age: trimOptional(form.get("age")?.toString() ?? null),
      gender: trimOptional(form.get("gender")?.toString() ?? null),
      dateOfDeath: trimOptional(form.get("dateOfDeath")?.toString() ?? null),
      locationCity: trimOptional(form.get("locationCity")?.toString() ?? null),
      locationArea: trimOptional(form.get("locationArea")?.toString() ?? null),
      locationCoordinates: trimOptional(
        form.get("locationCoordinates")?.toString() ?? null,
      ),
      circumstances: trimOptional(form.get("circumstances")?.toString() ?? null),
      allegedResponsibleForce: trimOptional(
        form.get("allegedResponsibleForce")?.toString() ?? null,
      ),
      sourceOfInfo: trimOptional(form.get("sourceOfInfo")?.toString() ?? null),
      sourceDetails: trimOptional(form.get("sourceDetails")?.toString() ?? null),
      relationshipToVictim: trimOptional(
        form.get("relationshipToVictim")?.toString() ?? null,
      ),
    } as const;

    const parsed = victimReportSchema.safeParse(payload);
    if (!parsed.success) {
      return c.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        400,
      );
    }

    let evidence: EvidenceItem[] | undefined;
    try {
      evidence = await uploadEvidenceFromForm(c, form, "victims", id, {
        photo: "photo",
        video: "video",
        deathCertificate: "death_certificate",
        burialRecord: "burial_record",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      return c.json({ error: message }, 400);
    }

    const now = new Date().toISOString();
    const db = getReportsDb(c.env.REPORTS_DB);
    await db.insert(victimReports).values({
      id,
      fullName: parsed.data.fullName,
      age: parsed.data.age ?? null,
      gender: parsed.data.gender ?? null,
      dateOfDeath: parsed.data.dateOfDeath,
      locationCity: parsed.data.locationCity ?? null,
      locationArea: parsed.data.locationArea ?? null,
      locationCoordinates: parsed.data.locationCoordinates ?? null,
      circumstances: parsed.data.circumstances,
      allegedResponsibleForce: parsed.data.allegedResponsibleForce ?? null,
      sourceOfInfo: parsed.data.sourceOfInfo,
      sourceDetails: parsed.data.sourceDetails ?? null,
      relationshipToVictim: parsed.data.relationshipToVictim ?? null,
      evidenceJson: JSON.stringify(evidence ?? []),
      createdAt: now,
      updatedAt: now,
    });

    return c.json({ id });
  })
  .post("/detentions", async (c) => {
    let form: FormData;
    try {
      form = await c.req.raw.formData();
    } catch {
      return c.json({ error: "Expected multipart/form-data" }, 400);
    }

    const id = crypto.randomUUID();
    const payload = {
      fullName: trimOptional(form.get("fullName")?.toString() ?? null),
      dateLastSeen: trimOptional(form.get("dateLastSeen")?.toString() ?? null),
      placeLastSeen: trimOptional(form.get("placeLastSeen")?.toString() ?? null),
      arrestingAuthority: trimOptional(
        form.get("arrestingAuthority")?.toString() ?? null,
      ),
      status: trimOptional(form.get("status")?.toString() ?? null),
      detentionFacility: trimOptional(
        form.get("detentionFacility")?.toString() ?? null,
      ),
      charges: trimOptional(form.get("charges")?.toString() ?? null),
      lastContactDate: trimOptional(
        form.get("lastContactDate")?.toString() ?? null,
      ),
      healthConcerns: trimOptional(
        form.get("healthConcerns")?.toString() ?? null,
      ),
      healthConcernsDetails: trimOptional(
        form.get("healthConcernsDetails")?.toString() ?? null,
      ),
      familyContact: trimOptional(form.get("familyContact")?.toString() ?? null),
    } as const;

    const parsed = detentionReportSchema.safeParse(payload);
    if (!parsed.success) {
      return c.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        400,
      );
    }

    let familyContactEncrypted: string | null = null;
    if (parsed.data.familyContact) {
      if (!c.env.REPORTS_ENCRYPTION_KEY) {
        return c.json({ error: "REPORTS_ENCRYPTION_KEY not configured" }, 500);
      }
      familyContactEncrypted = await encryptString(
        parsed.data.familyContact,
        c.env.REPORTS_ENCRYPTION_KEY,
      );
    }

    let evidence: EvidenceItem[] | undefined;
    try {
      evidence = await uploadEvidenceFromForm(c, form, "detentions", id, {
        arrestNotice: "arrest_notice",
        courtDocuments: "court_documents",
        messages: "messages",
        media: "photos_videos",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      return c.json({ error: message }, 400);
    }

    const now = new Date().toISOString();
    const db = getReportsDb(c.env.REPORTS_DB);
    await db.insert(detentionReports).values({
      id,
      fullName: parsed.data.fullName,
      dateLastSeen: parsed.data.dateLastSeen,
      placeLastSeen: parsed.data.placeLastSeen,
      arrestingAuthority: parsed.data.arrestingAuthority ?? null,
      status: parsed.data.status,
      detentionFacility: parsed.data.detentionFacility ?? null,
      charges: parsed.data.charges ?? null,
      lastContactDate: parsed.data.lastContactDate ?? null,
      healthConcerns: parsed.data.healthConcerns === "yes" ? 1 : 0,
      healthConcernsDetails: parsed.data.healthConcernsDetails ?? null,
      evidenceJson: JSON.stringify(evidence ?? []),
      familyContactEncrypted,
      createdAt: now,
      updatedAt: now,
    });

    return c.json({ id });
  })
  .post("/perpetrators", async (c) => {
    let form: FormData;
    try {
      form = await c.req.raw.formData();
    } catch {
      return c.json({ error: "Expected multipart/form-data" }, 400);
    }

    const id = crypto.randomUUID();
    const payload = {
      nameOrAlias: trimOptional(form.get("nameOrAlias")?.toString() ?? null),
      role: trimOptional(form.get("role")?.toString() ?? null),
      organizationUnit: trimOptional(
        form.get("organizationUnit")?.toString() ?? null,
      ),
      rankOrPosition: trimOptional(
        form.get("rankOrPosition")?.toString() ?? null,
      ),
      locationTimeframe: trimOptional(
        form.get("locationTimeframe")?.toString() ?? null,
      ),
      actionsAllegedlyCommitted: trimOptional(
        form.get("actionsAllegedlyCommitted")?.toString() ?? null,
      ),
      knowledgeSource: trimOptional(
        form.get("knowledgeSource")?.toString() ?? null,
      ),
    } as const;

    const parsed = perpetratorReportSchema.safeParse(payload);
    if (!parsed.success) {
      return c.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        400,
      );
    }

    let evidence: EvidenceItem[] | undefined;
    try {
      evidence = await uploadEvidenceFromForm(c, form, "perpetrators", id, {
        photos: "photos",
        videos: "videos",
        orders: "orders",
        publicStatements: "public_statements",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      return c.json({ error: message }, 400);
    }

    const now = new Date().toISOString();
    const db = getReportsDb(c.env.REPORTS_DB);
    await db.insert(perpetratorReports).values({
      id,
      nameOrAlias: parsed.data.nameOrAlias,
      role: parsed.data.role,
      organizationUnit: parsed.data.organizationUnit ?? null,
      rankOrPosition: parsed.data.rankOrPosition ?? null,
      locationTimeframe: parsed.data.locationTimeframe ?? null,
      actionsAllegedlyCommitted: parsed.data.actionsAllegedlyCommitted,
      knowledgeSource: parsed.data.knowledgeSource,
      evidenceJson: JSON.stringify(evidence ?? []),
      createdAt: now,
      updatedAt: now,
    });

    return c.json({ id });
  })
  .post("/witnesses", async (c) => {
    let form: FormData;
    try {
      form = await c.req.raw.formData();
    } catch {
      return c.json({ error: "Expected multipart/form-data" }, 400);
    }

    const id = crypto.randomUUID();
    const payload = {
      isEyewitness: trimOptional(form.get("isEyewitness")?.toString() ?? null),
      eventType: trimOptional(form.get("eventType")?.toString() ?? null),
      eventDate: trimOptional(form.get("eventDate")?.toString() ?? null),
      eventLocation: trimOptional(form.get("eventLocation")?.toString() ?? null),
      narrative: trimOptional(form.get("narrative")?.toString() ?? null),
      victimsObserved: trimOptional(
        form.get("victimsObserved")?.toString() ?? null,
      ),
      identifiableUnits: trimOptional(
        form.get("identifiableUnits")?.toString() ?? null,
      ),
      weaponsUsed: trimOptional(form.get("weaponsUsed")?.toString() ?? null),
    } as const;

    const parsed = witnessTestimonySchema.safeParse(payload);
    if (!parsed.success) {
      return c.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        400,
      );
    }

    let evidence: EvidenceItem[] | undefined;
    try {
      evidence = await uploadEvidenceFromForm(c, form, "witnesses", id, {
        video: "video",
        audio: "audio",
        photos: "photos",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      return c.json({ error: message }, 400);
    }

    const now = new Date().toISOString();
    const db = getReportsDb(c.env.REPORTS_DB);
    await db.insert(witnessTestimonies).values({
      id,
      isEyewitness: parsed.data.isEyewitness === "yes" ? 1 : 0,
      eventType: parsed.data.eventType,
      eventDate: parsed.data.eventDate,
      eventLocation: parsed.data.eventLocation,
      narrative: parsed.data.narrative,
      victimsObserved: parsed.data.victimsObserved ?? null,
      identifiableUnits: parsed.data.identifiableUnits ?? null,
      weaponsUsed: parsed.data.weaponsUsed,
      evidenceJson: JSON.stringify(evidence ?? []),
      createdAt: now,
      updatedAt: now,
    });

    return c.json({ id });
  });
