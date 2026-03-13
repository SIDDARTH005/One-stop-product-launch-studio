const {generateProductImage} = require("./imageGen");
const {generatePackaging} = require("./packaging");
const {getPrice} = require("./search");

async function analyzeProduct(imagePath){

const product = "Handmade Soap";

const title = "Organic Handmade Herbal Soap – Natural Skin Care";

const description =
"Premium handmade herbal soap made with natural oils and organic ingredients. Perfect for gentle skin cleansing and daily skincare routine.";

const category = "Beauty > Soap";

const price = await getPrice(product);

const image = await generateProductImage(product);

const packaging = generatePackaging(10,5,3);

return {

product,
title,
description,
category,
price,
image,
packaging

};

}

module.exports = { analyzeProduct };