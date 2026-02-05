import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// Note: store evidence as JSON text containing R2 object keys + metadata.

export const victimReports = sqliteTable("victim_reports", {
  id: text("id").primaryKey().notNull(),
  fullName: text("full_name").notNull(),
  age: text("age"),
  gender: text("gender"),
  dateOfDeath: text("date_of_death").notNull(),
  locationCity: text("location_city"),
  locationArea: text("location_area"),
  locationCoordinates: text("location_coordinates"),
  circumstances: text("circumstances").notNull(),
  allegedResponsibleForce: text("alleged_responsible_force"),
  sourceOfInfo: text("source_of_info").notNull(),
  sourceDetails: text("source_details"),
  relationshipToVictim: text("relationship_to_victim"),
  evidenceJson: text("evidence_json").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const detentionReports = sqliteTable("detention_reports", {
  id: text("id").primaryKey().notNull(),
  fullName: text("full_name").notNull(),
  dateLastSeen: text("date_last_seen").notNull(),
  placeLastSeen: text("place_last_seen").notNull(),
  arrestingAuthority: text("arresting_authority"),
  status: text("status").notNull(),
  detentionFacility: text("detention_facility"),
  charges: text("charges"),
  lastContactDate: text("last_contact_date"),
  healthConcerns: integer("health_concerns").notNull(),
  healthConcernsDetails: text("health_concerns_details"),
  evidenceJson: text("evidence_json").notNull(),
  familyContactEncrypted: text("family_contact_encrypted"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const perpetratorReports = sqliteTable("perpetrator_reports", {
  id: text("id").primaryKey().notNull(),
  nameOrAlias: text("name_or_alias").notNull(),
  role: text("role").notNull(),
  organizationUnit: text("organization_unit"),
  rankOrPosition: text("rank_or_position"),
  locationTimeframe: text("location_timeframe"),
  actionsAllegedlyCommitted: text("actions_allegedly_committed").notNull(),
  knowledgeSource: text("knowledge_source").notNull(),
  evidenceJson: text("evidence_json").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const witnessTestimonies = sqliteTable("witness_testimonies", {
  id: text("id").primaryKey().notNull(),
  isEyewitness: integer("is_eyewitness").notNull(),
  eventType: text("event_type").notNull(),
  eventDate: text("event_date").notNull(),
  eventLocation: text("event_location").notNull(),
  narrative: text("narrative").notNull(),
  victimsObserved: text("victims_observed"),
  identifiableUnits: text("identifiable_units"),
  weaponsUsed: text("weapons_used").notNull(),
  evidenceJson: text("evidence_json").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

