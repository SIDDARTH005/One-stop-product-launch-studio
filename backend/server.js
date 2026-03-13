// server.js - Main backend with AI integration
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const aiService = require('./aiService');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// FILE UPLOAD SETUP
// ============================================
const uploadsDir = path.join(__dirname, 'uploads');
const enhancedDir = path.join(__dirname, 'uploads/enhanced');
const processedDir = path.join(__dirname, 'uploads/processed');

[uploadsDir, enhancedDir, processedDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
    }
});

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is running',
        ai: {
            gemini: process.env.GEMINI_API_KEY ? 'configured' : 'missing',
            openai: process.env.OPENAI_API_KEY ? 'configured' : 'missing'
        },
        time: new Date().toISOString()
    });
});

// ============================================
// TEST ENDPOINT
// ============================================
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Backend is working correctly',
        time: new Date().toISOString()
    });
});

// ============================================
// LOGIN ENDPOINT (Simple for demo)
// ============================================
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            error: 'Email and password required' 
        });
    }

    res.json({
        success: true,
        message: 'Login successful',
        user: {
            id: 1,
            name: email.split('@')[0],
            email: email,
            plan: 'Professional'
        }
    });
});

// ============================================
// REGISTER ENDPOINT
// ============================================
app.post('/api/register', (req, res) => {
    const { name, email, phone, password } = req.body;
    
    if (!name || !email || !phone || !password) {
        return res.status(400).json({ 
            success: false, 
            error: 'All fields are required' 
        });
    }

    res.json({
        success: true,
        message: 'Registration successful. Please login.'
    });
});

// ============================================
// 🌟 MAIN AI PRODUCT ANALYSIS ENDPOINT
// ============================================
app.post('/api/vision/analyze', upload.single('image'), async (req, res) => {
    const startTime = Date.now();
    
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                error: 'No image uploaded' 
            });
        }

        console.log('\n' + '='.repeat(60));
        console.log('📸 NEW PRODUCT ANALYSIS REQUEST');
        console.log('='.repeat(60));
        console.log(`📁 File: ${req.file.filename}`);
        console.log(`📏 Size: ${req.file.size} bytes`);
        console.log(`🖼️ Type: ${req.file.mimetype}`);

        // Step 1: Enhance image quality
        const enhancedPath = path.join(enhancedDir, `enhanced-${req.file.filename}`);
        await aiService.enhanceImage(req.file.path, enhancedPath);

        // Step 2: Detect text in image (OCR)
        const textData = await aiService.detectText(req.file.path);

        // Step 3: Analyze product with Gemini AI
        let productAnalysis;
        if (process.env.GEMINI_API_KEY) {
            productAnalysis = await aiService.analyzeProductWithGemini(
                enhancedPath, 
                req.file.mimetype
            );
        } else {
            console.log('⚠️ No Gemini API key found, using fallback analysis');
            productAnalysis = aiService.getFallbackAnalysis();
        }

        // Step 4: Generate marketplace listing
        const listing = await aiService.generateListing(productAnalysis);

        // Step 5: Generate packaging design
        const packaging = await aiService.generatePackaging(productAnalysis.dimensions);

        // Step 6: Check compliance
        const compliance = await aiService.checkCompliance(productAnalysis);

        // Step 7: Suggest pricing
        const pricing = await aiService.suggestPricing(productAnalysis);

        const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

        // Return complete analysis
        res.json({
            success: true,
            data: {
                // Product details from AI
                product: {
                    name: productAnalysis.name,
                    category: productAnalysis.category,
                    subCategory: productAnalysis.subCategory,
                    material: productAnalysis.material,
                    color: productAnalysis.color,
                    brand: productAnalysis.brand,
                    condition: productAnalysis.condition || 'new',
                    features: productAnalysis.features || [],
                    dimensions: productAnalysis.dimensions || {
                        length_cm: 20,
                        width_cm: 20,
                        height_cm: 10,
                        weight_g: 500
                    },
                    confidence: productAnalysis.confidence || 0.85
                },
                
                // OCR results
                textDetected: textData,
                
                // Generated listing
                listing: listing,
                
                // Packaging design
                packaging: packaging,
                
                // Compliance info
                compliance: compliance || {
                    status: 'pending',
                    checks: []
                },
                
                // Pricing suggestions
                pricing: pricing || {
                    suggested: 999,
                    min: 799,
                    max: 1299,
                    strategy: 'competitive'
                },
                
                // Image URLs
                images: {
                    original: `http://localhost:${PORT}/uploads/${req.file.filename}`,
                    enhanced: `http://localhost:${PORT}/uploads/enhanced/enhanced-${req.file.filename}`
                },
                
                // Metadata
                productId: 'prod_' + Date.now(),
                processingTime: processingTime + ' seconds',
                timestamp: new Date().toISOString(),
                aiUsed: {
                    gemini: !!process.env.GEMINI_API_KEY,
                    openai: !!process.env.OPENAI_API_KEY,
                    ocr: true
                }
            }
        });

        console.log('='.repeat(60));
        console.log(`✅ Analysis complete in ${processingTime}s`);
        console.log(`📊 Product: ${productAnalysis.name}`);
        console.log('='.repeat(60));

    } catch (error) {
        console.error('❌ Analysis error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            details: 'AI processing failed'
        });
    }
});

