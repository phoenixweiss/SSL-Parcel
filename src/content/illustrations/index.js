import packingEn from './packing-en.html?raw'
import packingRu from './packing-ru.html?raw'
import chainEn from './chain-en.html?raw'
import chainRu from './chain-ru.html?raw'
import fullchainEn from './fullchain-en.html?raw'
import fullchainRu from './fullchain-ru.html?raw'
import parcelFiles from '@/assets/brand/parcel-files.png'

// Only these bundled, reviewed fragments can be embedded in tracked Markdown.
// Markdown input never supplies HTML or asset URLs to this registry.
export const getIllustrations = (language) => {
  const fragments =
    language === 'ru'
      ? { packing: packingRu, chain: chainRu, fullchain: fullchainRu }
      : { packing: packingEn, chain: chainEn, fullchain: fullchainEn }
  return Object.fromEntries(
    Object.entries(fragments).map(([name, html]) => [
      name,
      html.replace('__PARCEL_FILES__', parcelFiles)
    ])
  )
}
