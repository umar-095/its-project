const express = require('express');
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');
const Recommendation = require('../models/Recommendation');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// ============================================
// Internal Curated Resources Database
// In production, you would call Google Books API & YouTube API
// ============================================
const curatedResources = {
    'variables': [
        { title: 'C++ Variables Explained', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+variables+tutorial', description: 'Learn about C++ variable types and declarations', source: 'internal' },
        { title: 'C++ Primer - Variables Chapter', type: 'book', url: 'https://books.google.com/books?q=c%2B%2B+variables', description: 'Comprehensive guide to C++ variables', source: 'internal' }
    ],
    'loops': [
        { title: 'C++ Loops Tutorial for Beginners', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+loops+tutorial', description: 'Master for, while, and do-while loops', source: 'internal' },
        { title: 'Effective C++ Loops', type: 'article', url: 'https://www.geeksforgeeks.org/loops-in-cpp/', description: 'Best practices for loops in C++', source: 'internal' }
    ],
    'arrays': [
        { title: 'C++ Arrays Full Tutorial', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+arrays+tutorial', description: 'Complete guide to C++ arrays', source: 'internal' },
        { title: 'Arrays in C++ - GeeksForGeeks', type: 'article', url: 'https://www.geeksforgeeks.org/arrays-in-cpp/', description: 'Detailed article on C++ arrays', source: 'internal' }
    ],
    'pointers': [
        { title: 'C++ Pointers Explained Simply', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+pointers+tutorial', description: 'Understand pointers with easy examples', source: 'internal' },
        { title: 'Pointers in C++ - Complete Guide', type: 'book', url: 'https://books.google.com/books?q=c%2B%2B+pointers', description: 'Deep dive into C++ pointers', source: 'internal' }
    ],
    'functions': [
        { title: 'C++ Functions Tutorial', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+functions+tutorial', description: 'Learn function declaration and definition', source: 'internal' },
        { title: 'Functions in C++', type: 'article', url: 'https://www.geeksforgeeks.org/functions-in-cpp/', description: 'Everything about C++ functions', source: 'internal' }
    ],
    'oop': [
        { title: 'Object Oriented Programming in C++', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+oop+tutorial', description: 'Classes, objects, inheritance, polymorphism', source: 'internal' },
        { title: 'C++ OOP Complete Reference', type: 'book', url: 'https://books.google.com/books?q=c%2B%2B+oop', description: 'Master OOP concepts in C++', source: 'internal' }
    ],
    'recursion': [
        { title: 'C++ Recursion Made Easy', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+recursion+tutorial', description: 'Understand recursion step by step', source: 'internal' },
        { title: 'Recursion in C++', type: 'article', url: 'https://www.geeksforgeeks.org/recursion-in-cpp/', description: 'Detailed guide to recursion', source: 'internal' }
    ],
    'strings': [
        { title: 'C++ String Manipulation', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+strings+tutorial', description: 'Working with strings in C++', source: 'internal' },
        { title: 'Strings in C++', type: 'article', url: 'https://www.geeksforgeeks.org/strings-in-cpp/', description: 'Complete string tutorial', source: 'internal' }
    ],
    'conditions': [
        { title: 'C++ If-Else and Switch Tutorial', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+if+else+tutorial', description: 'Learn conditional statements', source: 'internal' },
        { title: 'Decision Making in C++', type: 'article', url: 'https://www.geeksforgeeks.org/decision-making-cpp/', description: 'Complete guide to conditions', source: 'internal' }
    ],
    'memory': [
        { title: 'C++ Memory Management', type: 'video', url: 'https://www.youtube.com/results?search_query=c%2B%2B+memory+management', description: 'Stack vs heap, new and delete', source: 'internal' },
        { title: 'Memory Management in C++', type: 'book', url: 'https://books.google.com/books?q=c%2B%2B+memory+management', description: 'Deep dive into C++ memory', source: 'internal' }
    ]
};

// ============================================
// Helper: Find weak concepts from attempts
// ============================================
async function findWeakConcepts(userId) {
    const result = await Attempt.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $unwind: '$responses' },
        { $group: {
            _id: '$responses.concept',
            totalQuestions: { $sum: 1 },
            correctAnswers: {
                $sum: { $cond: ['$responses.isCorrect', 1, 0] }
            }
        }},
        { $addFields: {
            accuracy: {
                $round: [
                    { $multiply: [{ $divide: ['$correctAnswers', '$totalQuestions'] }, 100] }, 1
                ]
            }
        }},
        // Only return concepts with accuracy below 60%
        { $match: { accuracy: { $lt: 60 } } },
        { $sort: { accuracy: 1 } },
        { $limit: 5 }
    ]);

    return result.map(r => r._id);
}

// ============================================
// Helper: Rank resources by relevance (FIXED)
// ============================================
function rankResources(resources) {
    return resources.map((res, index) => ({
        ...res,
        relevanceScore: Math.max(0.05, Math.round((0.9 - (index * 0.07)) * 100) / 100)
    })).sort((a, b) => b.relevanceScore - a.relevanceScore);
}

// ============================================
// POST /api/recommendations/generate
// Generate personalized recommendations
// ============================================
router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find weak concepts
        const weakConcepts = await findWeakConcepts(userId);

        if (weakConcepts.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Great job! You have no weak areas below 60%. Keep it up!',
                data: {
                    weakConcepts: [],
                    resources: []
                }
            });
        }

        // Collect resources for each weak concept
        let allResources = [];
        for (const concept of weakConcepts) {
            if (curatedResources[concept]) {
                allResources.push(...curatedResources[concept]);
            }
        }

        // Rank resources
        const rankedResources = rankResources(allResources);

        // Save to database
        const recommendation = new Recommendation({
            userId: userId,
            weakConcepts: weakConcepts,
            resources: rankedResources
        });

        await recommendation.save();

        res.status(200).json({
            success: true,
            message: `Found ${weakConcepts.length} weak areas. Generated ${rankedResources.length} recommendations.`,
            data: {
                weakConcepts: weakConcepts,
                resources: rankedResources
            }
        });

    } catch (error) {
        console.error('Generate recommendations error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while generating recommendations'
        });
    }
});

// ============================================
// GET /api/recommendations
// Get saved recommendations for a student
// ============================================
router.get('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Fetch latest recommendation
        const recommendation = await Recommendation.findOne({ userId: userId })
            .sort({ generatedAt: -1 });

        if (!recommendation) {
            return res.status(200).json({
                success: true,
                message: 'No recommendations yet. Complete a quiz to get personalized suggestions!',
                data: {
                    weakConcepts: [],
                    resources: []
                }
            });
        }

        res.status(200).json({
            success: true,
            data: {
                weakConcepts: recommendation.weakConcepts,
                resources: recommendation.resources,
                generatedAt: recommendation.generatedAt
            }
        });

    } catch (error) {
        console.error('Get recommendations error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching recommendations'
        });
    }
});

module.exports = router;