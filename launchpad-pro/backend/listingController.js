const openaiService = require('../services/openaiService');
const geminiService = require('../services/geminiService');
const Product = require('../models/Product');

/**
 * Generate marketplace listing
 */
exports.generateListing = async (req, res) => {
    try {
        const { productId, marketplace = 'amazon' } = req.body;
        const userId = req.user.userId;

        // Get product from database
        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Generate description with Gemini
        const description = await geminiService.generateDescription(product);

        // Generate title and bullet points
        const listing = await this.createMarketplaceListing(product, description, marketplace);

        // Save listing to product
        product.listing = {
            ...listing,
            marketplace,
            generatedAt: new Date()
        };
        await product.save();

        res.json({
            success: true,
            data: listing
        });

    } catch (error) {
        console.error('Listing generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Create marketplace-specific listing
 */
async function createMarketplaceListing(product, description, marketplace) {
    const baseListing = {
        title: generateTitle(product, marketplace),
        bulletPoints: description.keySellingPoints || generateBulletPoints(product),
        description: description.longDescription || generateDescription(product),
        keywords: description.seoKeywords || generateKeywords(product),
        category: getMarketplaceCategory(product.category, marketplace)
    };

    // Add marketplace-specific fields
    switch(marketplace) {
        case 'amazon':
            return {
                ...baseListing,
                searchTerms: baseListing.keywords.join(', '),
                featuredMerchant: true,
                productType: product.category,
                variationTheme: product.color ? 'Color' : 'Size'
            };
        case 'flipkart':
            return {
                ...baseListing,
                productDescription: baseListing.description,
                keyFeatures: baseListing.bulletPoints,
                searchKeywords: baseListing.keywords,
                categoryPath: baseListing.category
            };
        default:
            return baseListing;
    }
}

/**
 * Generate SEO-optimized title
 */
function generateTitle(product, marketplace) {
    const brand = product.brand || 'Premium';
    const name = product.name || 'Product';
    const material = product.material || '';
    const color = product.color || '';
    const size = product.dimensions ? 
        `${product.dimensions.length_cm}" x ${product.dimensions.width_cm}"` : '';

    const parts = [brand, name, material, color, size].filter(p => p);
    
    // Marketplace-specific title formats
    if (marketplace === 'amazon') {
        // Amazon: Brand - Product - Key Feature - Size - Color
        return `${brand} ${name} ${material} ${size} ${color}`.trim();
    } else {
        // Flipkart: Product with Key Features
        return `${name} - ${material} - ${color}`.trim();
    }
}

/**
 * Generate bullet points
 */
function generateBulletPoints(product) {
    const features = product.features || [];
    const defaultFeatures = [
        `Premium ${product.material || 'quality'} construction for durability`,
        `Perfect size: ${product.dimensions?.length_cm || ''}" x ${product.dimensions?.width_cm || ''}"`,
        `Elegant ${product.color || ''} design complements any setting`,
        'Versatile use for various applications',
        'Easy to maintain and clean'
    ];

    return features.length >= 3 ? features : defaultFeatures;
}

/**
 * Generate description
 */
function generateDescription(product) {
    return `Experience the quality of our ${product.name || 'product'}. ` +
           `Made from premium ${product.material || 'materials'}, ` +
           `this ${product.color || ''} piece is perfect for your needs. ` +
           `Dimensions: ${product.dimensions?.length_cm || ''}" x ${product.dimensions?.width_cm || ''}" x ${product.dimensions?.height_cm || ''}". ` +
           `Weight: ${product.dimensions?.weight_g || ''}g.`;
}

/**
 * Generate SEO keywords
 */
function generateKeywords(product) {
    const keywords = [
        product.name,
        product.category,
        product.material,
        product.color,
        'premium',
        'quality',
        'durable'
    ].filter(k => k);

    return keywords;
}

/**
 * Get marketplace category
 */
function getMarketplaceCategory(category, marketplace) {
    const categoryMap = {
        amazon: {
            'Home & Kitchen': 'Home & Kitchen > Kitchen & Dining > Dining & Entertaining > Serveware',
            'Electronics': 'Electronics > Accessories & Supplies',
            'Fashion': 'Clothing & Accessories',
            'default': 'All Other Categories'
        },
        flipkart: {
            'Home & Kitchen': 'Home & Kitchen > Kitchen > Serveware',
            'Electronics': 'Electronics > Accessories',
            'Fashion': 'Fashion > Lifestyle',
            'default': 'Other'
        }
    };

    return categoryMap[marketplace]?.[category] || categoryMap[marketplace]?.default || category;
}

/**
 * Optimize existing listing
 */
exports.optimizeListing = async (req, res) => {
    try {
        const { listing, marketplace } = req.body;

        // Use AI to optimize the listing
        const prompt = `Optimize this e-commerce listing for better SEO and conversion:
        
        Current Title: ${listing.title}
        Current Description: ${listing.description}
        Current Bullet Points: ${listing.bulletPoints?.join('\n')}
        
        Improve for ${marketplace} with:
        1. Better keyword placement
        2. More compelling language
        3. Clearer benefits
        4. Emotional triggers
        5. Trust signals
        
        Return optimized version in same format.`;

        const optimized = await geminiService.textModel.generateContent(prompt);
        
        res.json({
            success: true,
            data: optimized
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get marketplace categories
 */
exports.getCategories = async (req, res) => {
    try {
        const { marketplace } = req.query;

        const categories = {
            amazon: [
                'Home & Kitchen',
                'Electronics',
                'Fashion',
                'Beauty',
                'Toys & Games',
                'Sports',
                'Automotive',
                'Books',
                'Grocery'
            ],
            flipkart: [
                'Home & Kitchen',
                'Electronics',
                'Fashion',
                'Beauty',
                'Toys',
                'Sports',
                'Automotive',
                'Books',
                'Grocery'
            ]
        };

        res.json({
            success: true,
            data: categories[marketplace] || categories.amazon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Translate listing
 */
exports.translateListing = async (req, res) => {
    try {
        const { listing, targetLanguage } = req.body;

        const prompt = `Translate this e-commerce listing to ${targetLanguage} while preserving marketing appeal and SEO keywords:
        
        ${JSON.stringify(listing, null, 2)}
        
        Return translated version in same JSON structure.`;

        const translated = await geminiService.textModel.generateContent(prompt);
        
        res.json({
            success: true,
            data: translated
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};