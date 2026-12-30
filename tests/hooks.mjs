// Node.js testleri için küçük bir yardımcı.
// Uygulama kodu './date' gibi uzantısız import kullanır (Expo/Metro bunu anlar).
// Node ise uzantı ister; bu kanca uzantısız göreli importlara '.js' ekler.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (specifier.startsWith('.') && !/\.[cm]?js$/.test(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    throw error;
  }
}

// src/ altındaki .js dosyalarını ES modülü olarak yükle
export async function load(url, context, nextLoad) {
  if (url.includes('/src/') && url.endsWith('.js')) {
    return nextLoad(url, { ...context, format: 'module' });
  }
  return nextLoad(url, context);
}
