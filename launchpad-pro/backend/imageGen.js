const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: "YOUR_OPENAI_KEY"
});

async function generateProductImage(product){

const image = await client.images.generate({

model: "dall-e-3",

prompt: `Professional ecommerce product photo of ${product}, white background, studio lighting`

});

return image.data[0].url;

}

module.exports = { generateProductImage };