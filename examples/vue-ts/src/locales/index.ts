import en from './en'
import enGB from './en-GB'
import es from './es'
import fr from './fr'
import de from './de'
import zh from './zh'
import usFlag from 'flag-icons/flags/4x3/us.svg'
import gbFlag from 'flag-icons/flags/4x3/gb.svg'
import esFlag from 'flag-icons/flags/4x3/es.svg'
import frFlag from 'flag-icons/flags/4x3/fr.svg'
import deFlag from 'flag-icons/flags/4x3/de.svg'
import cnFlag from 'flag-icons/flags/4x3/cn.svg'

export { en, enGB, es, fr, de, zh }

/** The languages offered in the switcher, in display order. `en` is the default. */
export const languages = [
  { code: 'en', name: 'English (US)', flag: usFlag },
  { code: 'en-GB', name: 'English (UK)', flag: gbFlag },
  { code: 'es', name: 'Español', flag: esFlag },
  { code: 'fr', name: 'Français', flag: frFlag },
  { code: 'de', name: 'Deutsch', flag: deFlag },
  { code: 'zh', name: '中文', flag: cnFlag },
]
