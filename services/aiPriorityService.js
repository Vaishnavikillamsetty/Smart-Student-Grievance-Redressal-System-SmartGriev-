const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI with API key from environment
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

/**
 * 🤖 AI-POWERED PRIORITY DETECTION SERVICE
 * 
 * This service uses Google Gemini AI to analyze student grievances
 * and intelligently assign priority levels based on:
 * - Urgency keywords (urgent, emergency, critical)
 * - Sentiment analysis (angry, frustrated, concerned)
 * - Severity assessment (safety, health, harassment)
 * - Context understanding (deadlines, ongoing issues)
 */

/**
 * Analyze grievance and detect priority using Gemini AI
 * 
 * @param {string} category - Grievance category (Academic, Hostel, etc.)
 * @param {string} description - Student's grievance description
 * @returns {Promise<Object>} Priority analysis result
 */
async function analyzePriorityWithAI(category, description) {
    if (!genAI) throw new Error('GEMINI_API_KEY is not set');

    try {
        console.log('🤖 Starting AI analysis...');
        console.log('📝 Category:', category);
        console.log('📝 Description:', description.substring(0, 100) + '...');

        const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

        // Create AI prompt with clear instructions
        const prompt = `
You are an AI assistant for a college grievance management system. 
Analyze the following student complaint and assign a priority level.

**Student's Grievance:**
Category: ${category}
Description: ${description}

**Your Task:**
1. Read and understand the grievance carefully
2. Analyze the urgency, severity, and emotional tone
3. Consider these factors:
   - Safety/health issues (fire, injury, medical)
   - Harassment or bullying
   - Exam-related urgent matters
   - Infrastructure failures affecting students
   - Emotional distress level
   - Time-sensitive issues

**Priority Levels:**
- HIGH: Safety issues, emergencies, harassment, urgent exam matters, severe problems
- MEDIUM: Hostel issues, food quality, classroom facilities, ongoing problems
- LOW: General suggestions, minor issues, feedback, non-urgent requests

**Response Format (JSON only):**
{
  "priority": "HIGH" or "MEDIUM" or "LOW",
  "reasoning": "Brief explanation in 1-2 sentences",
  "urgency_score": number from 1 to 10,
  "detected_keywords": ["keyword1", "keyword2"]
}

Respond with ONLY valid JSON, no markdown formatting.
`;

        // Call Gemini AI
        console.log('🔄 Calling Gemini AI...');
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const aiText = response.text();

        console.log('✅ AI Response received');
        console.log('📄 Raw AI response:', aiText);

        // Parse AI response
        let aiAnalysis;
        try {
            // Clean the response (remove markdown if present)
            const cleanText = aiText
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();

            aiAnalysis = JSON.parse(cleanText);
            console.log('✅ AI response parsed successfully');
        } catch (parseError) {
            console.error('❌ Failed to parse AI response:', parseError.message);
            throw new Error('AI response parsing failed');
        }

        // Validate priority value
        const validPriorities = ['HIGH', 'MEDIUM', 'LOW'];
        if (!validPriorities.includes(aiAnalysis.priority)) {
            console.warn('⚠️ Invalid priority from AI:', aiAnalysis.priority);
            throw new Error('Invalid priority value from AI');
        }

        // Calculate deadline based on priority
        const deadline = calculateDeadlineFromPriority(aiAnalysis.priority);

        // Return complete analysis
        const finalResult = {
            priority: aiAnalysis.priority,
            deadline: deadline,
            reasoning: aiAnalysis.reasoning || 'AI analysis completed',
            urgency_score: aiAnalysis.urgency_score || 5,
            detected_keywords: aiAnalysis.detected_keywords || [],
            ai_powered: true,
            timestamp: new Date().toISOString()
        };

        console.log('🎯 Final AI Analysis:', finalResult);
        return finalResult;

    } catch (error) {
        console.error('❌ AI Analysis Error:', error.message);
        throw error; // Let the caller handle the error
    }
}

/**
 * Calculate deadline date based on priority level
 * 
 * @param {string} priority - HIGH, MEDIUM, or LOW
 * @returns {string} Deadline date in YYYY-MM-DD format
 */
function calculateDeadlineFromPriority(priority) {
    const now = new Date();
    let daysToAdd;

    switch (priority) {
        case 'HIGH':
            daysToAdd = 3; // 3 days for high priority
            break;
        case 'MEDIUM':
            daysToAdd = 7; // 7 days for medium priority
            break;
        case 'LOW':
            daysToAdd = 10; // 14 days for low priority
            break;
        default:
            daysToAdd = 7; // Default to 7 days
    }

    const deadline = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    return deadline.toISOString().split('T')[0]; // Return YYYY-MM-DD
}

/**
 * Fallback function: Keyword-based priority detection
 * Used when AI fails or is unavailable
 * 
 * @param {string} category - Grievance category
 * @param {string} description - Grievance description
 * @returns {Object} Priority analysis result
 */
function detectPriorityWithKeywords(category, description) {
    console.log('🔍 Using fallback keyword-based detection...');

    const text = `${category} ${description}`.toLowerCase();

    // Define keyword sets
    const highPriorityKeywords = [
        'urgent', 'emergency', 'critical', 'immediate', 'asap',
        'safety', 'danger', 'threat', 'fire', 'accident',
        'harassment', 'bullying', 'abuse',
        'health', 'medical', 'injury', 'sick',
        'exam', 'test', 'tomorrow', 'today',
        'broken', 'not working', 'failed'
    ];

    const mediumPriorityKeywords = [
        'hostel', 'food', 'mess', 'canteen',
        'classroom', 'lab', 'library', 'wifi',
        'maintenance', 'repair', 'issue', 'problem', 'tomorrow', 'today', 'teaching',
    ];

    // Check for high priority keywords
    const hasHighKeyword = highPriorityKeywords.some(keyword => text.includes(keyword));
    if (hasHighKeyword) {
        return {
            priority: 'HIGH',
            deadline: calculateDeadlineFromPriority('HIGH'),
            reasoning: 'Contains urgent/critical keywords',
            urgency_score: 8,
            detected_keywords: highPriorityKeywords.filter(k => text.includes(k)),
            ai_powered: false
        };
    }

    // Check for medium priority keywords
    const hasMediumKeyword = mediumPriorityKeywords.some(keyword => text.includes(keyword));
    if (hasMediumKeyword) {
        return {
            priority: 'MEDIUM',
            deadline: calculateDeadlineFromPriority('MEDIUM'),
            reasoning: 'Standard grievance requiring attention',
            urgency_score: 5,
            detected_keywords: mediumPriorityKeywords.filter(k => text.includes(k)),
            ai_powered: false
        };
    }

    // Default to LOW priority
    return {
        priority: 'LOW',
        deadline: calculateDeadlineFromPriority('LOW'),
        reasoning: 'General feedback or suggestion',
        urgency_score: 3,
        detected_keywords: [],
        ai_powered: false
    };
}

// Export functions
module.exports = {
    analyzePriorityWithAI,
    detectPriorityWithKeywords,
    calculateDeadlineFromPriority
};
