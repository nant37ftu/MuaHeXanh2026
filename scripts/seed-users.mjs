// =============================================================
// Seed 3 leader accounts with bcrypt-hashed passcodes.
// Run with: npm run seed
// Requires .env.local to have NEXT_PUBLIC_SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY set.
// =============================================================
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Load .env.local manually (no dotenv dep)
try {
  const envPath = resolve(process.cwd(), '.env.local');
  const content = readFileSync(envPath, 'utf-8');
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY || SERVICE_KEY.startsWith('PASTE_')) {
  console.error('\n❌ Missing env vars. Please set in .env.local:');
  console.error('   - NEXT_PUBLIC_SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY (from Supabase → Settings → API → service_role)\n');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ▼▼▼ EDIT PASSCODES BELOW IF YOU WANT TO CHANGE ▼▼▼
const USERS = [
  { name: 'Quang Chính',  username: 'chinh',  passcode: 'chinh2026',  emoji: '🌿', avatar_color: '#16a34a' },
  { name: 'Nguyễn Sáng',  username: 'sang',   passcode: 'sang2026',   emoji: '🌱', avatar_color: '#22c55e' },
  { name: 'Quỳnh Anh',    username: 'quynh',  passcode: 'quynh2026',  emoji: '🍀', avatar_color: '#15803d' },
];

console.log('🌱 Seeding 3 leader accounts...\n');

for (const u of USERS) {
  const passcode_hash = await bcrypt.hash(u.passcode, 10);

  // Upsert by username
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('username', u.username)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('users')
      .update({
        name: u.name,
        passcode_hash,
        emoji: u.emoji,
        avatar_color: u.avatar_color,
      })
      .eq('id', existing.id);
    if (error) {
      console.error(`  ❌ ${u.username}:`, error.message);
      continue;
    }
    console.log(`  ✓ Updated: ${u.emoji} ${u.name.padEnd(15)} username=${u.username}  passcode=${u.passcode}`);
  } else {
    const { error } = await supabase.from('users').insert({
      name: u.name,
      username: u.username,
      passcode_hash,
      emoji: u.emoji,
      avatar_color: u.avatar_color,
    });
    if (error) {
      console.error(`  ❌ ${u.username}:`, error.message);
      continue;
    }
    console.log(`  ✓ Created: ${u.emoji} ${u.name.padEnd(15)} username=${u.username}  passcode=${u.passcode}`);
  }
}

console.log('\n✅ Done. You can now log in at /login\n');
console.log('   To change passcodes, edit scripts/seed-users.mjs and re-run `npm run seed`.\n');
