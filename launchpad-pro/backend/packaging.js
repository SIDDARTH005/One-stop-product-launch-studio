function generatePackaging(length,width,height){

const template = `https://templatemaker.nl/en/box/?length=${length}&width=${width}&height=${height}`;

return template;

}

module.exports = { generatePackaging };