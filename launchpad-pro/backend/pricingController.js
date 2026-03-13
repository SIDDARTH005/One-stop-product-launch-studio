const axios = require('axios');
const cheerio = require('cheerio');
const Product = require('../models/Product');
const { scrapeAmazon, scrapeFlipkart } = require('../services/scraperService');

/**
 * Suggest pricing based on market analysis
 */
exports.suggestPricing = async (req, res) => {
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

        // Scrape competitor prices from multiple marketplaces
        const competitors = await scrapeCompetitorPrices(product.name, product.category);

        // Calculate pricing strategy
        const pricing = calculatePricingStrategy(product, competitors);

        // Calculate profit margins
        const profitAnalysis = calculateProfitMargins(pricing, product);

        // Generate recommendations
        const recommendations = generatePricingRecommendations(pricing, profitAnalysis);

        // Save to product
        product.pricing = {
            ...pricing,
            profitAnalysis,
            recommendations,
            competitors: competitors.slice(0, 10),
            analyzedAt: new Date()
        };
        await product.save();

        res.json({
            success: true,
            data: {
                pricing,
                profitAnalysis,
                recommendations,
                competitors: competitors.slice(0, 5)
            }
        });

    } catch (error) {
        console.error('Pricing suggestion error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Scrape competitor prices from various marketplaces
 */
async function scrapeCompetitorPrices(productName, category) {
    const competitors = [];
    const searchTerm = encodeURIComponent(productName);

    try {
        // Scrape Amazon
        const amazonProducts = await scrapeAmazon(searchTerm);
        competitors.push(...amazonProducts);

        // Scrape Flipkart
        const flipkartProducts = await scrapeFlipkart(searchTerm);
        competitors.push(...flipkartProducts);

        // If no results, return mock data
        if (competitors.length === 0) {
            return getMockCompetitorData(productName, category);
        }

        return competitors;

    } catch (error) {
        console.error('Scraping error:', error);
        return getMockCompetitorData(productName, category);
    }
}

/**
 * Get mock competitor data for demo
 */
function getMockCompetitorData(productName, category) {
    const basePrice = getBasePriceByCategory(category);
    
    return [
        {
            marketplace: 'Amazon',
            title: `${productName} - Premium Quality`,
            price: basePrice,
            rating: 4.5,
            reviews: 1234,
            seller: 'XYZ Retail',
            url: 'https://amazon.in/dp/123',
            inStock: true,
            delivery: 'Free delivery',
            prime: true
        },
        {
            marketplace: 'Amazon',
            title: `${productName} - Economy Version`,
            price: Math.round(basePrice * 0.8),
            rating: 4.0,
            reviews: 856,
            seller: 'ABC Stores',
            url: 'https://amazon.in/dp/456',
            inStock: true,
            delivery: '₹40 delivery',
            prime: false
        },
        {
            marketplace: 'Flipkart',
            title: `${productName} - Best Seller`,
            price: Math.round(basePrice * 0.9),
            rating: 4.3,
            reviews: 2341,
            seller: 'RetailNet',
            url: 'https://flipkart.com/p/789',
            inStock: true,
            delivery: 'Free delivery',
            assured: true
        },
        {
            marketplace: 'Flipkart',
            title: `${productName} - Value Pack`,
            price: Math.round(basePrice * 1.1),
            rating: 4.2,
            reviews: 567,
            seller: 'MegaStore',
            url: 'https://flipkart.com/p/101',
            inStock: true,
            delivery: '₹30 delivery',
            assured: false
        },
        {
            marketplace: 'Meesho',
            title: `${productName} - Wholesale Price`,
            price: Math.round(basePrice * 0.7),
            rating: 3.8,
            reviews: 234,
            seller: 'Local Seller',
            url: 'https://meesho.com/p/112',
            inStock: true,
            delivery: '₹50 delivery'
        }
    ];
}

/**
 * Get base price by product category
 */
function getBasePriceByCategory(category) {
    const priceRanges = {
        'electronics': 5000,
        'fashion': 1500,
        'home': 2000,
        'beauty': 800,
        'toys': 1000,
        'sports': 2500,
        'automotive': 3000,
        'books': 500,
        'food': 400,
        'default': 1000
    };

    for (const [key, value] of Object.entries(priceRanges)) {
        if (category?.toLowerCase().includes(key)) {
            return value;
        }
    }
    return priceRanges.default;
}

/**
 * Calculate pricing strategy
 */
function calculatePricingStrategy(product, competitors) {
    // Extract valid prices
    const prices = competitors
        .map(c => c.price)
        .filter(p => p && p > 0);

    if (prices.length === 0) {
        return getDefaultPricing(product);
    }

    // Calculate statistics
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const medianPrice = calculateMedian(prices);
    const modePrice = calculateMode(prices);

    // Calculate price distribution
    const distribution = calculatePriceDistribution(prices);

    // Determine product quality score (0-10)
    const qualityScore = calculateQualityScore(product);

    // Calculate suggested price based on quality
    let suggested;
    let strategy;
    let confidence;

    if (qualityScore >= 8) {
        // Premium product - price above average
        suggested = Math.round(avgPrice * 1.15);
        strategy = 'premium';
        confidence = 'high';
    } else if (qualityScore >= 5) {
        // Standard product - price around average
        suggested = Math.round(avgPrice);
        strategy = 'competitive';
        confidence = 'high';
    } else if (qualityScore >= 3) {
        // Budget product - price below average
        suggested = Math.round(avgPrice * 0.85);
        strategy = 'penetration';
        confidence = 'medium';
    } else {
        // Clearance product - price at minimum
        suggested = minPrice;
        strategy = 'clearance';
        confidence = 'low';
    }

    // Ensure price is within reasonable range
    suggested = Math.max(minPrice * 0.8, Math.min(maxPrice * 1.2, suggested));

    return {
        suggested,
        min: minPrice,
        max: maxPrice,
        avg: Math.round(avgPrice),
        median: Math.round(medianPrice),
        mode: Math.round(modePrice),
        distribution,
        qualityScore,
        strategy,
        confidence,
        competitorsAnalyzed: prices.length,
        timestamp: new Date().toISOString()
    };
}

/**
 * Calculate median price
 */
function calculateMedian(prices) {
    const sorted = [...prices].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    } else {
        return sorted[mid];
    }
}

/**
 * Calculate mode price
 */
function calculateMode(prices) {
    const frequency = {};
    let maxFreq = 0;
    let mode = prices[0];

    for (const price of prices) {
        frequency[price] = (frequency[price] || 0) + 1;
        if (frequency[price] > maxFreq) {
            maxFreq = frequency[price];
            mode = price;
        }
    }

    return mode;
}

/**
 * Calculate price distribution
 */
function calculatePriceDistribution(prices) {
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min;
    const segmentSize = range / 4;

    const segments = [
        { range: 'budget', min: min, max: min + segmentSize, count: 0 },
        { range: 'economy', min: min + segmentSize, max: min + segmentSize * 2, count: 0 },
        { range: 'standard', min: min + segmentSize * 2, max: min + segmentSize * 3, count: 0 },
        { range: 'premium', min: min + segmentSize * 3, max: max, count: 0 }
    ];

    for (const price of prices) {
        for (const segment of segments) {
            if (price >= segment.min && price <= segment.max) {
                segment.count++;
                break;
            }
        }
    }

    return segments;
}

/**
 * Calculate quality score based on product features
 */
function calculateQualityScore(product) {
    let score = 5; // Base score

    // Add points for features
    if (product.features) {
        score += Math.min(product.features.length, 5);
    }

    // Add points for material quality
    if (product.material) {
        const premiumMaterials = ['leather', 'wood', 'metal', 'glass', 'ceramic', 'silk', 'wool'];
        if (premiumMaterials.some(m => product.material.toLowerCase().includes(m))) {
            score += 2;
        }
    }

    // Add points for brand
    if (product.brand && product.brand !== 'Unknown' && product.brand !== 'Generic') {
        score += 1;
    }

    // Add points for condition
    if (product.condition === 'new') {
        score += 1;
    }

    // Normalize to 0-10
    return Math.min(10, Math.max(0, score));
}

/**
 * Get default pricing when no competitors found
 */
function getDefaultPricing(product) {
    const basePrice = getBasePriceByCategory(product.category);
    
    return {
        suggested: basePrice,
        min: Math.round(basePrice * 0.7),
        max: Math.round(basePrice * 1.3),
        avg: basePrice,
        median: basePrice,
        mode: basePrice,
        distribution: [],
        qualityScore: 5,
        strategy: 'estimated',
        confidence: 'low',
        competitorsAnalyzed: 0,
        timestamp: new Date().toISOString()
    };
}

/**
 * Calculate profit margins
 */
function calculateProfitMargins(pricing, product) {
    // Estimate costs
    const manufacturingCost = estimateManufacturingCost(product);
    const shippingCost = estimateShippingCost(product);
    const packagingCost = estimatePackagingCost(product);
    const marketplaceFees = calculateMarketplaceFees(pricing.suggested);
    const gstRate = 0.18; // 18% GST
    const gst = pricing.suggested * gstRate;
    
    const totalCost = manufacturingCost + shippingCost + packagingCost + marketplaceFees;
    const profitBeforeTax = pricing.suggested - totalCost;
    const profitAfterTax = profitBeforeTax - gst;
    
    const marginPercentage = (profitAfterTax / pricing.suggested) * 100;

    return {
        costBreakdown: {
            manufacturing: Math.round(manufacturingCost),
            shipping: Math.round(shippingCost),
            packaging: Math.round(packagingCost),
            marketplaceFees: Math.round(marketplaceFees),
            gst: Math.round(gst)
        },
        totalCost: Math.round(totalCost + gst),
        profitBeforeTax: Math.round(profitBeforeTax),
        profitAfterTax: Math.round(profitAfterTax),
        marginPercentage: Math.round(marginPercentage * 10) / 10,
        breakEvenUnits: Math.ceil(totalCost / profitAfterTax),
        roi: Math.round((profitAfterTax / totalCost) * 100)
    };
}

/**
 * Estimate manufacturing cost
 */
function estimateManufacturingCost(product) {
    const baseCost = getBasePriceByCategory(product.category) * 0.3; // 30% of base price
    
    // Adjust based on material
    const materialMultiplier = {
        'wood': 1.2,
        'metal': 1.5,
        'plastic': 0.8,
        'glass': 1.3,
        'ceramic': 1.1,
        'fabric': 0.9,
        'leather': 2.0,
        'paper': 0.5,
        'default': 1.0
    };

    let multiplier = materialMultiplier.default;
    if (product.material) {
        for (const [material, mult] of Object.entries(materialMultiplier)) {
            if (product.material.toLowerCase().includes(material)) {
                multiplier = mult;
                break;
            }
        }
    }

    return baseCost * multiplier;
}

/**
 * Estimate shipping cost based on dimensions and weight
 */
function estimateShippingCost(product) {
    const dimensions = product.dimensions || {};
    const weight = dimensions.weight_g || 500; // Default 500g
    
    // Calculate volumetric weight (in kg)
    const length = dimensions.length_cm || 20;
    const width = dimensions.width_cm || 15;
    const height = dimensions.height_cm || 10;
    const volumetricWeight = (length * width * height) / 5000; // Standard formula
    
    const actualWeight = weight / 1000; // Convert to kg
    const billableWeight = Math.max(actualWeight, volumetricWeight);
    
    // Shipping rates (simplified)
    if (billableWeight <= 0.5) return 40;
    if (billableWeight <= 1) return 60;
    if (billableWeight <= 2) return 80;
    if (billableWeight <= 5) return 120;
    if (billableWeight <= 10) return 200;
    return 300;
}

/**
 * Estimate packaging cost
 */
function estimatePackagingCost(product) {
    const dimensions = product.dimensions || {};
    const volume = (dimensions.length_cm || 20) * 
                   (dimensions.width_cm || 15) * 
                   (dimensions.height_cm || 10);
    
    if (volume < 1000) return 10; // Small box
    if (volume < 5000) return 20; // Medium box
    if (volume < 10000) return 30; // Large box
    return 50; // Extra large
}

/**
 * Calculate marketplace fees
 */
function calculateMarketplaceFees(price) {
    // Platform fee (approx 15-20%)
    const platformFee = price * 0.15;
    
    // Payment processing fee (2%)
    const paymentFee = price * 0.02;
    
    // Collection fee (fixed)
    const collectionFee = 10;
    
    // Shipping fee (if marketplace handles)
    const shippingFee = price * 0.05;
    
    return platformFee + paymentFee + collectionFee + shippingFee;
}

/**
 * Generate pricing recommendations
 */
function generatePricingRecommendations(pricing, profitAnalysis) {
    const recommendations = [];

    // Strategy-based recommendations
    switch(pricing.strategy) {
        case 'premium':
            recommendations.push({
                type: 'strategy',
                title: 'Premium Pricing Strategy',
                description: 'Position as high-quality product with premium features',
                action: 'Highlight unique features, superior materials, and craftsmanship in listing'
            });
            recommendations.push({
                type: 'marketing',
                title: 'Bundle Opportunities',
                description: 'Create premium bundles with accessories',
                action: 'Offer product bundles at 10-15% discount to increase average order value'
            });
            break;
            
        case 'competitive':
            recommendations.push({
                type: 'strategy',
                title: 'Competitive Pricing Strategy',
                description: 'Match market leaders while highlighting value',
                action: 'Focus on customer service, faster delivery, and guarantees'
            });
            recommendations.push({
                type: 'promotion',
                title: 'Introductory Offer',
                description: 'Start with 5-10% discount to gain traction',
                action: 'Run limited-time launch discount to build reviews'
            });
            break;
            
        case 'penetration':
            recommendations.push({
                type: 'strategy',
                title: 'Market Penetration Strategy',
                description: 'Lower prices to gain market share quickly',
                action: 'Aggressive pricing for first 3 months to build customer base'
            });
            recommendations.push({
                type: 'volume',
                title: 'Volume Discounts',
                description: 'Encourage bulk purchases',
                action: 'Offer tiered discounts: 5% off on 2+ units, 10% off on 5+ units'
            });
            break;
            
        case 'clearance':
            recommendations.push({
                type: 'strategy',
                title: 'Clearance Strategy',
                description: 'Quick inventory turnover',
                action: 'Highlight limited stock and time-sensitive deals'
            });
            break;
    }

    // Margin-based recommendations
    if (profitAnalysis.marginPercentage < 10) {
        recommendations.push({
            type: 'warning',
            title: 'Low Margin Alert',
            description: 'Current margin is below healthy levels',
            action: 'Review costs: negotiate with suppliers, optimize packaging, reduce shipping'
        });
    } else if (profitAnalysis.marginPercentage > 40) {
        recommendations.push({
            type: 'opportunity',
            title: 'High Margin Opportunity',
            description: 'Room for competitive pricing or increased profits',
            action: 'Consider small discount to boost sales volume while maintaining good margins'
        });
    }

    // Seasonal recommendations
    const currentMonth = new Date().getMonth();
    if (currentMonth === 10 || currentMonth === 11) { // Nov-Dec
        recommendations.push({
            type: 'seasonal',
            title: 'Holiday Season Opportunity',
            description: 'Peak shopping season approaching',
            action: 'Increase prices by 5-10% for holiday demand, create gift bundles'
        });
    } else if (currentMonth === 0 || currentMonth === 1) { // Jan-Feb
        recommendations.push({
            type: 'seasonal',
            title: 'Post-Holiday Period',
            description: 'Lower demand after holidays',
            action: 'Consider 10-15% discounts to maintain sales velocity'
        });
    }

    // Competitive recommendations
    if (pricing.suggested > pricing.avg * 1.2) {
        recommendations.push({
            type: 'competitive',
            title: 'Price Above Market',
            description: 'Your price is significantly above average',
            action: 'Justify premium with enhanced features, better service, or warranty'
        });
    } else if (pricing.suggested < pricing.avg * 0.8) {
        recommendations.push({
            type: 'competitive',
            title: 'Price Below Market',
            description: 'Your price is below market average',
            action: 'Consider gradual price increase while building reviews'
        });
    }

    // Dynamic pricing recommendation
    recommendations.push({
        type: 'dynamic',
        title: 'Dynamic Pricing Strategy',
        description: 'Adjust prices based on demand and competition',
        action: 'Monitor competitor prices weekly and adjust within ₹50-100 range'
    });

    return recommendations;
}

/**
 * Analyze competitor pricing
 */
exports.analyzeCompetitors = async (req, res) => {
    try {
        const { productName, category } = req.body;

        if (!productName) {
            return res.status(400).json({
                success: false,
                error: 'Product name is required'
            });
        }

        const competitors = await scrapeCompetitorPrices(productName, category);

        // Analyze competitor strengths and weaknesses
        const analysis = {
            totalCompetitors: competitors.length,
            averagePrice: 0,
            priceRange: { min: 0, max: 0 },
            topRated: [],
            bestValue: [],
            marketLeaders: []
        };

        if (competitors.length > 0) {
            const prices = competitors.map(c => c.price);
            analysis.averagePrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
            analysis.priceRange = {
                min: Math.min(...prices),
                max: Math.max(...prices)
            };

            // Top rated products
            analysis.topRated = competitors
                .filter(c => c.rating)
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 3);

            // Best value (price to rating ratio)
            analysis.bestValue = competitors
                .filter(c => c.rating && c.rating >= 4)
                .sort((a, b) => (a.price / a.rating) - (b.price / b.rating))
                .slice(0, 3);

            // Market leaders (by reviews)
            analysis.marketLeaders = competitors
                .filter(c => c.reviews)
                .sort((a, b) => b.reviews - a.reviews)
                .slice(0, 3);
        }

        res.json({
            success: true,
            data: {
                competitors: competitors.slice(0, 20),
                analysis
            }
        });

    } catch (error) {
        console.error('Competitor analysis error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get pricing trends for category
 */
exports.getTrends = async (req, res) => {
    try {
        const { category } = req.params;

        // Generate trend data based on category
        const trends = generateTrendData(category);

        res.json({
            success: true,
            data: trends
        });

    } catch (error) {
        console.error('Trend analysis error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Generate trend data for category
 */
function generateTrendData(category) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    // Generate seasonal patterns based on category
    let basePrice = getBasePriceByCategory(category);
    let seasonalFactors = [];

    switch(category?.toLowerCase()) {
        case 'electronics':
            // New releases in Sep-Oct, discounts in Nov-Dec
            seasonalFactors = [1.0, 1.0, 1.0, 0.95, 0.95, 0.9, 0.9, 0.95, 1.1, 1.2, 1.3, 1.25];
            break;
        case 'fashion':
            // Seasonal fashion changes
            seasonalFactors = [0.8, 0.8, 0.9, 1.1, 1.2, 1.2, 1.1, 1.0, 1.0, 1.1, 1.2, 1.1];
            break;
        case 'home':
            // Home items steady with peaks in festive season
            seasonalFactors = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.1, 1.2, 1.3, 1.3, 1.2];
            break;
        default:
            // Default pattern
            seasonalFactors = Array(12).fill(1.0);
    }

    // Generate last 12 months of data
    const historical = [];
    for (let i = 11; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        historical.push({
            month: months[monthIndex],
            price: Math.round(basePrice * seasonalFactors[monthIndex] * (0.9 + Math.random() * 0.2))
        });
    }

    // Generate forecast for next 3 months
    const forecast = [];
    for (let i = 1; i <= 3; i++) {
        const monthIndex = (currentMonth + i) % 12;
        forecast.push({
            month: months[monthIndex],
            predictedPrice: Math.round(basePrice * seasonalFactors[monthIndex] * 1.1),
            confidence: 0.9 - (i * 0.1)
        });
    }

    // Price distribution
    const distribution = {
        budget: Math.round(basePrice * 0.6),
        economy: Math.round(basePrice * 0.8),
        standard: basePrice,
        premium: Math.round(basePrice * 1.3),
        luxury: Math.round(basePrice * 2.0)
    };

    return {
        category,
        basePrice,
        historical,
        forecast,
        distribution,
        insights: generateInsights(category, historical, forecast)
    };
}

/**
 * Generate insights from trend data
 */
function generateInsights(category, historical, forecast) {
    const insights = [];

    // Calculate trend
    const prices = historical.map(h => h.price);
    const firstPrice = prices[0];
    const lastPrice = prices[prices.length - 1];
    const priceChange = ((lastPrice - firstPrice) / firstPrice) * 100;

    if (priceChange > 10) {
        insights.push(`Prices have increased by ${Math.round(priceChange)}% over the last year`);
    } else if (priceChange < -10) {
        insights.push(`Prices have decreased by ${Math.round(Math.abs(priceChange))}% over the last year`);
    } else {
        insights.push('Prices have remained relatively stable over the last year');
    }

    // Seasonal insights
    const currentMonth = new Date().getMonth();
    if (currentMonth === 10 || currentMonth === 11) {
        insights.push('Peak season approaching - consider increasing inventory');
    } else if (currentMonth === 0 || currentMonth === 1) {
        insights.push('Post-holiday discounts available - good time to stock up');
    }

    // Category-specific insights
    switch(category?.toLowerCase()) {
        case 'electronics':
            insights.push('New model releases in Q3 typically lower prices of previous versions');
            break;
        case 'fashion':
            insights.push('End of season sales in Jan-Feb and Jul-Aug offer best deals');
            break;
        case 'home':
            insights.push('Festive season (Oct-Dec) sees highest demand and prices');
            break;
    }

    // Forecast insights
    const avgForecast = forecast.reduce((sum, f) => sum + f.predictedPrice, 0) / forecast.length;
    if (avgForecast > lastPrice) {
        insights.push(`Prices expected to rise in coming months - good time to buy now`);
    } else {
        insights.push(`Prices expected to drop in coming months - consider waiting`);
    }

    return insights;
}

/**
 * Calculate profit calculator
 */
exports.calculateProfit = async (req, res) => {
    try {
        const {
            sellingPrice,
            manufacturingCost,
            shippingCost,
            packagingCost,
            marketplaceFee,
            gstRate = 18,
            quantity = 1
        } = req.body;

        // Validate inputs
        if (!sellingPrice || !manufacturingCost) {
            return res.status(400).json({
                success: false,
                error: 'Selling price and manufacturing cost are required'
            });
        }

        // Calculate costs
        const totalManufacturing = manufacturingCost * quantity;
        const totalShipping = (shippingCost || 0) * quantity;
        const totalPackaging = (packagingCost || 0) * quantity;
        const totalMarketplaceFee = (marketplaceFee || sellingPrice * 0.15) * quantity;
        
        const subtotal = totalManufacturing + totalShipping + totalPackaging + totalMarketplaceFee;
        
        // Calculate GST
        const gstAmount = (sellingPrice * quantity * gstRate) / 100;
        const totalCost = subtotal + gstAmount;
        
        // Calculate revenue and profit
        const revenue = sellingPrice * quantity;
        const profit = revenue - totalCost;
        const margin = (profit / revenue) * 100;

        // Break-even analysis
        const breakEvenUnits = Math.ceil(totalManufacturing / (sellingPrice - (totalShipping + totalPackaging + totalMarketplaceFee + (sellingPrice * gstRate / 100))));

        // ROI calculation
        const roi = (profit / totalManufacturing) * 100;

        res.json({
            success: true,
            data: {
                input: {
                    sellingPrice,
                    manufacturingCost,
                    shippingCost: shippingCost || 0,
                    packagingCost: packagingCost || 0,
                    marketplaceFee: marketplaceFee || sellingPrice * 0.15,
                    gstRate,
                    quantity
                },
                breakdown: {
                    manufacturing: Math.round(totalManufacturing),
                    shipping: Math.round(totalShipping),
                    packaging: Math.round(totalPackaging),
                    marketplaceFees: Math.round(totalMarketplaceFee),
                    gst: Math.round(gstAmount),
                    totalCost: Math.round(totalCost)
                },
                revenue: Math.round(revenue),
                profit: Math.round(profit),
                margin: Math.round(margin * 10) / 10,
                roi: Math.round(roi * 10) / 10,
                breakEvenUnits,
                recommendations: generateProfitRecommendations(margin, roi, breakEvenUnits)
            }
        });

    } catch (error) {
        console.error('Profit calculation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Generate profit recommendations
 */
function generateProfitRecommendations(margin, roi, breakEvenUnits) {
    const recommendations = [];

    if (margin < 10) {
        recommendations.push({
            type: 'critical',
            message: 'Margin is critically low',
            action: 'Review all costs and consider price increase'
        });
    } else if (margin < 20) {
        recommendations.push({
            type: 'warning',
            message: 'Margin is below target',
            action: 'Look for cost optimization opportunities'
        });
    } else if (margin > 40) {
        recommendations.push({
            type: 'opportunity',
            message: 'Excellent margin',
            action: 'Consider competitive pricing to increase volume'
        });
    }

    if (roi < 20) {
        recommendations.push({
            type: 'warning',
            message: 'ROI is low',
            action: 'Optimize manufacturing costs or increase price'
        });
    } else if (roi > 100) {
        recommendations.push({
            type: 'success',
            message: 'Excellent ROI',
            action: 'Consider scaling production'
        });
    }

    if (breakEvenUnits > 100) {
        recommendations.push({
            type: 'info',
            message: 'High break-even point',
            action: 'Consider reducing fixed costs or increasing price'
        });
    }

    return recommendations;
}

/**
 * Get bulk pricing suggestions
 */
exports.getBulkPricing = async (req, res) => {
    try {
        const { basePrice, quantity } = req.body;

        const tiers = [
            { min: 10, discount: 5 },
            { min: 25, discount: 10 },
            { min: 50, discount: 15 },
            { min: 100, discount: 20 },
            { min: 250, discount: 25 },
            { min: 500, discount: 30 }
        ];

        const bulkPrices = tiers.map(tier => ({
            quantity: tier.min,
            unitPrice: Math.round(basePrice * (1 - tier.discount / 100)),
            totalPrice: Math.round(basePrice * tier.min * (1 - tier.discount / 100)),
            discount: tier.discount,
            savings: Math.round(basePrice * tier.min * tier.discount / 100)
        }));

        res.json({
            success: true,
            data: {
                basePrice,
                bulkPrices,
                recommendedTier: quantity ? 
                    bulkPrices.find(t => t.quantity <= quantity) || bulkPrices[bulkPrices.length - 1] :
                    bulkPrices[2] // Default to 50 units
            }
        });

    } catch (error) {
        console.error('Bulk pricing error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get dynamic pricing based on demand
 */
exports.getDynamicPricing = async (req, res) => {
    try {
        const { productId, currentPrice, salesVelocity, inventoryLevel } = req.body;

        // Calculate dynamic price factors
        let priceMultiplier = 1.0;

        // Demand factor (sales velocity)
        if (salesVelocity > 100) {
            priceMultiplier *= 1.2; // High demand - increase price
        } else if (salesVelocity < 10) {
            priceMultiplier *= 0.9; // Low demand - decrease price
        }

        // Inventory factor
        if (inventoryLevel < 10) {
            priceMultiplier *= 1.15; // Low stock - increase price
        } else if (inventoryLevel > 100) {
            priceMultiplier *= 0.95; // High stock - decrease price
        }

        // Time factor (time of day, day of week)
        const hour = new Date().getHours();
        if (hour >= 20 || hour <= 6) {
            priceMultiplier *= 0.95; // Night discount
        }

        const day = new Date().getDay();
        if (day === 0 || day === 6) {
            priceMultiplier *= 1.05; // Weekend premium
        }

        const suggestedPrice = Math.round(currentPrice * priceMultiplier);

        res.json({
            success: true,
            data: {
                currentPrice,
                suggestedPrice,
                priceMultiplier,
                factors: {
                    demand: salesVelocity > 100 ? 'high' : salesVelocity < 10 ? 'low' : 'normal',
                    inventory: inventoryLevel < 10 ? 'low' : inventoryLevel > 100 ? 'high' : 'normal',
                    timeOfDay: hour >= 20 || hour <= 6 ? 'night' : 'day',
                    dayOfWeek: day === 0 || day === 6 ? 'weekend' : 'weekday'
                },
                recommendation: suggestedPrice > currentPrice ? 
                    'Increase price due to high demand/low inventory' :
                    'Decrease price to boost sales'
            }
        });

    } catch (error) {
        console.error('Dynamic pricing error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};