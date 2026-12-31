// Converts a Compendium export to VGL, wherever WebAssembly runs:
//
//     const { vgl, notes } = await compendiumToVGL(bytes, 'title if the map has none');

/** Compiles the module once. `source` is a URL or, in Node, the bytes. */
export async function compile(source = new URL('./compendium2vgl.wasm', import.meta.url)) {
  if (!(source instanceof URL)) return WebAssembly.compile(source);
  const response = await fetch(source);
  if (!response.ok) throw new Error(`The converter did not load (${response.status}).`);
  return WebAssembly.compile(await response.arrayBuffer());
}

let compiled;

/** Throws an `Error` that says what is wrong with the file. */
export async function compendiumToVGL(bytes, title = 'Compendium', module = (compiled ??= compile())) {
  let ready;
  try {
    ready = await module;
  } catch (error) {
    compiled = undefined; // so that the next try loads it again
    throw error;
  }
  // A new instance per file: nothing is left behind, not even by one that crashed.
  const { exports } = await WebAssembly.instantiate(ready, imports(ready, () => exports.memory));
  exports._initialize?.();

  const name = new TextEncoder().encode(title);
  const count = name.length + bytes.length;
  const input = exports.reserve(count);
  const memory = new Uint8Array(exports.memory.buffer, input, count);
  memory.set(name);
  memory.set(bytes, name.length);

  const answer = exports.convert(input, name.length, count);
  const length = new DataView(exports.memory.buffer).getUint32(answer, true);
  const text = new TextDecoder().decode(new Uint8Array(exports.memory.buffer, answer + 4, length));
  const [error, vgl, ...notes] = text.split('\0');
  if (error) throw new Error(error);
  return { vgl, notes };
}

/** Swift asks its host for random numbers, for its hash tables. It uses nothing else here. */
function imports(module, memory) {
  const NOT_SUPPORTED = 52;
  const wanted = {};
  for (const { module: from, name } of WebAssembly.Module.imports(module)) {
    (wanted[from] ??= {})[name] = () => NOT_SUPPORTED;
  }
  if (wanted.wasi_snapshot_preview1) {
    wanted.wasi_snapshot_preview1.random_get = (at, count) => {
      crypto.getRandomValues(new Uint8Array(memory().buffer, at, count));
      return 0;
    };
  }
  return wanted;
}
