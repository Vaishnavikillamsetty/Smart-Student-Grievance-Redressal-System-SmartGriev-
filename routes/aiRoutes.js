const express = require('express');
const router = express.Router();
const { analyzePriorityWithAI, detectPriorityWithKeywords } = require('../services/aiPriorityService');

/**
 * 🎯 AI PRIORITY DETECTION API ENDPOINT
 * 
 * This is the main server file that handles incoming requests
 * for AI-powered priority detection.
 * 
 * POST /api/ai/detect-priority
 * 
 * Request Body:
 * {
 *   "category": "Academic",
 *   "description": "Student's grievance description"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "priority": "HIGH",
 *   "deadline": "2026-02-10",
 *   "ai_analysis": {
 *     "reasoning": "...",
 *     "urgency_score": 9,
 *     "detected_keywords": [...],
 *     "ai_powered": true
 *   }
 * }
 */

/**
 * POST /api/ai/detect-priority
 * Main endpoint for AI priority detection
 */
router.post('/detect-priority', async (req, res) => {
    try {
        const { category, description } = req.body;

        // Validate input
        if (!category || !description) {
            return res.status(400).json({
                success: false,
                error: 'Category and description are required',
                message: 'Please provide both category and description'
            });
        }

        // Validate description length
        if (description.trim().length < 10) {
            return res.status(400).json({
                success: false,
                error: 'Description too short',
                message: 'Please provide a detailed description (minimum 10 characters)'
            });
        }

        console.log('\n' + '='.repeat(60));
        console.log('🎯 NEW AI PRIORITY DETECTION REQUEST');
        console.log('='.repeat(60));
        console.log('📅 Time:', new Date().toISOString());
        console.log('📂 Category:', category);
        console.log('📝 Description:', description);
        console.log('='.repeat(60) + '\n');

        let analysisResult;

        try {
            // Try AI-powered analysis first
            console.log('🤖 Attempting AI-powered analysis...');
            analysisResult = await analyzePriorityWithAI(category, description);

            console.log('\n✅ AI ANALYSIS SUCCESSFUL!');
            console.log('🎯 Priority:', analysisResult.priority);
            console.log('📅 Deadline:', analysisResult.deadline);
            console.log('💡 Reasoning:', analysisResult.reasoning);
            console.log('📊 Urgency Score:', analysisResult.urgency_score + '/10');
            console.log('🔑 Keywords:', analysisResult.detected_keywords.join(', '));

        } catch (aiError) {
            // Fallback to keyword-based detection
            console.log('\n⚠️ AI analysis failed:', aiError.message);
            console.log('🔄 Switching to fallback keyword-based detection...\n');

            analysisResult = detectPriorityWithKeywords(category, description);

            console.log('✅ FALLBACK ANALYSIS COMPLETE');
            console.log('🎯 Priority:', analysisResult.priority);
            console.log('📅 Deadline:', analysisResult.deadline);
            console.log('💡 Reasoning:', analysisResult.reasoning);
        }

        console.log('\n' + '='.repeat(60));
        console.log('✅ RESPONSE SENT TO CLIENT');
        console.log('='.repeat(60) + '\n');

        // Send successful response
        res.status(200).json({
            success: true,
            priority: analysisResult.priority,
            deadline: analysisResult.deadline,
            ai_analysis: {
                reasoning: analysisResult.reasoning,
                urgency_score: analysisResult.urgency_score,
                detected_keywords: analysisResult.detected_keywords,
                ai_powered: analysisResult.ai_powered,
                timestamp: analysisResult.timestamp || new Date().toISOString()
            },
            message: analysisResult.ai_powered
                ? 'Priority detected using AI analysis'
                : 'Priority detected using keyword analysis (AI fallback)'
        });

    } catch (error) {
        console.error('\n❌ SERVER ERROR:', error);
        console.error('Stack trace:', error.stack);

        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to analyze priority. Please try again.',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * GET /api/ai/test
 * Test endpoint to check if AI service is working
 */
router.get('/test', async (req, res) => {
    try {
        console.log('🧪 Testing AI service...');

        // Test with a sample grievance
        const testCategory = 'Academic';
        const testDescription = 'This is a test grievance to check if AI is working properly';

        const result = await analyzePriorityWithAI(testCategory, testDescription);

        res.status(200).json({
            success: true,
            message: 'AI service is working!',
            test_result: result,
            gemini_status: 'Connected',
            api_key_configured: !!process.env.GEMINI_API_KEY
        });

    } catch (error) {
        console.error('❌ AI test failed:', error.message);

        res.status(200).json({
            success: false,
            message: 'AI service test failed, using fallback',
            error: error.message,
            gemini_status: 'Not connected',
            api_key_configured: !!process.env.GEMINI_API_KEY,
            fallback_available: true
        });
    }
});

/**
 * GET /api/ai/status
 * Check AI service status
 */
router.get('/status', (req, res) => {
    const hasApiKey = !!process.env.GEMINI_API_KEY;
    const apiKeyPreview = process.env.GEMINI_API_KEY
        ? process.env.GEMINI_API_KEY.substring(0, 10) + '...'
        : 'Not configured';

    res.status(200).json({
        success: true,
        ai_service: 'Google Gemini AI',
        model: 'gemini-pro',
        api_key_configured: hasApiKey,
        api_key_preview: apiKeyPreview,
        fallback_available: true,
        status: hasApiKey ? 'Ready' : 'Using fallback (keyword-based)',
        endpoints: {
            detect_priority: 'POST /api/ai/detect-priority',
            test: 'GET /api/ai/test',
            status: 'GET /api/ai/status'
        }
    });
});

module.exports = router;
