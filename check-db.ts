import { db } from "./src/db";
import { suratMasuk } from "./src/db/schema";
import { suratKeluar } from "./src/db/schema";

async function main() {
  const letters = await db.select().from(suratMasuk);
  console.log("SM:", JSON.stringify(letters.map(l => l.lampiranUrl), null, 2));
  
  const lettersOut = await db.select().from(suratKeluar);
  console.log("SK:", JSON.stringify(lettersOut.map(l => l.lampiranUrl), null, 2));
}

main();
