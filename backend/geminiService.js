const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.visionModel = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro-vision' });
        this.textModel = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
    }

    /**
     * Analyze product image
     */
    async analyzeProductImage(base64Image) {
        try {
            const prompt = `You are an expert e-commerce product analyst. Analyze this product image and provide detailed information in JSON format with the following fields:
            {
                "name": "product name (descriptive, 5-10 words)",
                "category": "main category (Home & Kitchen, Electronics, Fashion, Food, Toys, Beauty, Sports, Automotive, Books, Other)",
                "subCategory": "specific subcategory",
                "material": "primary material(s) detected",
                "color": "dominant color(s)",
                "condition": "new/used/refurbished",
                "brand": "brand name if visible, otherwise null",
                "features": ["feature1", "feature2", "feature3", "feature4", "feature5"],
                "style": "product style (modern, traditional, vintage, etc.)",
                "targetAudience": "men/women/kids/unisex",
                "occasion": "suitable occasion if applicable",
                "isHazardous": true/false,
                "requiresAssembly": true/false,
                "batteriesRequired": true/false,
                "warranty": "warranty information if visible"
            }

            Be accurate and descriptive. If certain information is not visible, make reasonable inferences based on the product type.`;

            const imagePart = {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg'
                }
            };

            const result = await this.visionModel.generateContent([prompt, imagePart]);
            const response = await result.response;
            const text = response.text();
            
            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('Could not parse JSON from response');
            }
        } catch (error) {
            console.error('Gemini vision analysis error:', error);
            throw error;
        }
    }

    /**
     * Estimate product dimensions from image
     */
    async estimateDimensions(base64Image) {
        try {
            const prompt = `Analyze this product image and estimate its dimensions. Assume common objects for scale (like a credit card is 8.5cm x 5.4cm, a coin is 2cm diameter). Return dimensions in JSON format:
            {
                "length_cm": estimated length in centimeters,
                "width_cm": estimated width in centimeters,
                "height_cm": estimated height in centimeters,
                "weight_g": estimated weight in grams,
                "unit": "cm",
                "measurementMethod": "visual estimation with reference objects"
            }

            Provide reasonable estimates based on product type. For example, a mug is typically 10cm tall, a phone is 15cm long.`;

            const imagePart = {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg'
                }
            };

            const result = await this.visionModel.generateContent([prompt, imagePart]);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                return this.getDefaultDimensions();
            }
        } catch (error) {
            console.error('Dimension estimation error:', error);
            return this.getDefaultDimensions();
        }
    }

    /**
     * Detect text in image
     */
    async detectText(base64Image) {
        try {
            const prompt = `Extract all text visible in this product image. This could include:
            - Brand names
            - Product labels
            - Packaging text
            - Instructions
            - Warnings
            - Ingredients
            - Manufacturing details
            - MRP/price tags
            
            Return as JSON with:
            {
                "detectedText": ["text1", "text2", ...],
                "brand": "brand name if found",
                "mrp": "price if found",
                "ingredients": "ingredients if found",
                "manufacturingDate": "date if found",
                "expiryDate": "date if found",
                "batchNumber": "batch if found"
            }`;

            const imagePart = {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg'
                }
            };

            const result = await this.visionModel.generateContent([prompt, imagePart]);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                return { detectedText: [] };
            }
        } catch (error) {
            console.error('Text detection error:', error);
            return { detectedText: [] };
        }
    }

    /**
     * Generate product description
     */
    async generateDescription(productInfo) {
        try {
            const prompt = `Create a compelling e-commerce product description based on this information:
            
            Product: ${JSON.stringify(productInfo, null, 2)}
            
            Write a detailed description that:
            1. Highlights key features and benefits
            2. Uses persuasive language
            3. Includes emotional triggers
            4. Addresses customer pain points
            5. Specifies use cases
            6. Includes care instructions
            7. Mentions warranty/satisfaction guarantee
            
            Return as JSON with:
            {
                "shortDescription": "2-3 sentence summary",
                "longDescription": "detailed 200-300 word description",
                "keySellingPoints": ["point1", "point2", "point3", "point4", "point5"],
                "useCases": ["use1", "use2", "use3"],
                "careInstructions": "care instructions",
                "seoKeywords": ["keyword1", "keyword2", "keyword3"]
            }`;

            const result = await this.textModel.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                return this.getDefaultDescription(productInfo);
            }
        } catch (error) {
            console.error('Description generation error:', error);
            return this.getDefaultDescription(productInfo);
        }
    }

    /**
     * Get default dimensions
     */
    getDefaultDimensions() {
        return {
            length_cm: 20,
            width_cm: 15,
            height_cm: 10,
            weight_g: 500,
            unit: 'cm',
            measurementMethod: 'default estimation'
        };
    }

    /**
     * Get default description
     */
    getDefaultDescription(productInfo) {
        return {
            shortDescription: `Premium quality ${productInfo.name || 'product'} for your needs.`,
            longDescription: `Experience the quality of our ${productInfo.name || 'product'}. Made with care and attention to detail, this product is perfect for everyday use.`,
            keySellingPoints: ['High quality', 'Durable', 'Versatile'],
            useCases: ['Home use', 'Office use', 'Gift'],
            careInstructions: 'Clean with soft cloth',
            seoKeywords: ['quality', 'premium', 'durable']
        };
    }
}

module.exports = new GeminiService();