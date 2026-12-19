import en from './en'
import es from './es'
import fr from './fr'
import de from './de'
import gbFlag from 'flag-icons/flags/4x3/gb.svg'
import esFlag from 'flag-icons/flags/4x3/es.svg'
import frFlag from 'flag-icons/flags/4x3/fr.svg'
import deFlag from 'flag-icons/flags/4x3/de.svg'

export { en, es, fr, de }

/** The languages offered in the switcher, in display order. `en` is the default. */
export const languages = [
  { code: 'en', name: 'English', flag: gbFlag },
  { code: 'es', name: 'Español', flag: esFlag },
  { code: 'fr', name: 'Français', flag: frFlag },
  { code: 'de', name: 'Deutsch', flag: deFlag },
]
