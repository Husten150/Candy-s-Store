import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const categories = [
    ["Electronics","electronics"],["Fashion","fashion"],["Home & Living","home"],
    ["Beauty","beauty"],["Groceries","groceries"],["Kids & Baby","kids"]
  ];
  for (const [name,slug] of categories) await prisma.category.upsert({where:{slug},update:{name},create:{name,slug}});
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    const passwordHash = await hash(password,12);
    await prisma.user.upsert({where:{email},update:{role:"ADMIN"},create:{name:"Candy Store Admin",email,passwordHash,role:"ADMIN"}});
    console.log("Seeded admin account:", email);
  } else console.log("Categories seeded. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create an admin.");
}
main().finally(()=>prisma.$disconnect());
