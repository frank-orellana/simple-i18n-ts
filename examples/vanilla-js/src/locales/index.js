import en from './en.js'
import enGB from './en-GB.js'
import es from './es.js'
import usFlag from 'flag-icons/flags/4x3/us.svg'
import gbFlag from 'flag-icons/flags/4x3/gb.svg'
import esFlag from 'flag-icons/flags/4x3/es.svg'

export { en, enGB, es }

/** The languages offered in the switcher, in display order. `en` is the default. */
export const languages = [
  { code: 'en', name: 'English (US)', flag: usFlag },
  { code: 'en-GB', name: 'English (UK)', flag: gbFlag },
  { code: 'es', name: 'Español', flag: esFlag },
]
