// netlify-deploy.js — uploads dist-deploy.zip to Netlify via REST API
const https = require('https');
const fs = require('fs');
const path = require('path');

// ── Config ─────────────────────────────────────────────────────────────────
const SITE_ID = '051a0f58-2fd6-4cd5-9b88-52be17bdd4d0';
const ZIP_PATH = path.join(__dirname, 'dist-deploy.zip');

// Read token from Netlify CLI config
const configFile = path.join(
    process.env.APPDATA,
    'netlify', 'Config', 'config.json'
);
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
const token = Object.values(config.users)[0].auth.token;

// ── Upload ──────────────────────────────────────────────────────────────────
const zipData = fs.readFileSync(ZIP_PATH);
console.log(`Uploading ${zipData.length} bytes to Netlify...`);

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
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => {
        try {
            const json = JSON.parse(body);
            if (json.id) {
                console.log('\n✅ DEPLOYED SUCCESSFULLY!');
                console.log(`   Deploy ID : ${json.id}`);
                console.log(`   State     : ${json.state}`);
                console.log(`   URL       : https://stockflow-inventory-app.netlify.app`);
            } else {
                console.error('\n❌ Deploy failed:', json.message || body);
            }
        } catch (e) {
            console.error('\n❌ Could not parse response:', body);
        }
    });
});

req.on('error', (e) => { console.error('Request error:', e.message); });
req.write(zipData);
req.end();
