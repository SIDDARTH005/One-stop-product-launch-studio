async function getPrice(product){

if(product.toLowerCase().includes("soap")){
return 199;
}

if(product.toLowerCase().includes("candle")){
return 299;
}

return 249;

}

module.exports = { getPrice };