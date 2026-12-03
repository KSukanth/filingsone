#!/usr/bin/env node
/** Prints a bcrypt hash for ADMIN_PASSWORD_HASH. Usage: npm run admin:hash -- "your-strong-password" */
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Usage: npm run admin:hash -- "<password of at least 12 characters>"');
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH=${await bcrypt.hash(password, 12)}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString('base64url')}`);
console.log('\nNote: when pasting the hash into a .env file, escape each $ as \$ (Next.js expands $VAR).');
