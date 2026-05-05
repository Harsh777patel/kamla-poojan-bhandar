import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadEnv(filePath) {
  const envContent = fs.readFileSync(filePath, 'utf-8');
  const env = {};
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      env[key] = valueParts.join('=');
    }
  });
  return env;
}

const apiServerEnv = loadEnv(path.join(__dirname, 'artifacts/api-server/.env'));
const frontendEnv = loadEnv(path.join(__dirname, 'artifacts/kamla-poojan/.env'));

const apiEnv = { ...process.env, ...apiServerEnv };
const frontendEnvVars = { ...process.env, ...frontendEnv };

console.log('Starting API Server...');
try {
  execSync('cd artifacts/api-server && pnpm run build && pnpm run start', { 
    stdio: 'inherit', 
    env: apiEnv 
  });
} catch (e) {
  console.error('API Server error:', e.message);
}
