import { createPlayground } from '@getmate/playground';
import { mateSources } from './mateSources';

export const preview = {
  decorators: [
    (storyFn, data) => {
      const playground = data?.args?.playground;
      const fileName = data.parameters.fileName;
      const matchPath = fileName?.replace('.stories.js', '.mate').replace('./src', ' ').trim();
      const source = Object.entries(mateSources).find(([key]) => key.includes(matchPath));

      if (playground) {
        setTimeout(() => {
          const container = document.getElementById('playground');
          if (container) {
            createPlayground(container.id, source?.at(1));
          }
        }, 0);

        return `
          <style>
              #playground {
                margin: -1rem!important;
              }
          </style>
          <div id="playground"></div>
        `;
      }

      return storyFn();
    },
  ],
};
