import fs from 'fs';
import path from 'path';

// Parse .env or .env.local
function loadEnv() {
  const envVars = {};
  const envFiles = ['.env.local', '.env'];

  for (const file of envFiles) {
    const filePath = path.resolve(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx !== -1) {
            const key = trimmed.substring(0, eqIdx).trim();
            const val = trimmed.substring(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
            if (!envVars[key]) envVars[key] = val;
          }
        }
      });
    }
  }
  return envVars;
}

async function testConnection() {
  console.log('\n--- VitalConnect Supabase Connection Diagnostic ---\n');
  const env = loadEnv();

  const url = process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL;
  const key = 
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 
    env.VITE_SUPABASE_PUBLISHABLE_KEY || 
    process.env.VITE_SUPABASE_ANON_KEY || 
    env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error('❌ Configuration Missing:');
    if (!url) console.error('   - Missing VITE_SUPABASE_URL');
    if (!key) console.error('   - Missing VITE_SUPABASE_PUBLISHABLE_KEY');
    console.log('\nPlease add these variables to your .env.local file in the project root:\n');
    console.log('VITE_SUPABASE_URL=https://<your-project-id>.supabase.co');
    console.log('VITE_SUPABASE_PUBLISHABLE_KEY=<your-anon-publishable-key>\n');
    process.exit(1);
  }

  console.log(`Connecting to URL: ${url}`);
  console.log(`Key detected: ${key.substring(0, 12)}... (Publishable Anon Key)`);

  try {
    // 1. Check Auth health endpoint
    const authHealthUrl = `${url.replace(/\/$/, '')}/auth/v1/health`;
    const authRes = await fetch(authHealthUrl, {
      headers: {
        'apikey': key,
      }
    });

    if (!authRes.ok) {
      console.warn(`⚠️ Auth health endpoint returned status: ${authRes.status} ${authRes.statusText}`);
    } else {
      console.log('✅ Supabase Auth service reachable & operational.');
    }

    // 2. Check REST API endpoint (head request to donors table or root)
    const restUrl = `${url.replace(/\/$/, '')}/rest/v1/donors?select=id&limit=1`;
    const restRes = await fetch(restUrl, {
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      }
    });

    if (restRes.ok) {
      console.log('✅ Supabase REST API & PostgREST gateway accessible.');
      console.log('\n🎉 Connection verified successfully! No tables were modified or reset.\n');
    } else if (restRes.status === 404 || restRes.status === 401 || restRes.status === 403) {
      console.log(`ℹ️ REST Gateway responded with status ${restRes.status} (${restRes.statusText}).`);
      console.log('✅ Network connectivity to Supabase project confirmed.');
    } else {
      console.log(`ℹ️ Response received from project gateway: ${restRes.status} ${restRes.statusText}`);
    }

  } catch (err) {
    console.error('❌ Connection error:', err.message);
    process.exit(1);
  }
}

testConnection();
