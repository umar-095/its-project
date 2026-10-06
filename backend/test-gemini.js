require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function test() {
    try {
        console.log('🔑 API Key:', process.env.GEMINI_API_KEY ? 'Loaded ✅' : 'Missing ❌');
        console.log('🔑 Key prefix:', process.env.GEMINI_API_KEY?.slice(0, 12) + '...');
        console.log('📦 Model:', process.env.GEMINI_MODEL || 'gemini-3.5-flash');
        console.log('');

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        console.log('📤 Sending test message to Gemini...');
        console.log('');

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
            contents: 'Say "Hello from Gemini!" in exactly 5 words.',
        });

        console.log('✅ Success!');
        console.log('📥 Gemini Response:', response.text);
        console.log('');
        console.log('🎉 Your Gemini API is working perfectly!');

    } catch (error) {
        console.error('');
        console.error('❌ Error occurred:');
        console.error('   Message:', error.message);
        console.error('');
        console.error('   Full error details:');
        console.error(error);
        console.error('');
        console.error('💡 Possible causes:');
        console.error('   - Invalid API key');
        console.error('   - Model name wrong (try: gemini-2.0-flash or gemini-1.5-flash)');
        console.error('   - API not enabled in Google AI Studio');
        console.error('   - Region restriction');
    }
}

test();