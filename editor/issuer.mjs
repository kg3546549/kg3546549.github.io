import { generateKeyPairSync, createPublicKey } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const privateRoot = join(process.env.LOCALAPPDATA || homedir(), 'GeonPortfolio');
export const issuerFile = join(privateRoot, 'issuer.pem');

// Run once on the editor owner's computer. The repository receives only a verification key.
if (import.meta.main) {
  const target = new URL('../site/issuer.json', import.meta.url);
  mkdirSync(privateRoot, { recursive: true, mode: 0o700 });
  if (!existsSync(issuerFile)) {
    if (existsSync(target)) throw Error('Restore the issuer key from your private backup.');
    const { privateKey } = generateKeyPairSync('ed25519');
    writeFileSync(issuerFile, privateKey.export({ type:'pkcs8', format:'pem' }), { mode:0o600, flag:'wx' });
  }
  const pem = createPublicKey(readFileSync(issuerFile)).export({ type:'spki', format:'pem' });
  if (!existsSync(target)) writeFileSync(target, JSON.stringify({pem},null,2) + '\n', {flag:'wx'});
  if (JSON.parse(readFileSync(target,'utf8')).pem !== pem) throw Error('Verification key mismatch');
  console.log('Issuer verified. Only public key exported.');
}
