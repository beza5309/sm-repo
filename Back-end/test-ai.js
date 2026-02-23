require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const https = require('https');

async function findWorkingModel() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("Error: GEMINI_API_KEY not found in .env");
        return;
    }

    console.log("--- Gemini Quota Optimizer ---");
    console.log("1. Fetching permitted models for your key...");

    const getModels = () => new Promise((resolve, reject) => {
        https.get(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        }).on('error', reject);
    });

    try {
        const response = await getModels();
        const models = response.models || [];
        const genAI = new GoogleGenerativeAI(apiKey);

        console.log(`2. Testing ${models.length} models for active quota...`);

        for (const m of models) {
            const modelName = m.name.replace('models/', '');
            if (!m.supportedGenerationMethods.includes('generateContent')) continue;

            process.stdout.write(`   Testing ${modelName}... `);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("hi");
                console.log("✅ WORKING!");
                console.log(`\n🎉 Found it! Please use this model name in your code: "${modelName}"`);
                return;
            } catch (err) {
                if (err.message.includes("429")) {
                    console.log("❌ QUOTA EXCEEDED (Limit 0)");
                } else if (err.message.includes("404")) {
                    console.log("❌ NOT FOUND");
                } else {
                    console.log(`❌ ERROR: ${err.message.split('\n')[0]}`);
                }
            }
        }

        console.log("\n-------------------\n");
        console.log("All models in your account have 0 quota.");
        console.log("TIP: Try switching to one of the other API keys in your Google AI Studio dashboard.");
    } catch (error) {
        console.error("Diagnostic failed:", error);
    }
}

findWorkingModel();
