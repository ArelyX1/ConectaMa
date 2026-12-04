// Shim para React Native 0.88: InteractionManager fue eliminado del core,
// pero varias librerías (react-navigation, react-native-modal,
// react-native-safe-area-view) todavía lo usan.
const ReactNative = require('../node_modules/react-native/index.js');

const InteractionManager = {
  createInteractionHandle() {
    return 0;
  },
  clearInteractionHandle() {},
  runAfterInteractions(task) {
    const promise = Promise.resolve().then(() => (task ? task() : undefined));
    return {
      then: promise.then.bind(promise),
      done: promise.then.bind(promise),
      cancel() {},
    };
  },
  addListener() {
    return { remove() {} };
  },
};

Object.defineProperty(ReactNative, 'InteractionManager', {
  configurable: true,
  get() {
    return InteractionManager;
  },
});

module.exports = ReactNative;
