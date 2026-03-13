const openaiService = require('../services/openaiService');
const Product = require('../models/Product');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * Generate product images
 */
exports.generateImages = async (req, res) => {
    try {
        const { productId, style = 'professional', count = 4 } = req.body;
        const userId = req.user.userId;

        // Get product from database
        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Generate images with DALL-E
        const images = await openaiService.generateImages(product, style, count);

        // Save image URLs to product
        product.generatedImages = images;
        await product.save();

        res.json({
            success: true,
            data: images
        });

    } catch (error) {
        console.error('Image generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Remove background from image
 */
exports.removeBackground = async (req, res) => {
    try {
        const { file } = req;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        // Process image with sharp
        const outputPath = path.join('uploads', `nobg-${file.filename}`);
        
        // Note: This is a placeholder - use remove.bg API for real background removal
        await sharp(file.path)
            .png()
            .toFile(outputPath);

        res.json({
            success: true,
            data: {
                url: `/uploads/nobg-${file.filename}`,
                message: 'Background removed (demo)'
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Enhance image quality
 */
exports.enhanceImage = async (req, res) => {
    try {
        const { file } = req;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        // Enhance image with sharp
        const outputPath = path.join('uploads', `enhanced-${file.filename}`);
        
        await sharp(file.path)
            .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
            .sharpen()
            .jpeg({ quality: 95 })
            .toFile(outputPath);

        res.json({
            success: true,
            data: {
                url: `/uploads/enhanced-${file.filename}`,
                message: 'Image enhanced'
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Create image variations
 */
exports.createVariations = async (req, res) => {
    try {
        const { file } = req;
        const { count = 4 } = req.body;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        // Create variations with different effects
        const variations = [];
        
        for (let i = 0; i < count; i++) {
            const outputPath = path.join('uploads', `var-${i}-${file.filename}`);
            
            // Apply different effects
            let pipeline = sharp(file.path);
            
            switch(i) {
                case 0: // Sepia
                    pipeline = pipeline.modulate({ saturation: 0.5 }).tint({ r: 255, g: 240, b: 200 });
                    break;
                case 1: // Black & White
                    pipeline = pipeline.grayscale();
                    break;
                case 2: // Warm tone
                    pipeline = pipeline.modulate({ brightness: 1.1, saturation: 1.2 });
                    break;
                case 3: // Cool tone
                    pipeline = pipeline.modulate({ brightness: 0.9, saturation: 0.8 });
                    break;
            }
            
            await pipeline.jpeg({ quality: 90 }).toFile(outputPath);
            variations.push(`/uploads/var-${i}-${file.filename}`);
        }

        res.json({
            success: true,
            data: variations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Batch generate images
 */
exports.batchGenerate = async (req, res) => {
    try {
        const { products } = req.body;
        const userId = req.user.userId;

        const results = [];

        for (const productInfo of products) {
            try {
                const images = await openaiService.generateImages(productInfo, 'professional', 2);
                results.push({
                    product: productInfo.name,
                    success: true,
                    images: images
                });
            } catch (err) {
                results.push({
                    product: productInfo.name,
                    success: false,
                    error: err.message
                });
            }
        }

        res.json({
            success: true,
            data: results
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};