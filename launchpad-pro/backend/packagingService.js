const axios = require('axios');
const PDFDocument = require('pdfkit');
const SVGtoPDF = require('svg-to-pdfkit');
const fs = require('fs');
const path = require('path');

class PackagingService {
    constructor() {
        this.dieCutApi = 'https://api.diecuttemplates.com/v1';
        this.templateMakerApi = 'https://api.templatemaker.nl';
    }

    /**
     * Generate packaging template
     */
    async generateTemplate(dimensions, style, material) {
        try {
            // Try diecuttemplates.com API first
            const template = await this.getDieCutTemplate(dimensions, style);
            if (template) return template;
        } catch (error) {
            console.log('DieCut API failed, trying TemplateMaker...');
        }

        try {
            // Try templatemaker.nl as backup
            const template = await this.getTemplateMakerTemplate(dimensions, style);
            if (template) return template;
        } catch (error) {
            console.log('TemplateMaker failed, generating custom...');
        }

        // Generate custom template as fallback
        return this.generateCustomTemplate(dimensions, style, material);
    }

    /**
     * Get template from diecuttemplates.com
     */
    async getDieCutTemplate(dimensions, style) {
        try {
            const response = await axios.post(`${this.dieCutApi}/generate`, {
                type: style,
                dimensions: {
                    length: dimensions.length * 10, // Convert to mm
                    width: dimensions.width * 10,
                    height: dimensions.height * 10
                },
                units: 'mm',
                output: 'svg'
            }, {
                headers: {
                    'Authorization': `Bearer ${process.env.DIE_CUT_TEMPLATES_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            });

            return {
                dielineUrl: response.data.svgUrl,
                pdfUrl: response.data.pdfUrl,
                instructions: response.data.instructions,
                style: style,
                source: 'diecuttemplates'
            };
        } catch (error) {
            console.error('DieCut API error:', error.message);
            return null;
        }
    }

    /**
     * Get template from templatemaker.nl
     */
    async getTemplateMakerTemplate(dimensions, style) {
        try {
            // TemplateMaker doesn't have a public API, so we'd need to scrape
            // This is a placeholder for demonstration
            return null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Generate custom template
     */
    async generateCustomTemplate(dimensions, style, material) {
        const filename = `template-${Date.now()}.pdf`;
        const filepath = path.join('templates', filename);
        
        // Create PDF document
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50
        });

        const stream = fs.createWriteStream(filepath);
        doc.pipe(stream);

        // Draw box dieline based on style
        this.drawDieline(doc, dimensions, style);

        doc.end();

        // Wait for PDF to finish writing
        await new Promise(resolve => stream.on('finish', resolve));

        return {
            dielineUrl: `/templates/${filename}`,
            instructions: this.getAssemblyInstructions(style),
            dimensions: dimensions,
            style: style,
            material: material,
            source: 'custom'
        };
    }

    /**
     * Draw dieline on PDF
     */
    drawDieline(doc, dimensions, style) {
        const x = 50;
        let y = 50;
        const scale = 2; // Scale down for A4

        // Draw main box based on style
        switch(style) {
            case 'mailer':
                this.drawMailerDieline(doc, dimensions, x, y, scale);
                break;
            case 'gift':
                this.drawGiftBoxDieline(doc, dimensions, x, y, scale);
                break;
            case 'pizza':
                this.drawPizzaBoxDieline(doc, dimensions, x, y, scale);
                break;
            default:
                this.drawStandardDieline(doc, dimensions, x, y, scale);
        }

        // Add cut lines
        doc.strokeColor('#ff0000')
           .lineWidth(0.5)
           .moveTo(40, 40)
           .lineTo(40, 800)
           .stroke();

        // Add fold lines
        doc.strokeColor('#00ff00')
           .lineWidth(0.25)
           .dash(5, { space: 5 })
           .moveTo(100, 40)
           .lineTo(100, 800)
           .stroke()
           .undash();

        // Add labels
        doc.fillColor('#000000')
           .fontSize(10)
           .text('CUT LINE (RED)', 400, 30)
           .text('FOLD LINE (GREEN)', 400, 50)
           .text(`Box Style: ${style}`, 400, 80)
           .text(`Dimensions: ${dimensions.length}cm x ${dimensions.width}cm x ${dimensions.height}cm`, 400, 100);
    }

    /**
     * Draw standard box dieline
     */
    drawStandardDieline(doc, dims, x, y, scale) {
        const w = dims.width * scale;
        const h = dims.height * scale;
        const l = dims.length * scale;
        const flapSize = 15;

        // Front panel
        doc.rect(x, y, w, h).stroke();
        doc.fontSize(8).text('Front', x + 5, y + 5);

        // Back panel
        doc.rect(x + w + 10, y, w, h).stroke();
        doc.text('Back', x + w + 15, y + 5);

        // Left panel
        doc.rect(x - w - 10, y, w, h).stroke();
        doc.text('Left', x - w - 5, y + 5);

        // Right panel
        doc.rect(x + w*2 + 20, y, w, h).stroke();
        doc.text('Right', x + w*2 + 25, y + 5);

        // Top flaps
        doc.rect(x, y - flapSize - 10, w, flapSize).stroke();
        doc.rect(x + w + 10, y - flapSize - 10, w, flapSize).stroke();
        
        // Bottom flaps
        doc.rect(x, y + h + 10, w, flapSize).stroke();
        doc.rect(x + w + 10, y + h + 10, w, flapSize).stroke();
    }

    /**
     * Draw mailer box dieline
     */
    drawMailerDieline(doc, dims, x, y, scale) {
        const w = dims.width * scale;
        const h = dims.height * scale;
        const l = dims.length * scale;

        // Mailer has self-locking design
        doc.rect(x, y, w, h).stroke();
        doc.rect(x, y + h + 5, w, h/2).stroke();
        doc.rect(x, y - h/2 - 5, w, h/2).stroke();
        
        // Locking tabs
        doc.circle(x + w/2, y - h/2 - 10, 5).stroke();
    }

    /**
     * Draw gift box dieline (with lid)
     */
    drawGiftBoxDieline(doc, dims, x, y, scale) {
        const w = dims.width * scale;
        const h = dims.height * scale;
        const l = dims.length * scale;

        // Base
        doc.rect(x, y, w, h).stroke();
        doc.rect(x + w + 10, y, w, h).stroke();
        doc.rect(x, y + h + 10, w, h).stroke();
        doc.rect(x + w + 10, y + h + 10, w, h).stroke();

        // Lid
        doc.rect(x + 200, y, w + 10, h + 10).stroke();
        doc.fontSize(8).text('Lid', x + 205, y + 5);
    }

    /**
     * Draw pizza box dieline
     */
    drawPizzaBoxDieline(doc, dims, x, y, scale) {
        const w = dims.width * scale;
        const h = dims.height * scale;

        // Pizza box is typically square
        doc.rect(x, y, w, w).stroke();
        doc.rect(x, y + w + 10, w, w/2).stroke();
        
        // Vent holes
        for(let i = 0; i < 3; i++) {
            doc.circle(x + w/4 * (i + 1), y + w/2, 3).stroke();
        }
    }

    /**
     * Get assembly instructions
     */
    getAssemblyInstructions(style) {
        const instructions = {
            standard: '1. Cut along solid lines\n2. Fold along dashed lines\n3. Apply glue to tabs\n4. Assemble box',
            mailer: '1. Cut along solid lines\n2. Fold along dashed lines\n3. Insert tabs into slots\n4. No glue required',
            gift: '1. Cut along solid lines\n2. Fold along dashed lines\n3. Assemble base first\n4. Place lid separately',
            pizza: '1. Cut along solid lines\n2. Fold along dashed lines\n3. Lock corners\n4. Fold lid last'
        };

        return instructions[style] || instructions.standard;
    }

    /**
     * Generate 3D preview
     */
    async generate3DPreview(dimensions, style) {
        // Generate 3D coordinates for preview
        const w = dimensions.width;
        const h = dimensions.height;
        const l = dimensions.length;

        // Simple 3D wireframe
        const vertices = [
            [0,0,0], [w,0,0], [w,h,0], [0,h,0], // bottom
            [0,0,l], [w,0,l], [w,h,l], [0,h,l]  // top
        ];

        const edges = [
            [0,1], [1,2], [2,3], [3,0], // bottom
            [4,5], [5,6], [6,7], [7,4], // top
            [0,4], [1,5], [2,6], [3,7]  // sides
        ];

        return {
            vertices,
            edges,
            style,
            dimensions
        };
    }

    /**
     * Customize template with branding
     */
    async customizeTemplate(templateId, dimensions, branding) {
        // Add branding elements (logo, colors, text)
        return {
            templateId,
            dimensions,
            branding: {
                logo: branding.logo || null,
                colors: branding.colors || ['#000000'],
                text: branding.text || ''
            },
            preview: `/previews/custom-${Date.now()}.png`
        };
    }
}

module.exports = new PackagingService();