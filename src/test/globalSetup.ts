import { execSync } from 'node:child_process';

export async function setup() {
  execSync('npx node-pg-migrate up', { stdio: 'inherit' });
}
