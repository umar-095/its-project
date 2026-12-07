function createTopicResources(concept) {
    const topic = String(concept || 'C++').trim() || 'C++';
    const encodedTopic = encodeURIComponent(topic);

    return [
        {
            title: `Search LearnCpp: ${topic}`,
            type: 'Article',
            url: `https://www.learncpp.com/?s=${encodedTopic}`,
        },
        {
            title: `Search YouTube: C++ ${topic}`,
            type: 'Video',
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`C++ ${topic} tutorial`)}`,
        },
        {
            title: `Practice ${topic} in the C++ sandbox`,
            type: 'Practice',
            url: '/learn-practice?tab=sandbox',
        },
    ];
}

module.exports = { createTopicResources };
