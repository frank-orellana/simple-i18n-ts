import type en from './en'

/** British English: only the messages that differ from `en`. Everything else comes from `en`. */
export default {
  favoriteColor: 'My favourite colour is green.',
} satisfies Partial<typeof en>
