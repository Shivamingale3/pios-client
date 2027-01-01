// What makes the iPhone app need a full build. Expo's own list leaves these out.
/** @type {import('@expo/fingerprint').Config} */
module.exports = {
  extraSources: [
    // Any package can change the native project while it's made, also one without native code itself
    { type: 'file', filePath: 'package-lock.json', reasons: ['every package'] },
    { type: 'dir', filePath: 'modules/pi-tailnet/go', reasons: ['the Go library inside the app'] },
    { type: 'dir', filePath: 'modules/pi-tailnet/scripts', reasons: ['how the Go library is built'] },
    { type: 'file', filePath: '.github/workflows/ci.yml', reasons: ['how the app is built'] },
  ],
};
