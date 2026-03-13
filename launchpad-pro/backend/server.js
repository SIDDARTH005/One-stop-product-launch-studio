const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads folder
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir)
    },
    filename: function (req, file, cb) {
        cb(null, 'product-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ============================================
// SIMPLE TEST ENDPOINTS
// ============================================

// Basic test
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Backend is working!',
        time: new Date().toISOString()
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Server is running',
        uptime: process.uptime()
    });
});

// Upload test
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    
    res.json({
        success: true,
        message: 'File uploaded successfully',
        filename: req.file.filename,
        size: req.file.size
    });
});

// Product analysis (mock data)
app.post('/api/vision/analyze', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    // Return product data
    res.json({
        success: true,
        data: {
            name: "Handmade Wooden Bowl",
            category: "Home & Kitchen",
            material: "Sheesham Wood",
            color: "Natural Brown",
            dimensions: {
                length_cm: 20,
                width_cm: 20,
                height_cm: 8,
                weight_g: 450
            },
            features: [
                "Handcrafted by skilled artisans",
                "Natural wood finish",
                "Food-safe coating",
                "Perfect for serving"
            ],
            price: 1299,
            confidence: 0.95,
            imageUrl: `/uploads/${req.file.filename}`
        }
    });
});

// Serve static files
app.use('/uploads', express.static(uploadsDir));

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 LAUNCHPAD PRO BACKEND');
    console.log('='.repeat(60));
    console.log(`✅ Server running on: http://localhost:${PORT}`);
    console.log(`📁 Upload folder: ${uploadsDir}`);
    console.log('\n📡 Available endpoints:');
    console.log('   GET  → http://localhost:5000/api/test');
    console.log('   GET  → http://localhost:5000/api/health');
    console.log('   POST → http://localhost:5000/api/upload');
    console.log('   POST → http://localhost:5000/api/vision/analyze');
    console.log('='.repeat(60));
});
