// Application-wide Node.js EventEmitter. Controllers emit events;
// listeners (events/listeners.js) react without the controllers knowing about sockets.
//   announcement:created  { announcement }
//   attendance:marked     { section, records }
//   attendance:updated    { record }
//   enrollment:created    { enrollment }
const { EventEmitter } = require('events');

module.exports = new EventEmitter();
