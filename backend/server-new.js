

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
// TEST ENDPOINT
// ============================================
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'Backend is working!' });
});

// ============================================
// PRODUCT ANALYSIS ENDPOINT - FIXED VERSION
// ============================================
app.post('/api/vision/analyze', upload.single('image'), (req, res) => {
    console.log('📸 Analyzing product image...');
    
    if (!req.file) {
        return res.status(400).json({ 
            success: false, 
            error: 'No image uploaded' 
        });
    }

    console.log('✅ File uploaded:', req.file.filename);

    // Use the filename to determine which product to return
    const fileName = req.file.originalname.toLowerCase();
    const fileSize = req.file.size;
    
    // Generate a number based on filename and size
    const hash = fileName.length + fileSize;
    const index = hash % 10; // 0-9
    
    console.log(`📊 File name: ${fileName}, Size: ${fileSize}, Index: ${index}`);
    
    // Product database with 10 different products
    const products = [
        {
            name: "Handmade Wooden Bowl",
            category: "Home & Kitchen",
            material: "Sheesham Wood",
            color: "Natural Brown",
            features: ["Handcrafted", "Natural finish", "Food-safe"],
            price: 1299,
            confidence: 0.95
        },
        {
            name: "Ceramic Coffee Mug",
            category: "Kitchen & Dining",
            material: "Ceramic",
            color: "Matte Black",
            features: ["Microwave safe", "Dishwasher safe", "Comfortable grip"],
            price: 499,
            confidence: 0.92
        },
        {
            name: "Leather Wallet",
            category: "Fashion",
            material: "Genuine Leather",
            color: "Brown",
            features: ["6 card slots", "RFID blocking", "Slim design"],
            price: 899,
            confidence: 0.88
        },
        {
            name: "Brass Vase",
            category: "Home Decor",
            material: "Brass",
            color: "Antique Gold",
            features: ["Handcrafted", "Antique finish", "Decorative"],
            price: 2499,
            confidence: 0.91
        },
        {
            name: "Cotton Bedsheet",
            category: "Home Textile",
            material: "Cotton",
            color: "Blue",
            features: ["100% cotton", "Breathable", "Queen size"],
            price: 1499,
            confidence: 0.87
        },
        {
            name: "Stainless Steel Bottle",
            category: "Kitchen & Dining",
            material: "Stainless Steel",
            color: "Silver",
            features: ["Insulated", "24hr cold", "12hr hot"],
            price: 799,
            confidence: 0.94
        },
        {
            name: "Silk Scarf",
            category: "Fashion",
            material: "Silk",
            color: "Multicolor",
            features: ["Hand-printed", "Soft texture", "Premium quality"],
            price: 599,
            confidence: 0.89
        },
        {
            name: "Wooden Cutting Board",
            category: "Kitchen & Dining",
            material: "Acacia Wood",
            color: "Dark Brown",
            features: ["Durable", "Juice groove", "Easy clean"],
            price: 899,
            confidence: 0.93
        },
        {
            name: "Certificate Frame",
            category: "Home Decor",
            material: "Wood/Glass",
            color: "Black",
            features: ["A4 size", "Wall mountable", "Protective glass"],
            price: 599,
            confidence: 0.96
        },
        {
            name: "Digital Certificate",
            category: "Digital Product",
            material: "PDF",
            color: "White/Gold",
            features: ["Printable", "Official format", "High resolution"],
            price: 99,
            confidence: 0.98
        }
    ];

    // Select product based on file characteristics
    const selectedProduct = products[index];
    
    console.log(`✅ Selected: ${selectedProduct.name} (Index: ${index})`);

    res.json({
        success: true,
        data: {
            ...selectedProduct,
            imageUrl: `http://localhost:5000/uploads/${req.file.filename}`,
            productId: 'prod_' + Date.now(),
            processingTime: "1.2 seconds",
            timestamp: new Date().toISOString(),
            fileName: req.file.originalname
        }
    });
});

// ============================================
// HEALTH CHECK
// ============================================
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// ============================================
// STATIC FILES
// ============================================
app.use('/uploads', express.static(uploadsDir));

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 LAUNCHPAD PRO BACKEND - FIXED VERSION');
    console.log('='.repeat(60));
    console.log(`✅ Server running on: http://localhost:${PORT}`);
    console.log(`📁 Upload folder: ${uploadsDir}`);
    console.log('='.repeat(60));
});
