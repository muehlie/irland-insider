import { scryptSync, randomBytes } from "node:crypto";
const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error('Aufruf: npm run hash-password -- "mindestens-10-zeichen"');
  process.exit(1);
}
const salt = randomBytes(16);
console.log(`ADMIN_PASSWORD_HASH='scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}'`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("hex")}`);
