/**
 * Crypto Polyfill for React Native
 * 
 * TweetNaCl and other crypto libraries require crypto.getRandomValues() which is not
 * available in React Native by default. This polyfill uses react-native-get-random-values
 * which is the standard solution for React Native.
 * 
 * This file must be imported before any code that uses crypto libraries.
 */
import 'react-native-get-random-values';

console.log('[Polyfill] Crypto polyfill loaded (react-native-get-random-values)');
