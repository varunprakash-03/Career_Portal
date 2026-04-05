import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcryptjs";

const { PrismaPg } = require("@prisma/adapter-pg");
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const username = process.env.ADMIN_USERNAME ?? "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("ADMIN_PASSWORD environment variable must be set. Refusing to seed with a default.");
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await prisma.adminUser.findUnique({ where: { username } });

  if (existing) {
    await prisma.adminUser.update({
      where: { username },
      data: { passwordHash },
    });
    console.log(`Admin user "${username}" updated.`);
  } else {
    await prisma.adminUser.create({
      data: { username, passwordHash, role: "admin" },
    });
    console.log(`Admin user "${username}" created.`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
