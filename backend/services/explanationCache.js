const crypto = require('crypto');

function generateCacheKey(questionText, correctAnswer, context) {
    const keyParts = [`${questionText.trim()}::${correctAnswer.trim()}`];
    if (context !== undefined) keyParts.push(String(context));
    return crypto
        .createHash('sha256')
        .update(keyParts.join('::'))
        .digest('hex');
}

async function getCachedExplanation(cacheKey) {
    const Explanation = require('../models/Explanation');
    const cached = await Explanation.findOne({ cacheKey });

    if (cached) {
        cached.hitCount += 1;
        cached.lastAccessedAt = new Date();
        await cached.save();
        console.log(`✅ CACHE HIT: ${cacheKey.slice(0, 12)}... (hits: ${cached.hitCount})`);
    } else {
        console.log(`❌ CACHE MISS: ${cacheKey.slice(0, 12)}...`);
    }

    return cached;
}

async function saveExplanation(cacheKey, data) {
    const Explanation = require('../models/Explanation');
    const explanation = new Explanation({
        cacheKey,
        ...data,
        generatedAt: new Date(),
        lastAccessedAt: new Date(),
    });

    await explanation.save();
    console.log(`💾 CACHED: ${cacheKey.slice(0, 12)}...`);
    return explanation;
}

module.exports = { generateCacheKey, getCachedExplanation, saveExplanation };
