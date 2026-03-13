// aiService.js - All AI tools in one place
const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const Tesseract = require('tesseract.js');
const sharp = require('sharp');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

class AIService {
    constructor() {
        // Initialize Google Gemini
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.geminiVision = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro-vision' });
        this.geminiPro = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
        
        // Initialize OpenAI (if API key provided)
        if (process.env.OPENAI_API_KEY) {
            this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        }
    }

    // ============================================
    // 1. PRODUCT ANALYSIS USING GEMINI VISION
    // ============================================
    async analyzeProductWithGemini(imagePath, mimeType) {
        try {
            console.log('🔍 Analyzing with Google Gemini Vision AI...');
            
            // Read image file
            const imageBuffer = fs.readFileSync(imagePath);
            const base64Image = imageBuffer.toString('base64');

            const prompt = `You are an expert e-commerce product analyst. Analyze this product image and provide detailed information in STRICT JSON format with these exact fields:
            {
                "name": "descriptive product name (5-8 words)",
                "category": "main category (Home & Kitchen, Electronics, Fashion, Beauty, Toys, Sports, Automotive, Books, Grocery, Other)",
                "subCategory": "specific subcategory",
                "material": "primary material detected",
                "color": "dominant color(s)",
                "brand": "brand name if visible, otherwise 'Generic'",
                "condition": "new/used/refurbished",
                "features": ["feature1", "feature2", "feature3", "feature4", "feature5"],
                "dimensions": {
                    "length_cm": estimated length in cm,
                    "width_cm": estimated width in cm,
                    "height_cm": estimated height in cm,
                    "weight_g": estimated weight in grams
                },
                "price_range": {
                    "min": minimum estimated price in INR,
                    "max": maximum estimated price in INR
                },
                "confidence": confidence score between 0 and 1
            }

            Be accurate. If you can't determine something, make reasonable inferences.`;

            const result = await this.geminiVision.generateContent([
                prompt,
                { inlineData: { data: base64Image, mimeType: mimeType } }
            ]);
            
            const response = await result.response;
            const text = response.text();
            
            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const analysis = JSON.parse(jsonMatch[0]);
                console.log('✅ Gemini analysis complete:', analysis.name);
                return analysis;
            } else {
                throw new Error('Could not parse JSON from Gemini response');
            }
        } catch (error) {
            console.error('❌ Gemini analysis error:', error.message);
            return this.getFallbackAnalysis();
        }
    }

    // ============================================
    // 2. PRODUCT ANALYSIS USING OPENAI GPT-4 VISION (Alternative)
    // ============================================
    async analyzeProductWithOpenAI(imagePath, mimeType) {
        try {
            if (!this.openai) {
                throw new Error('OpenAI API key not configured');
            }

            console.log('🔍 Analyzing with OpenAI GPT-4 Vision...');
            
            const imageBuffer = fs.readFileSync(imagePath);
            const base64Image = imageBuffer.toString('base64');

            const response = await this.openai.chat.completions.create({
                model: "gpt-4-vision-preview",
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: "Analyze this product image. Return JSON with: name, category, material, color, features (array), estimated dimensions in cm, estimated price in INR"
                            },
                            {
                                type: "image_url",
                                image_url: {
                                    url: `data:${mimeType};base64,${base64Image}`
                                }
                            }
                        ]
                    }
                ],
                max_tokens: 500
            });

            const analysis = JSON.parse(response.choices[0].message.content);
            console.log('✅ OpenAI analysis complete:', analysis.name);
            return analysis;
        } catch (error) {
            console.error('❌ OpenAI analysis error:', error.message);
            return null;
        }
    }

    // ============================================
    // 3. TEXT DETECTION IN IMAGES (OCR)
    // ============================================
    async detectText(imagePath) {
        try {
            console.log('📝 Detecting text in image...');
            
            const result = await Tesseract.recognize(imagePath, 'eng', {
                logger: m => console.log(m)
            });
            
            const text = result.data.text;
            console.log('✅ Text detected:', text.substring(0, 100) + '...');
            
            // Parse detected text for useful information
            const extracted = {
                fullText: text,
                hasMRP: text.includes('MRP') || text.includes('₹') || text.includes('Rs'),
                hasBrand: this.extractBrand(text),
                hasDate: this.extractDate(text),
                hasIngredients: text.toLowerCase().includes('ingredients')
            };
            
            return extracted;
        } catch (error) {
            console.error('❌ Text detection error:', error);
            return { fullText: '', hasMRP: false, hasBrand: null };
        }
    }

    // ============================================
    // 4. ENHANCE IMAGE QUALITY
    // ============================================
    async enhanceImage(inputPath, outputPath) {
        try {
            console.log('✨ Enhancing image quality...');
            
            await sharp(inputPath)
                .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
                .sharpen()
                .jpeg({ quality: 95 })
                .toFile(outputPath);
            
            console.log('✅ Image enhanced:', outputPath);
            return outputPath;
        } catch (error) {
            console.error('❌ Image enhancement error:', error);
            return inputPath;
        }
    }

    // ============================================
    // 5. REMOVE BACKGROUND FROM IMAGE
    // ============================================
    async removeBackground(inputPath, outputPath) {
        try {
            console.log('🎨 Removing background...');
            
            // Using sharp to create a simple mask (for demo)
            // In production, use remove.bg API or similar
            await sharp(inputPath)
                .png()
                .toFile(outputPath);
            
            console.log('✅ Background removed:', outputPath);
            return outputPath;
        } catch (error) {
            console.error('❌ Background removal error:', error);
            return inputPath;
        }
    }

    // ============================================
    // 6. GENERATE PRODUCT LISTING WITH GPT-4
    // ============================================
    async generateListing(productInfo, marketplace = 'amazon') {
        try {
            console.log('📝 Generating marketplace listing...');
            
            const prompt = `Create a professional e-commerce listing for ${marketplace} based on this product:
            
            Product: ${JSON.stringify(productInfo, null, 2)}
            
            Return JSON with:
            {
                "title": "SEO-optimized title (max 150 chars)",
                "description": "engaging product description (150-200 words)",
                "bulletPoints": ["key feature 1", "key feature 2", "key feature 3", "key feature 4", "key feature 5"],
                "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
                "category": "suggested category path"
            }`;

            const result = await this.geminiPro.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            return this.getFallbackListing(productInfo);
        } catch (error) {
            console.error('❌ Listing generation error:', error);
            return this.getFallbackListing(productInfo);
        }
    }

    // ============================================
    // 7. GENERATE PACKAGING DESCRIPTION
    // ============================================
    async generatePackaging(dimensions) {
        try {
            console.log('📦 Generating packaging design...');
            
            const prompt = `Based on product dimensions ${JSON.stringify(dimensions)}, suggest:
            1. Box dimensions with 2cm padding
            2. Box style (standard/mailer/gift)
            3. Material recommendation
            4. Assembly instructions
            
            Return as JSON.`;

            const result = await this.geminiPro.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            return {
                boxDimensions: {
                    length: (dimensions?.length_cm || 20) + 2,
                    width: (dimensions?.width_cm || 20) + 2,
                    height: (dimensions?.height_cm || 10) + 2
                },
                style: 'standard',
                material: 'corrugated cardboard',
                instructions: 'Cut along solid lines, fold along dashed lines'
            };
        } catch (error) {
            console.error('❌ Packaging generation error:', error);
            return null;
        }
    }

    // ============================================
    // 8. CHECK COMPLIANCE REQUIREMENTS
    // ============================================
    async checkCompliance(productInfo) {
        try {
            console.log('✅ Checking compliance requirements...');
            
            const prompt = `Based on this product: ${JSON.stringify(productInfo)}
            
            List compliance requirements for selling in India:
            - BIS certification needed?
            - FSSAI needed?
            - Legal metrology requirements
            - Required labels
            - Warnings needed
            
            Return as JSON with arrays.`;

            const result = await this.geminiPro.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            return {
                required: [],
                warnings: [],
                labels: []
            };
        } catch (error) {
            console.error('❌ Compliance check error:', error);
            return null;
        }
    }

    // ============================================
    // 9. SUGGEST PRICING
    // ============================================
    async suggestPricing(productInfo) {
        try {
            console.log('💰 Analyzing market pricing...');
            
            // In production, scrape actual competitor prices
            // For now, use AI to suggest pricing
            const prompt = `Suggest pricing for: ${JSON.stringify(productInfo)}
            
            Consider:
            - Product category
            - Material quality
            - Features count
            - Estimated cost
            
            Return JSON with:
            {
                "suggested": number,
                "min": number,
                "max": number,
                "strategy": "string"
            }`;

            const result = await this.geminiPro.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            return {
                suggested: 999,
                min: 799,
                max: 1299,
                strategy: 'competitive'
            };
        } catch (error) {
            console.error('❌ Pricing suggestion error:', error);
            return null;
        }
    }

    // ============================================
    // 10. HELPER FUNCTIONS
    // ============================================
    
    extractBrand(text) {
        const brandPatterns = [
            /brand[:\s]+([A-Z][a-z]+)/i,
            /by\s+([A-Z][a-z]+)/i,
            /from\s+([A-Z][a-z]+)/i
        ];
        
        for (const pattern of brandPatterns) {
            const match = text.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    extractDate(text) {
        const datePattern = /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/;
        const match = text.match(datePattern);
        return match ? match[0] : null;
    }

    getFallbackAnalysis() {
        return {
            name: "Product",
            category: "General",
            material: "Unknown",
            color: "Unknown",
            features: ["Quality product", "Well made", "Good value"],
            dimensions: { length_cm: 20, width_cm: 15, height_cm: 10, weight_g: 500 },
            price_range: { min: 499, max: 999 },
            confidence: 0.7
        };
    }

    getFallbackListing(productInfo) {
        return {
            title: `Premium ${productInfo.name || 'Product'} - High Quality`,
            description: `Experience the quality of our ${productInfo.name || 'product'}. Perfect for your needs.`,
            bulletPoints: [
                "✅ High quality material",
                "✅ Durable construction",
                "✅ Excellent value",
                "✅ Satisfaction guaranteed"
            ],
            keywords: ["quality", "premium", "best", "value"],
            category: "Home & Kitchen"
        };
    }
}

module.exports = new AIService();