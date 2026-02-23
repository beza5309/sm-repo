require('dotenv').config();
const https = require('https');

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("Error: GEMINI_API_KEY not found in .env");
    process.exit(1);
}

const options = {
    hostname: 'generativelanguage.googleapis.com',
    path: `/v1/models?key=${apiKey}`,
    method: 'GET'
};

console.log("--- Fetching available models directly from API ---");

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        if (res.statusCode === 200) {
            const response = JSON.parse(data);
            console.log("✅ Models found:");
            if (response.models) {
                response.models.forEach(m => {
                    console.log(` - ${m.name.replace('models/', '')} (Supported: ${m.supportedGenerationMethods.join(', ')})`);
                });
            } else {
                console.log("No models returned in the list.");
            }
        } else {
            console.error(`❌ API Error (Status: ${res.statusCode}):`);
            console.error(data);
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.end();
