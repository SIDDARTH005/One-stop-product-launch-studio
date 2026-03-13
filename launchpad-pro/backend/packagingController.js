const packagingService = require('../services/packagingService');
const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

/**
 * Generate packaging template
 */
exports.generateTemplate = async (req, res) => {
    try {
        const { productId, boxStyle = 'standard', material = 'cardboard' } = req.body;
        const userId = req.user.userId;

        // Get product from database
        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Calculate box dimensions (add padding)
        const dimensions = {
            length: (product.dimensions?.length_cm || 20) + 2, // Add 2cm padding
            width: (product.dimensions?.width_cm || 15) + 2,
            height: (product.dimensions?.height_cm || 10) + 2,
            unit: 'cm'
        };

        // Generate packaging template
        const template = await packagingService.generateTemplate(
            dimensions,
            boxStyle,
            material
        );

        // Save template info to product
        product.packaging = {
            dimensions,
            boxStyle,
            material,
            templateUrl: template.dielineUrl,
            generatedAt: new Date()
        };
        await product.save();

        res.json({
            success: true,
            data: {
                ...template,
                dimensions
            }
        });

    } catch (error) {
        console.error('Packaging generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Generate 3D preview
 */
exports.generate3DPreview = async (req, res) => {
    try {
        const { dimensions, boxStyle } = req.body;

        // Generate 3D preview using packaging service
        const preview = await packagingService.generate3DPreview(dimensions, boxStyle);

        res.json({
            success: true,
            data: preview
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get available templates
 */
exports.getTemplates = async (req, res) => {
    try {
        const templates = [
            {
                id: 'standard',
                name: 'Standard Box',
                description: 'Regular rectangular box, suitable for most products',
                image: '/templates/standard.png',
                difficulty: 'easy'
            },
            {
                id: 'mailer',
                name: 'Mailer Box',
                description: 'Self-locking box, no tape required',
                image: '/templates/mailer.png',
                difficulty: 'medium'
            },
            {
                id: 'gift',
                name: 'Gift Box',
                description: 'Premium gift box with lid',
                image: '/templates/gift.png',
                difficulty: 'medium'
            },
            {
                id: 'pizza',
                name: 'Pizza Box',
                description: 'Flat foldable box, ideal for food',
                image: '/templates/pizza.png',
                difficulty: 'easy'
            },
            {
                id: 'shoe',
                name: 'Shoe Box',
                description: 'Long rectangular box with lid',
                image: '/templates/shoe.png',
                difficulty: 'hard'
            },
            {
                id: 'custom',
                name: 'Custom Design',
                description: 'Fully customizable template',
                image: '/templates/custom.png',
                difficulty: 'expert'
            }
        ];

        res.json({
            success: true,
            data: templates
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Customize packaging with branding
 */
exports.customizePackaging = async (req, res) => {
    try {
        const { templateId, dimensions, branding } = req.body;

        // Add branding elements to template
        const customized = await packagingService.customizeTemplate(
            templateId,
            dimensions,
            branding
        );

        res.json({
            success: true,
            data: customized
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};