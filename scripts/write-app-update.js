const fs = require('fs');
const path = require('path');

const environmentPath = path.join(__dirname, '..', 'src', 'environments', 'environment.production.ts');
const manifestPath = path.join(__dirname, '..', 'public', 'app-update.json');

const source = fs.readFileSync(environmentPath, 'utf8');
const match = /appVersion:\s*'([^']+)'/.exec(source);
if (!match) throw new Error('appVersion was not found in environment.production.ts');

const manifest = {
  version: match[1],
  apkUrl: '/downloads/inventra-erp-android.apk',
};
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
