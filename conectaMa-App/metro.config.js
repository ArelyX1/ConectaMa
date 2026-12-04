const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('@expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

defaultConfig.resolver.sourceExts.push('cjs');

// Firebase 10 se rompe si activamos package "exports" (carga dos copias de
// @firebase/app), así que lo dejamos como está y resolvemos a mano el único
// módulo que RN 0.88 expone solo por "exports".
defaultConfig.resolver.unstable_enablePackageExports = false;

const defaultResolveRequest = defaultConfig.resolver.resolveRequest;

defaultConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  // RN 0.88 eliminó InteractionManager; este shim mantiene compatibles a
  // react-navigation v6, react-native-modal y react-native-safe-area-view.
  if (platform !== 'web' && moduleName === 'react-native') {
    return {
      type: 'sourceFile',
      filePath: path.join(__dirname, 'shims/react-native.js'),
    };
  }

  if (moduleName.startsWith('react-native/')) {
    const subpath = moduleName.slice('react-native/'.length);
    const filePath = path.join(__dirname, 'node_modules/react-native/src', `${subpath}.js`);
    if (fs.existsSync(filePath)) {
      return { type: 'sourceFile', filePath };
    }
  }

  if (moduleName === '@react-native/asset-utils') {
    return {
      type: 'sourceFile',
      filePath: path.join(__dirname, 'node_modules/@react-native/asset-utils/src/index.js'),
    };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = defaultConfig;
