import MateModule from '../wasm/matec.js';
import packageJson from '../../package.json' with { type: 'json' };

export const version = packageJson.version;

const mateWasmUrl = new URL('./wasm/matec.wasm', import.meta.url).toString();

export async function Matec() {
  const module = await MateModule({
    locateFile(fileName) {
      if (fileName.endsWith('.wasm')) {
        return mateWasmUrl;
      }
      return fileName;
    },
  });

  const parseVariable = (variable) => {
    const len = module.lengthBytesUTF8(variable) + 1;
    const ptr = module._malloc(len);
    module.stringToUTF8(variable, ptr, len);
    return ptr;
  };

  const compile = (source, name) => {
    const sourcePtr = parseVariable(source);
    const namePtr = parseVariable(name);

    const resultPtr = module._parse_component(sourcePtr, namePtr);
    const result = module.UTF8ToString(resultPtr);

    module._free(sourcePtr);
    module._free(namePtr);
    module._free_string(resultPtr);

    const errorPrefix = '\u001eMATE_ERROR:';
    if (result.startsWith(errorPrefix)) {
      throw new SyntaxError(result.slice(errorPrefix.length));
    }

    return result;
  };

  const analyze = (source) => {
    const sourcePtr = parseVariable(source);
    let resultPtr = 0;
    try {
      resultPtr = module._analyze_component(sourcePtr);
      return JSON.parse(module.UTF8ToString(resultPtr));
    } finally {
      module._free(sourcePtr);
      if (resultPtr) module._free_string(resultPtr);
    }
  };

  const manifest = (source, name, file = null) => {
    if (typeof source !== 'string' || typeof name !== 'string' || (file !== null && typeof file !== 'string')) {
      throw new TypeError('manifest expects source/name strings and an optional file string');
    }
    // Reject embedded NUL before the C string boundary can silently truncate it.
    if ([source, name, file].some(value => value?.includes('\0'))) {
      throw new SyntaxError('Mate 1:1: manifest source and metadata must not contain NUL characters');
    }
    let sourcePtr = 0;
    let namePtr = 0;
    let filePtr = 0;
    let resultPtr = 0;
    try {
      sourcePtr = parseVariable(source);
      namePtr = parseVariable(name);
      if (file !== null) filePtr = parseVariable(file);
      resultPtr = module._manifest_component(sourcePtr, namePtr, filePtr);
      const result = module.UTF8ToString(resultPtr);
      const errorPrefix = '\u001eMATE_ERROR:';
      if (result.startsWith(errorPrefix)) throw new SyntaxError(result.slice(errorPrefix.length));
      return JSON.parse(result);
    } finally {
      if (sourcePtr) module._free(sourcePtr);
      if (namePtr) module._free(namePtr);
      if (filePtr) module._free(filePtr);
      if (resultPtr) module._free_string(resultPtr);
    }
  };

  const sourceReport = (method, exportName) => (source, file = null) => {
    if (typeof source !== 'string' || (file !== null && typeof file !== 'string')) {
      throw new TypeError(`${method} expects a source string and an optional file string`);
    }
    let requestPtr = 0;
    let resultPtr = 0;
    try {
      // JSON preserves embedded NUL through the C string boundary; Rust owns diagnostics.
      requestPtr = parseVariable(JSON.stringify({ source, file }));
      resultPtr = module[exportName](requestPtr);
      return JSON.parse(module.UTF8ToString(resultPtr));
    } finally {
      if (requestPtr) module._free(requestPtr);
      if (resultPtr) module._free_string(resultPtr);
    }
  };
  const check = sourceReport('check', '_check_component');
  const graph = sourceReport('graph', '_graph_component');
  const repairPlan = sourceReport('repairPlan', '_repair_plan_component');

  const guidance = (exportName, id) => {
    let requestPtr = 0;
    let resultPtr = 0;
    try {
      if (id !== undefined) requestPtr = parseVariable(JSON.stringify(id));
      resultPtr = id === undefined ? module[exportName]() : module[exportName](requestPtr);
      return JSON.parse(module.UTF8ToString(resultPtr));
    } finally {
      if (requestPtr) module._free(requestPtr);
      if (resultPtr) module._free_string(resultPtr);
    }
  };
  const skills = () => guidance('_skills_catalog');
  const skill = (id) => {
    if (typeof id !== 'string') throw new TypeError('skill expects a guide ID string');
    const result = guidance('_skill_guide', id);
    if (result === null) throw new RangeError(`Unknown Mate skill: ${JSON.stringify(id)}`);
    return result;
  };

  return {
    compile,
    analyze,
    manifest,
    check,
    graph,
    repairPlan,
    skills,
    skill,
  };
}
