# CLAUDE.md

- When a component gets a new story or its props change, update its Storybook docs page (the `*.mdx` next to the stories) to match. Don't update the Fumadocs site (`apps/docs`); it is expected to be dropped.
- Stories meant only for developers to eyeball changes (e.g. all form fields in one row to check alignment) go in `*.dev.stories.tsx` next to the component, titled `Dev Playground/...`. `sb:dev` (`pnpm sb:core`) shows them via `STORYBOOK_DEV_STORIES=true`; builds never do, so they don't ship. Normal stories keep the plain `*.stories.tsx` name.
- Memory has a size limit, so save only decisions and preferences that the code, docs or git history can't show (e.g. a rejected alternative and why).
  - Don't save component design details (Figma node ids, colours, sizes, props, API shape), file layouts or anything else you can check in the code or `*.mdx`.
  - Notes for a component in progress are fine. Delete them once it's built. Move any decision the code doesn't show into a general memory first.
