import React from 'react';
import { addons, types } from '@storybook/manager-api';
import { useArgs } from '@storybook/manager-api';

export default function register() {
  addons.register('mate/playground-addon', () => {
    addons.add('mate/playground-tool', {
      type: types.TOOL,
      title: 'Playground',
      id: 'mate/playground',
      match: () => true,
      render: () => {
        const [args, updateArgs, resetArgs] = useArgs();

        const goToPlayground = (event) => {
          event.preventDefault();
 
          const currentArgs = args || {};
          resetArgs()
          updateArgs({ playground: !currentArgs?.playground });
        }  
        
        return (
          <a
            onClick={goToPlayground}
            style={{
              display: 'inline-block',
              padding: '4px 10px',
              color: '#ffffff',
              background: '#1EA7FD',
              borderRadius: '3px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
          >
            Playground
          </a>
        );
      },
    });
  });
}
