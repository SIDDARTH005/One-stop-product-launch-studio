const OpenAI = require('openai');

class OpenAIService {
    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
    }

    /**
     * Generate product images using DALL-E 3
     */
    async generateImages(productInfo, style = 'professional', count = 4) {
        try {
            const prompts = this.generateImagePrompts(productInfo, style);
            const images = [];

            for (let i = 0; i < Math.min(count, prompts.length); i++) {
                const response = await this.openai.images.generate({
                    model: "dall-e-3",
                    prompt: prompts[i],
                    n: 1,
                    size: "1024x1024",
                    quality: "hd",
                    style: "vivid"
                });

                images.push({
                    url: response.data[0].url,
                    prompt: prompts[i],
                    angle: this.getAngleFromPrompt(prompts[i])
                });
            }

            return images;
        } catch (error) {
            console.error('DALL-E generation error:', error);
            throw error;
        }
    }

    /**
     * Generate image prompts based on product info
     */
    generateImagePrompts(productInfo, style) {
        const basePrompt = `${productInfo.name}, ${productInfo.material}, ${productInfo.color}`;
        
        const styleModifiers = {
            professional: 'professional e-commerce photography, studio lighting, white background, 8k, highly detailed',
            lifestyle: 'lifestyle photography, natural lighting, real environment, authentic, candid',
            minimalist: 'minimalist style, clean composition, soft lighting, neutral background',
            creative: 'creative composition, artistic lighting, unique angle, editorial style'
        };

        const angles = [
            'front view',
            'side angle',
            'top-down view',
            'lifestyle shot in use'
        ];

        return angles.map(angle => 
            `${basePrompt}, ${angle}, ${styleModifiers[style] || styleModifiers.professional}`
        );
    }

    /**
     * Get angle from prompt
     */
    getAngleFromPrompt(prompt) {
        if (prompt.includes('front view')) return 'front';
        if (prompt.includes('side angle')) return 'side';
        if (prompt.includes('top-down')) return 'top';
        if (prompt.includes('lifestyle')) return 'lifestyle';
        return 'standard';
    }

    /**
     * Enhance image quality
     */
    async enhanceImage(imageUrl) {
        try {
            const response = await this.openai.images.edit({
                image: imageUrl,
                prompt: "Enhance quality, improve lighting, sharpen details",
                n: 1,
                size: "1024x1024"
            });

            return response.data[0].url;
        } catch (error) {
            console.error('Image enhancement error:', error);
            return imageUrl;
        }
    }

    /**
     * Create image variations
     */
    async createVariations(imageUrl, count = 4) {
        try {
            const response = await this.openai.images.createVariation({
                image: imageUrl,
                n: count,
                size: "1024x1024"
            });

            return response.data.map(img => img.url);
        } catch (error) {
            console.error('Image variation error:', error);
            return [];
        }
    }

    /**
     * Remove background from image
     */
    async removeBackground(imageUrl) {
        try {
            // Note: DALL-E doesn't have direct background removal
            // You'd need a separate service like remove.bg
            // This is a placeholder
            return imageUrl;
        } catch (error) {
            console.error('Background removal error:', error);
            return imageUrl;
        }
    }
}

module.exports = new OpenAIService();