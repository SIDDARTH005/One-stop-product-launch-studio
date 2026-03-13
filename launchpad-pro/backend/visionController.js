const geminiService = require('../services/geminiService');
const Product = require('../models/Product');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { uploadToS3 } = require('../utils/imageUtils');

/**
 * Analyze product image using Gemini Vision AI
 */
exports.analyzeProduct = async (req, res) => {
    try {
        const { file } = req;
        const userId = req.user.userId;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        // Process image with sharp (resize, optimize)
        const processedImagePath = path.join('uploads', `processed-${file.filename}`);
        await sharp(file.path)
            .resize(1024, 1024, { fit: 'inside' })
            .jpeg({ quality: 90 })
            .toFile(processedImagePath);

        // Read image for Gemini
        const imageBuffer = fs.readFileSync(processedImagePath);
        const base64Image = imageBuffer.toString('base64');

        // Analyze with Gemini
        const analysis = await geminiService.analyzeProductImage(base64Image);

        // Estimate dimensions using computer vision
        const dimensions = await geminiService.estimateDimensions(base64Image);

        // Combine results
        const productData = {
            ...analysis,
            dimensions: dimensions,
            userId: userId,
            originalImage: file.filename,
            processedImage: `processed-${file.filename}`,
            createdAt: new Date()
        };

        // Save to database
        const product = new Product(productData);
        await product.save();

        // Upload to S3 (optional)
        if (process.env.AWS_BUCKET_NAME) {
            const imageUrl = await uploadToS3(processedImagePath, `products/${product._id}/main.jpg`);
            product.imageUrl = imageUrl;
            await product.save();
        }

        res.json({
            success: true,
            data: productData,
            productId: product._id
        });

    } catch (error) {
        console.error('Vision analysis error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Estimate product dimensions from image
 */
exports.estimateDimensions = async (req, res) => {
    try {
        const { file } = req;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const imageBuffer = fs.readFileSync(file.path);
        const base64Image = imageBuffer.toString('base64');

        const dimensions = await geminiService.estimateDimensions(base64Image);

        res.json({
            success: true,
            data: dimensions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Detect text in product image
 */
exports.detectText = async (req, res) => {
    try {
        const { file } = req;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const imageBuffer = fs.readFileSync(file.path);
        const base64Image = imageBuffer.toString('base64');

        const text = await geminiService.detectText(base64Image);

        res.json({
            success: true,
            data: text
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Save analyzed product
 */
exports.saveProduct = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productData = req.body;

        const product = new Product({
            ...productData,
            userId: userId
        });

        await product.save();

        res.json({
            success: true,
            productId: product._id
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get user's products
 */
exports.getUserProducts = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { page = 1, limit = 10 } = req.query;

        const products = await Product.find({ userId })
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Product.countDocuments({ userId });

        res.json({
            success: true,
            data: products,
            totalPages: Math.ceil(total / limit),
            currentPage: page
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get specific product
 */
exports.getProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const product = await Product.findOne({ _id: id, userId });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Update product
 */
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const updates = req.body;

        const product = await Product.findOneAndUpdate(
            { _id: id, userId },
            updates,
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Delete product
 */
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const product = await Product.findOneAndDelete({ _id: id, userId });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Delete associated files
        if (product.originalImage) {
            fs.unlinkSync(path.join('uploads', product.originalImage));
        }
        if (product.processedImage) {
            fs.unlinkSync(path.join('uploads', product.processedImage));
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Batch analyze multiple products
 */
exports.batchAnalyze = async (req, res) => {
    try {
        const files = req.files;
        const userId = req.user.userId;

        if (!files || files.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No image files provided'
            });
        }

        const results = [];
        const errors = [];

        for (const file of files) {
            try {
                const imageBuffer = fs.readFileSync(file.path);
                const base64Image = imageBuffer.toString('base64');

                const analysis = await geminiService.analyzeProductImage(base64Image);
                
                results.push({
                    filename: file.originalname,
                    analysis: analysis
                });
            } catch (err) {
                errors.push({
                    filename: file.originalname,
                    error: err.message
                });
            }
        }

        res.json({
            success: true,
            data: {
                successful: results,
                failed: errors,
                total: files.length
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};