// Create (or update) an account. Role defaults to admin.
//   npm run create-admin -- admin@gmail.com admin1 "Admin Duality"
//   npm run create-admin -- user@gmail.com user11 "User Duality" user
import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const [email, password, name = "Admin", roleArg = "admin"] = process.argv.slice(2);
const role = roleArg.toLowerCase() === "user" ? "USER" : "ADMIN";

if (!email || !password) {
  console.error('Usage: npm run create-admin -- <email> <password> ["Name"] [admin|user]');
  process.exit(1);
}
if (password.length < 6) {
  console.error("Password must be at least 6 characters.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing in .env");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const hash = await bcrypt.hash(password, 10);
  await client.query(
    `INSERT INTO users (name, email, password, role, "updatedAt")
     VALUES ($1, $2, $3, $4::"Role", NOW())
     ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, password = EXCLUDED.password, name = EXCLUDED.name, "updatedAt" = NOW()`,
    [name, email.trim().toLowerCase(), hash, role],
  );
  console.log(`${role} ready: ${email.trim().toLowerCase()}`);
} finally {
  await client.end();
}
