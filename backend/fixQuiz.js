const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const Quiz = require('./models/Quiz');

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        
        // Read the seed file
        const filePath = path.join(__dirname, 'data', 'quizSeed.json');
        const rawData = fs.readFileSync(filePath, 'utf8');
        const quizData = JSON.parse(rawData);
        
        // For each question, randomize the position of correct answer
        quizData.questions = quizData.questions.map(q => {
            const correctAnswer = q.correctAnswer;
            const options = [...q.options];
            
            // Shuffle options
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }
            
            return {
                ...q,
                options: options,
                correctAnswer: correctAnswer // Keep same correct answer
            };
        });
        
        // Save updated seed file
        fs.writeFileSync(filePath, JSON.stringify(quizData, null, 2));
        console.log('Updated quizSeed.json with shuffled options');
        
        // Delete old quiz and re-import
        await Quiz.deleteMany({});
        console.log('Deleted old quizzes');
        
        const quiz = new Quiz({
            topic: quizData.topic,
            description: quizData.description,
            questions: quizData.questions,
            totalQuestions: quizData.questions.length
        });
        
        await quiz.save();
        console.log('New quiz saved with randomized options!');
        console.log('Total questions:', quiz.totalQuestions);
        
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });