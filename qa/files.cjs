const fs = require('node:fs');
const path = require('node:path');
module.exports = function groups(root) {
  function area(entry, folder) {
    const dir = path.join(root,folder);
    const helpers = fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n.endsWith('.js')).sort() : [];
    return [entry, ...helpers.map(name => folder + '/' + name)];
  }
  return {
    katalogas: area('scripts/amazon.js','scripts/catalog'),
    istorija: area('scripts/orders.js','scripts/orderHistory')
  };
};
