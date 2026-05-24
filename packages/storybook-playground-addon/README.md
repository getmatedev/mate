<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/storybook-playground-addon

Storybook addon to toggle a Mate playground view in stories.

## Installation

```bash
bun add -d @getmate/storybook-playground-addon
```

## Quick Setup

```ts
// .storybook/preview.ts
import { preview as matePreview } from '@getmate/storybook-playground-addon';

export default {
  decorators: [...(matePreview.decorators ?? [])],
};
```

The addon adds a `Playground` toolbar control that toggles `args.playground`.
