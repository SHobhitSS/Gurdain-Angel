#!/usr/bin/env node

/**
 * Setup script for Child Safety Platform
 * This script helps set up the project with necessary configurations
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🛡️  Child Safety Platform - Setup Script\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✓ Created .env.local from .env.example');
  } else {
    // Create basic .env.local
    const envContent = `# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/childsafety

# JWT Secret (change in production)
JWT_SECRET=your-secret-key-change-in-production-${Date.now()}

# VAPID Keys for Push Notifications
# Generate with: npx web-push generate-vapid-keys
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_EMAIL=mailto:your-email@example.com

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# VAPID Public Key (for client-side)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-vapid-public-key
`;
    fs.writeFileSync(envPath, envContent);
    console.log('✓ Created .env.local file');
  }
  console.log('⚠️  Please update .env.local with your configuration values\n');
} else {
  console.log('✓ .env.local already exists\n');
}

// Create uploads directory
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  console.log('📁 Creating uploads directory...');
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✓ Created public/uploads directory\n');
} else {
  console.log('✓ uploads directory already exists\n');
}

// Generate VAPID keys if not set
try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('your-vapid-public-key')) {
    console.log('🔑 Generating VAPID keys for push notifications...');
    console.log('   Run: npx web-push generate-vapid-keys');
    console.log('   Then update VAPID keys in .env.local\n');
  }
} catch (error) {
  console.log('⚠️  Could not check VAPID keys\n');
}

// Check MongoDB connection
console.log('📊 MongoDB Setup:');
console.log('   1. Install MongoDB locally, OR');
console.log('   2. Create a free account at https://www.mongodb.com/cloud/atlas');
console.log('   3. Update MONGODB_URI in .env.local\n');

console.log('✅ Setup complete!');
console.log('\n📋 Next steps:');
console.log('   1. Update .env.local with your MongoDB URI and VAPID keys');
console.log('   2. Run: npm install');
console.log('   3. Run: npm run dev');
console.log('   4. Open http://localhost:3000\n');

