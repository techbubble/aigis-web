// Lets `node --test` load the app's extensionless TypeScript imports.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if (!specifier.startsWith(".") && !specifier.startsWith("/")) throw err;
    for (const extra of [".ts", ".tsx", "/index.ts"]) {
      try {
        return await nextResolve(specifier + extra, context);
      } catch {
        /* try the next extension */
      }
    }
    throw err;
  }
}
