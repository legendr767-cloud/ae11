import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
await db.platformSettings.upsert({ where:{id:1}, update:{}, create:{id:1} });
await db.seller.upsert({ where:{slug:"ae11"}, update:{}, create:{slug:"ae11",name:"AE11",isHouse:true,approved:true,status:"APPROVED"} });
for (const [slug,name,description] of [
 ["informatics","Laptops & Informatics","Laptops, desktops and accessories"],
 ["audio-visual","Audio-Visual Equipment","Projectors, displays and sound"],
 ["print-scan","Printers & Scanners","Print and document capture"],
 ["network-security","Networking & Security","Routers, switches and surveillance"],
 ["office","Office Furniture & Accessories","Desks, chairs and supplies"]])
  await db.category.upsert({ where:{slug}, update:{}, create:{slug,name,description} });
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
if (email && pw) {
  if (pw.length < 12) throw new Error("ADMIN_PASSWORD needs 12+ characters");
  await db.user.upsert({ where:{email:email.toLowerCase()}, update:{}, create:{email:email.toLowerCase(), passwordHash:await bcrypt.hash(pw,12), isAdmin:true} });
}
await db.$disconnect();
