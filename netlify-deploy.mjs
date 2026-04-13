// netlify-deploy.mjs — debug version
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_ID = '051a0f58-2fd6-4cd5-9b88-52be17bdd4d0';
const ZIP_PATH = path.join(__dirname, 'dist-deploy.zip');

const configFile = path.join(process.env.APPDATA, 'netlify', 'Config', 'config.json');
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
const token = Object.values(config.users)[0].auth.token;

const zipData = fs.readFileSync(ZIP_PATH);
console.log(`Uploading ${zipData.length} bytes...`);

const options = {
    hostname: 'api.netlify.com',
    path: `/api/v1/sites/${SITE_ID}/deploys`,
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/zip',
        'Content-Length': zipData.length,
    },
};

const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (c) => { body += c; });
    res.on('end', () => {
        fs.writeFileSync('last-deploy-response.json', body);
        console.log('Response saved to last-deploy-response.json');
        try {
            const json = JSON.parse(body);
            console.log(`Deploy ID: ${json.id}`);
            console.log(`State    : ${json.state}`);
            console.log(`Context  : ${json.context}`);
        } catch {
            console.log('Response body:', body);
        }
    });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(zipData);
req.end();
