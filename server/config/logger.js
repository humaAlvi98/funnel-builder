const pino = require('pino');
const pinoPretty = require('pino-pretty');
const logger = pino({  level: 'info',
base: null,
timestamp: pino.stdTimeFunctions.isoTime
}, pinoPretty());

module.exports = logger;