/**
 * Seeds the 12 default ColColumn rows that mirror the old College schema.
 * Run after migration: npx tsx --env-file=.env prisma/seed-columns.ts
 * Idempotent — skips columns that already exist by name.
 */

import { PrismaClient } from "../app/generated/prisma/client";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

const DEFAULT_COLUMNS = [
  {
    name: "Name",
    type: "text",
    order: 0,
    width: 240,
    options: undefined,
  },
  {
    name: "Status",
    type: "status",
    order: 1,
    width: 140,
    options: {
      choices: [
        { id: "draft",     label: "Draft",     color: "#a1a1aa" },
        { id: "published", label: "Published", color: "#16a34a" },
      ],
    },
  },
  {
    name: "Featured",
    type: "boolean",
    order: 2,
    width: 100,
    options: undefined,
  },
  {
    name: "Location",
    type: "text",
    order: 3,
    width: 180,
    options: undefined,
  },
  {
    name: "State",
    type: "select",
    order: 4,
    width: 160,
    options: {
      choices: [
        { id: "Tamil Nadu",     label: "Tamil Nadu",     color: "#e0f2fe" },
        { id: "Karnataka",      label: "Karnataka",      color: "#fce7f3" },
        { id: "Kerala",         label: "Kerala",         color: "#dcfce7" },
        { id: "Maharashtra",    label: "Maharashtra",    color: "#fef9c3" },
        { id: "Delhi",          label: "Delhi",          color: "#f3e8ff" },
        { id: "Uttar Pradesh",  label: "Uttar Pradesh",  color: "#ffedd5" },
        { id: "Gujarat",        label: "Gujarat",        color: "#cffafe" },
        { id: "Rajasthan",      label: "Rajasthan",      color: "#fee2e2" },
        { id: "West Bengal",    label: "West Bengal",    color: "#ecfdf5" },
        { id: "Telangana",      label: "Telangana",      color: "#ede9fe" },
        { id: "Andhra Pradesh", label: "Andhra Pradesh", color: "#fef3c7" },
        { id: "Punjab",         label: "Punjab",         color: "#dbeafe" },
        { id: "Haryana",        label: "Haryana",        color: "#fce7f3" },
        { id: "Bihar",          label: "Bihar",          color: "#f0fdf4" },
        { id: "Madhya Pradesh", label: "Madhya Pradesh", color: "#fdf4ff" },
        { id: "Odisha",         label: "Odisha",         color: "#fff7ed" },
        { id: "Assam",          label: "Assam",          color: "#f0fdfa" },
        { id: "Goa",            label: "Goa",            color: "#fdf2f8" },
      ],
    },
  },
  {
    name: "Types",
    type: "multi_select",
    order: 5,
    width: 220,
    options: {
      choices: [
        { id: "Engineering",       label: "Engineering",       color: "#dbeafe" },
        { id: "Arts & Science",    label: "Arts & Science",    color: "#fce7f3" },
        { id: "Medical",           label: "Medical",           color: "#fee2e2" },
        { id: "Law",               label: "Law",               color: "#fef3c7" },
        { id: "Management",        label: "Management",        color: "#f3e8ff" },
        { id: "Polytechnic",       label: "Polytechnic",       color: "#dcfce7" },
        { id: "University",        label: "University",        color: "#e0f2fe" },
        { id: "Deemed University", label: "Deemed University", color: "#cffafe" },
        { id: "Autonomous",        label: "Autonomous",        color: "#ffedd5" },
      ],
    },
  },
  {
    name: "Cover Image",
    type: "image",
    order: 6,
    width: 160,
    options: undefined,
  },
  {
    name: "Description",
    type: "text",
    order: 7,
    width: 300,
    options: undefined,
  },
  {
    name: "Established",
    type: "number",
    order: 8,
    width: 120,
    options: undefined,
  },
  {
    name: "Contact Phone",
    type: "text",
    order: 9,
    width: 150,
    options: undefined,
  },
  {
    name: "Contact Email",
    type: "text",
    order: 10,
    width: 200,
    options: undefined,
  },
  {
    name: "Website",
    type: "url",
    order: 11,
    width: 200,
    options: undefined,
  },
];

async function main() {
  const existing = await prisma.colColumn.findMany({ select: { name: true } });
  const existingNames = new Set(existing.map((c) => c.name));

  for (const col of DEFAULT_COLUMNS) {
    if (!existingNames.has(col.name)) {
      await prisma.colColumn.create({ data: col });
      console.log(`✓ Created column: ${col.name}`);
    } else {
      console.log(`  Skipped (exists): ${col.name}`);
    }
  }

  console.log("\nDone.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
