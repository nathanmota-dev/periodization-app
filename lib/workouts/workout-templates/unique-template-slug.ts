import { and, eq, ne } from "drizzle-orm";

import { db } from "@/lib/db";
import { workoutTemplates } from "@/lib/db/schema";

function slugify(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "workout";
}

async function templateSlugExists(
  userId: string,
  slug: string,
  excludeTemplateId?: string,
) {
  const filters = [
    eq(workoutTemplates.userId, userId),
    eq(workoutTemplates.slug, slug),
  ];

  if (excludeTemplateId) {
    filters.push(ne(workoutTemplates.id, excludeTemplateId));
  }

  const rows = await db
    .select({ id: workoutTemplates.id })
    .from(workoutTemplates)
    .where(and(...filters))
    .limit(1);

  return rows.length > 0;
}

export async function uniqueTemplateSlug(
  userId: string,
  name: string,
  excludeTemplateId?: string,
) {
  const baseSlug = slugify(name);
  let slug = baseSlug;
  let suffix = 2;

  while (await templateSlugExists(userId, slug, excludeTemplateId)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}
