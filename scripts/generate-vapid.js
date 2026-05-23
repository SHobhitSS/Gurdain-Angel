#!/usr/bin/env node

/**
 * Generate VAPID keys and update .env.local
 */

const webpush = require('web-push');
const fs = require('fs');
const path = require('path');

console.log('🔑 Generating VAPID keys...\n');

const vapidKeys = webpush.generateVAPIDKeys();

console.log('Public Key:');
console.log(vapidKeys.publicKey);
console.log('\nPrivate Key:');
console.log(vapidKeys.privateKey);
console.log('\n');

// Update .env.local
const envPath = path.join(process.cwd(), '.env.local');

if (fs.existsSync(envPath)) {
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  envContent = envContent.replace(
    /VAPID_PUBLIC_KEY=.*/g,
    `VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`
  );
  envContent = envContent.replace(
    /VAPID_PRIVATE_KEY=.*/g,
    `VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`
  );
  envContent = envContent.replace(
    /NEXT_PUBLIC_VAPID_PUBLIC_KEY=.*/g,
    `NEXT_PUBLIC_VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`
  );
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Updated .env.local with VAPID keys\n');
} else {
  console.log('⚠️  .env.local not found. Please create it first.\n');
  console.log('Add these to your .env.local:');
  console.log(`VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`);
  console.log(`VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`);
  console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${vapidKeys.publicKey}\n`);
}

