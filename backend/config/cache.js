const NodeCache = require("node-cache");

// TTL = 60 seconds
const cache = new NodeCache({ stdTTL: 60, checkperiod: 10 });

module.exports = cache;
