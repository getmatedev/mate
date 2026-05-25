import type { Language, ParseOptions, Tree } from 'web-tree-sitter';

export interface ParseMateOptions {
  oldTree?: Tree | null;
  parseOptions?: ParseOptions;
}

export interface MateCapture {
  name: string;
  text: string;
  start: number;
  end: number;
  line: number;
  column: number;
}

export interface MateInjectionsOptions extends ParseMateOptions {
  javascriptLanguage?: Language;
  javascriptWasm?: string | URL;
  javascriptHighlightsQuery?: string;
}

export declare function parseMate(code: string, options?: ParseMateOptions): Promise<Tree | null>;
export declare function getMateCaptures(code: string, options?: MateInjectionsOptions): Promise<MateCapture[]>;
