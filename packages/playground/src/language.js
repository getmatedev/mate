export function register(monaco) {
  monaco.languages.register({ id: 'mate' });

  const js = monaco.languages.getLanguages().find(l => l.id === 'javascript');
  if (!js?.loader) {
    return Promise.reject(new Error('JavaScript language definition not available'));
  }

  return js.loader().then(jsModule => {
    const { conf, language } = jsModule;

    // Clonar para evitar mutar el original
    // const lang = structuredClone(language);

    // //////// Extra configuración para mate ////////

    // // fix decorator highlighting
    // lang.symbols = /[=><!~?:&|+\-*/^%@]+/;

    // // constants
    // lang.tokenizer.common.unshift([/true|false|undefined|null/, 'constant']);

    // // new identifier
    // lang.tokenizer.common.unshift(['new', 'keyword', '@new']);
    // lang.tokenizer.new = [[/[a-zA-Z_$][\w$]*/, 'type.identifier', '@pop']];

    // // functions
    // lang.tokenizer.common.unshift([/[a-zA-Z_$][\w$]*(?=\()/, 'function']);
    // lang.tokenizer.common.unshift(['function', 'keyword', '@function']);
    // lang.tokenizer.function = [[/[a-z_$][\w$]*/, 'function', '@pop']];

    // // template tags
    // lang.tokenizer.common.unshift([/[a-zA-Z_$][\w$]*(?=`)/, 'function']);

    // // Handlebars Embedding
    // lang.tokenizer.common.unshift([
    //   /(hbs)(`)/,
    //   [
    //     'function',
    //     {
    //       token: 'string',
    //       bracket: '@open',
    //       next: '@embeddedHandlebars',
    //       nextEmbedded: 'handlebars',
    //     },
    //   ],
    // ]);

    // lang.tokenizer.embeddedHandlebars = [
    //   ['`', { token: 'string', bracket: '@close', next: '@pop', nextEmbedded: '@pop' }],
    // ];

    // console.log('lang', lang);

    // // monaco.languages.setLanguageConfiguration('mate', conf);
    // monaco.languages.register({ id: 'mate' });
    // // monaco.languages.setMonarchTokensProvider('mate', lang);
    // monaco.languages.setMonarchTokensProvider('mate', {
    //   tokenizer: {
    //       root: [
    //           [/"eval"\s*:\s*"(.*)"/, { token: 'source.js', nextEmbedded: 'javascript' }],
    //           [/[{}[\],]/, 'delimiter'],
    //           [/\b\d+\b/, 'number'],
    //           [/"/, { token: 'string', bracket: '@open', next: '@string' }],
    //       ],
    //   }
    // });

    // monaco.languages.register({ id: "mate" });
    // monaco.languages.setMonarchTokensProvider("mate", {
    //     tokenizer: {
    //         root: [
    //             [/^.{72,}$/, "comment"],
    //             [/(.*)(,\s+)(.*)/, ['default','default', 'comment']],
    //         ],
    //     },
    // });
  });
}