// ============================================
// IMAGE ENHANCEMENT ENDPOINT
// ============================================
app.post('/api/images/enhance', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const outputPath = path.join(enhancedDir, `enhanced-${req.file.filename}`);
        await aiService.enhanceImage(req.file.path, outputPath);

        res.json({
            success: true,
            imageUrl: `http://localhost:${PORT}/uploads/enhanced/enhanced-${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// BACKGROUND REMOVAL ENDPOINT
// ============================================
app.post('/api/images/remove-bg', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const outputPath = path.join(processedDir, `nobg-${req.file.filename}`);
        await aiService.removeBackground(req.file.path, outputPath);

        res.json({
            success: true,
            imageUrl: `http://localhost:${PORT}/uploads/processed/nobg-${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// LISTING GENERATION ENDPOINT
// ============================================
app.post('/api/listings/generate', async (req, res) => {
    try {
        const { productInfo } = req.body;
        const listing = await aiService.generateListing(productInfo);
        res.json({ success: true, data: listing });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// STATIC FILES SERVING
// ============================================
app.use('/uploads', express.static(uploadsDir));

// ============================================
// ROOT ENDPOINT
// ============================================
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>LaunchPad Pro AI Backend</title>
            <style>
                body {
                    font-family: 'Segoe UI', sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 40px;
                    line-height: 1.6;
                }
                .container {
                    max-width: 900px;
                    margin: 0 auto;
                    background: rgba(255,255,255,0.1);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 30px;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                }
                h1 { font-size: 3rem; margin-bottom: 10px; }
                h2 { color: #ffd700; margin-top: 30px; }
                .status {
                    background: rgba(0,0,0,0.3);
                    padding: 20px;
                    border-radius: 10px;
                    margin: 20px 0;
                }
                .endpoint {
                    background: rgba(255,255,255,0.1);
                    padding: 15px;
                    margin: 10px 0;
                    border-radius: 10px;
                    border-left: 4px solid #ffd700;
                }
                .method {
                    display: inline-block;
                    padding: 3px 10px;
                    border-radius: 5px;
                    font-weight: bold;
                    margin-right: 10px;
                }
                .get { background: #61affe; }
                .post { background: #49cc90; }
                .ai-status {
                    display: inline-block;
                    padding: 5px 15px;
                    border-radius: 20px;
                    background: ${process.env.GEMINI_API_KEY ? '#10b981' : '#ef4444'};
                    margin-left: 10px;
                    font-size: 0.9rem;
                }
                code {
                    background: rgba(0,0,0,0.3);
                    padding: 2px 8px;
                    border-radius: 5px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🚀 LaunchPad Pro AI Backend</h1>
                <p>AI-Powered Product Analysis Engine</p>
                
                <div class="status">
                    <h2>📊 System Status</h2>
                    <p>✅ Server running on port ${PORT}</p>
                    <p>🤖 Google Gemini AI: <span class="ai-status">${process.env.GEMINI_API_KEY ? 'CONFIGURED' : 'MISSING'}</span></p>
                    <p>🔍 OpenAI: <span class="ai-status">${process.env.OPENAI_API_KEY ? 'CONFIGURED' : 'MISSING'}</span></p>
                    <p>📁 Upload folder: ${uploadsDir}</p>
                </div>

                <h2>📡 AI-Powered Endpoints</h2>
                
                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/vision/analyze</strong> - Complete AI analysis (Gemini + GPT)
                    <p><small>Upload image → Returns product details, listing, packaging, compliance, pricing</small></p>
                </div>

                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/images/enhance</strong> - Enhance image quality
                </div>

                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/images/remove-bg</strong> - Remove background
                </div>

                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/listings/generate</strong> - Generate product listing
                </div>

                <div class="endpoint">
                    <span class="method get">GET</span>
                    <strong><a href="/api/test" style="color:white">/api/test</a></strong> - Test connection
                </div>

                <div class="endpoint">
                    <span class="method get">GET</span>
                    <strong><a href="/api/health" style="color:white">/api/health</a></strong> - Health check
                </div>

                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/login</strong> - User login
                </div>

                <div class="endpoint">
                    <span class="method post">POST</span>
                    <strong>/api/register</strong> - User registration
                </div>

                <h2>🔧 How to Use</h2>
                <ol>
                    <li>Get your free API key from <a href="https://aistudio.google.com/app/apikey" style="color:#ffd700">Google AI Studio</a></li>
                    <li>Add it to your <code>.env</code> file: <code>GEMINI_API_KEY=your_key_here</code></li>
                    <li>Restart the server</li>
                    <li>Upload an image to <code>/api/vision/analyze</code></li>
                    <li>Get REAL AI analysis results!</li>
                </ol>

                <p style="margin-top: 40px; opacity: 0.8;">⚡ Now with REAL AI integration - each image gets unique analysis!</p>
            </div>
        </body>
        </html>
    `);
});

// ============================================
// ERROR HANDLING
// ============================================
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.stack);
    
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File too large. Maximum size is 50MB'
            });
        }
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }
    
    res.status(500).json({
        success: false,
        error: err.message || 'Internal server error'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 LAUNCHPAD PRO BACKEND WITH REAL AI');
    console.log('='.repeat(60));
    console.log(`✅ Server running on: http://localhost:${PORT}`);
    console.log(`📁 Upload folder: ${uploadsDir}`);
    console.log('\n🤖 AI STATUS:');
    console.log(`   Google Gemini: ${process.env.GEMINI_API_KEY ? '✅ CONFIGURED' : '❌ MISSING - Get key from https://aistudio.google.com/'}`);
    console.log(`   OpenAI: ${process.env.OPENAI_API_KEY ? '✅ CONFIGURED' : '⚠️ Optional'}`);
    console.log('\n📡 Available endpoints:');
    console.log('   GET  → http://localhost:5000/');
    console.log('   GET  → http://localhost:5000/api/test');
    console.log('   GET  → http://localhost:5000/api/health');
    console.log('   POST → http://localhost:5000/api/vision/analyze (MAIN AI ENDPOINT)');
    console.log('   POST → http://localhost:5000/api/images/enhance');
    console.log('   POST → http://localhost:5000/api/images/remove-bg');
    console.log('   POST → http://localhost:5000/api/listings/generate');
    console.log('   POST → http://localhost:5000/api/login');
    console.log('   POST → http://localhost:5000/api/register');
    console.log('='.repeat(60));
    console.log('\n✨ READY: Upload any image and get REAL AI analysis!');
    console.log('='.repeat(60));
});