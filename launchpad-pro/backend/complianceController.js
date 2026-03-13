const axios = require('axios');
const Product = require('../models/Product');

/**
 * Check product compliance
 */
exports.checkCompliance = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user.userId;

        // Get product from database
        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        const compliance = {
            required: [],
            optional: [],
            warnings: [],
            passed: true
        };

        // Check BIS requirements
        await this.checkBIS(product, compliance);

        // Check FSSAI for food products
        if (product.category.toLowerCase().includes('food') || 
            product.category.toLowerCase().includes('beverage')) {
            await this.checkFSSAI(product, compliance);
        }

        // Check Legal Metrology
        await this.checkLegalMetrology(product, compliance);

        // Check product-specific regulations
        await this.checkProductSpecific(product, compliance);

        // Save compliance results
        product.compliance = {
            ...compliance,
            checkedAt: new Date()
        };
        await product.save();

        res.json({
            success: true,
            data: compliance
        });

    } catch (error) {
        console.error('Compliance check error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Check BIS certification
 */
async function checkBIS(product, compliance) {
    const bisCategories = [
        'electronics', 'electrical', 'toy', 'cement', 'steel',
        'battery', 'solar', 'lpg', 'medical'
    ];

    const category = product.category.toLowerCase();
    const needsBIS = bisCategories.some(c => category.includes(c));

    if (needsBIS) {
        // Check if product has BIS marking in images
        const hasBIS = product.detectedText?.some(text => 
            text.includes('BIS') || text.includes('ISI')
        );

        compliance.required.push({
            body: 'Bureau of Indian Standards (BIS)',
            standard: this.getBISStandard(product.category),
            status: hasBIS ? 'verified' : 'required',
            deadline: 'Before listing',
            action: hasBIS ? null : 'Apply for BIS certification'
        });

        if (!hasBIS) {
            compliance.passed = false;
            compliance.warnings.push('BIS certification required for this product category');
        }
    }
}

/**
 * Check FSSAI compliance
 */
async function checkFSSAI(product, compliance) {
    const hasFSSAI = product.detectedText?.some(text => 
        text.includes('FSSAI') || text.includes('License')
    );

    compliance.required.push({
        body: 'Food Safety and Standards Authority of India (FSSAI)',
        standard: 'Food Safety Standards',
        status: hasFSSAI ? 'verified' : 'required',
        deadline: 'Before listing',
        action: hasFSSAI ? null : 'Get FSSAI license'
    });

    // Additional food requirements
    compliance.required.push({
        body: 'Labeling Requirements',
        requirements: [
            'Vegetarian/Non-vegetarian logo',
            'Nutrition facts panel',
            'Manufacturing date',
            'Best before date',
            'Ingredients list',
            'Net quantity',
            'MRP'
        ],
        status: 'required'
    });

    if (!hasFSSAI) {
        compliance.passed = false;
        compliance.warnings.push('FSSAI license required for food products');
    }
}

/**
 * Check Legal Metrology
 */
async function checkLegalMetrology(product, compliance) {
    const requirements = [];

    // Check for required labels
    if (!product.detectedText?.some(t => t.includes('MRP'))) {
        requirements.push('MRP label required');
    }
    if (!product.detectedText?.some(t => t.includes('Mfg'))) {
        requirements.push('Manufacturing date required');
    }
    if (product.dimensions && !product.detectedText?.some(t => t.includes('cm'))) {
        requirements.push('Dimensions in metric units required');
    }

    if (requirements.length > 0) {
        compliance.required.push({
            body: 'Legal Metrology',
            requirements: requirements,
            status: 'required',
            deadline: 'Before listing'
        });
        compliance.passed = false;
    }
}

/**
 * Check product-specific regulations
 */
async function checkProductSpecific(product, compliance) {
    const category = product.category.toLowerCase();

    // Electronics
    if (category.includes('electronics') || category.includes('electrical')) {
        compliance.required.push({
            body: 'Electronics Regulations',
            requirements: [
                'Voltage specification',
                'Wattage specification',
                'Safety warnings',
                'E-waste management'
            ],
            status: 'required'
        });
    }

    // Toys
    if (category.includes('toy')) {
        compliance.required.push({
            body: 'Toy Safety',
            requirements: [
                'Age restriction label',
                'Small parts warning',
                'Non-toxic certification',
                'ASTM/ISO standards'
            ],
            status: 'required'
        });
    }

    // Textiles
    if (category.includes('clothing') || category.includes('textile')) {
        compliance.required.push({
            body: 'Textile Regulations',
            requirements: [
                'Fabric composition label',
                'Care instructions',
                'Size chart',
                'Country of origin'
            ],
            status: 'required'
        });
    }

    // Cosmetics
    if (category.includes('beauty') || category.includes('cosmetic')) {
        compliance.required.push({
            body: 'Cosmetics Regulations',
            requirements: [
                'Ingredients list',
                'Net quantity',
                'Manufacturing date',
                'Shelf life',
                'Batch number'
            ],
            status: 'required'
        });
    }
}

/**
 * Get BIS standard for category
 */
function getBISStandard(category) {
    const standards = {
        'electronics': 'IS 13252 (IT equipment)',
        'electrical': 'IS 302 (Safety of household appliances)',
        'toy': 'IS 9873 (Toy safety)',
        'cement': 'IS 269 (Ordinary Portland cement)',
        'steel': 'IS 2062 (Steel for general structural purposes)',
        'battery': 'IS 16046 (Battery safety)',
        'solar': 'IS 14286 (Solar photovoltaic modules)',
        'medical': 'IS 13450 (Medical devices)'
    };

    for (const [key, value] of Object.entries(standards)) {
        if (category.toLowerCase().includes(key)) {
            return value;
        }
    }

    return 'Contact BIS for applicable standard';
}

/**
 * Get requirements by category
 */
exports.getRequirements = async (req, res) => {
    try {
        const { category } = req.params;

        const requirements = {
            'Electronics': [
                'BIS certification',
                'RoHS compliance',
                'Warranty card',
                'User manual',
                'Safety instructions',
                'Power specifications'
            ],
            'Food': [
                'FSSAI license',
                'Vegetarian/Non-veg logo',
                'Nutrition facts',
                'Ingredients list',
                'Manufacturing date',
                'Best before date',
                'Batch number',
                'MRP'
            ],
            'Toys': [
                'BIS certification',
                'Age grading',
                'Small parts warning',
                'Safety standards',
                'Non-toxic materials'
            ],
            'Fashion': [
                'Fabric composition',
                'Care instructions',
                'Size chart',
                'Country of origin',
                'MRP'
            ],
            'Beauty': [
                'Ingredients list',
                'Net quantity',
                'Manufacturing date',
                'Shelf life',
                'Batch number',
                'MRP'
            ]
        };

        res.json({
            success: true,
            data: requirements[category] || []
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Verify BIS certification
 */
exports.verifyBIS = async (req, res) => {
    try {
        const { licenseNumber, productType } = req.body;

        // Simulate BIS verification
        // In production, call actual BIS API
        const isValid = licenseNumber && licenseNumber.length > 5;

        res.json({
            success: true,
            data: {
                verified: isValid,
                licenseNumber: licenseNumber,
                validUntil: isValid ? '2025-12-31' : null,
                message: isValid ? 'BIS certification verified' : 'Invalid BIS license'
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
 * Verify FSSAI certification
 */
exports.verifyFSSAI = async (req, res) => {
    try {
        const { licenseNumber } = req.body;

        // Simulate FSSAI verification
        const isValid = licenseNumber && licenseNumber.length === 14;

        res.json({
            success: true,
            data: {
                verified: isValid,
                licenseNumber: licenseNumber,
                validUntil: isValid ? '2025-12-31' : null,
                message: isValid ? 'FSSAI license verified' : 'Invalid FSSAI license'
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};