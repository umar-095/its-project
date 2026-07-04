const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Quiz = require('./models/Quiz');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        importData();
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });

async function importData() {
    try {
        // Read the JSON file
        const filePath = path.join(__dirname, 'data', 'quizSeed.json');
        const rawData = fs.readFileSync(filePath, 'utf8');
        const quizData = JSON.parse(rawData);

        console.log(`📄 Read ${quizData.questions.length} questions from quizSeed.json`);

        // Delete existing quiz (if any)
        await Quiz.deleteMany({ topic: 'C++ Programming' });
        console.log('🗑️ Deleted any existing C++ quiz');

        // Create new quiz with totalQuestions set manually
        const quiz = new Quiz({
            topic: quizData.topic,
            description: quizData.description,
            questions: quizData.questions,
            totalQuestions: quizData.questions.length  // Set manually here
        });

        await quiz.save();

        console.log('✅ Quiz saved successfully!');
        console.log('📊 Quiz Details:');
        console.log('   - Topic:', quiz.topic);
        console.log('   - Total Questions:', quiz.totalQuestions);
        console.log('   - Quiz ID:', quiz._id);

        // Count by difficulty
        const beginnerCount = quiz.questions.filter(q => q.difficulty === 'Beginner').length;
        const intermediateCount = quiz.questions.filter(q => q.difficulty === 'Intermediate').length;
        const advancedCount = quiz.questions.filter(q => q.difficulty === 'Advanced').length;

        console.log('   - Beginner questions:', beginnerCount);
        console.log('   - Intermediate questions:', intermediateCount);
        console.log('   - Advanced questions:', advancedCount);

        console.log('\n🎉 Seed script completed!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error importing data:', error.message);
        process.exit(1);
    }
}