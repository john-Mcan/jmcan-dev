import type { APIRoute } from 'astro'
import { rightsNotice } from '@/data/rights'
import { SITE } from '@/data/site'
import { absolute, plainText, PREVIEW } from '@/lib/seo'

/**
 * Buscadores y asistentes de IA leen y citan las páginas; nadie entrena modelos con
 * ellas, y los agentes de IA no bajan el código ni los estilos (`/_astro/`). Los
 * buscadores sí: los necesitan para renderizar la página.
 */

/**
 * Asistentes y buscadores de IA: consultan páginas para responder y citar. Los tokens
 * salen de la documentación de cada empresa (revisada en diciembre de 2026).
 */
const AI_READERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  'MistralAI-Index',
  'MistralAI-User',
  'Amzn-SearchBot',
  'Amzn-User',
  'meta-webindexer',
  'meta-externalfetcher',
]

/**
 * Rastreadores que juntan datos para entrenar modelos. Google-Extended no rastrea: es el
 * permiso para entrenar Gemini (y para que la app Gemini cite el sitio); AI Overviews y
 * AI Mode dependen de Googlebot y no cambian.
 */
const AI_TRAINERS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Applebot-Extended',
  'Google-Extended',
  'Amazonbot',
  'MistralAI-Training',
  'Bytespider',
  'meta-externalagent',
  'cohere-training-data-crawler',
]

/** https://contentsignals.org: qué se permite hacer con el contenido una vez leído. */
const SIGNALS = 'Content-Signal: search=yes, ai-input=yes, ai-train=no'

/**
 * La preferencia compartida contra el entrenamiento (draft-kelley-aipref-training-preference-signal):
 * un grupo con este token y `Disallow: /` dice «no entrenar» para todo el sitio, a cualquier
 * empresa que lo lea, nombre o no a su rastreador. Anthropic la aplica desde octubre de 2026;
 * Google anunció que la leerá desde 2027.
 */
const TRAINING_PREFERENCE = '__usage_ai-training'

export const GET: APIRoute = () => {
  if (PREVIEW) {
    return plainText([
      `# Preview de ${new URL(SITE.url).host}: cada página lleva noindex. El sitio es ${SITE.url}`,
      'User-agent: *',
      'Allow: /',
    ])
  }
  return plainText([
    ...rightsNotice(absolute('/llms.txt'), 86).map((line) => (line ? `# ${line}` : '#')),
    '#',
    '# Content-Signal: search = indexar y mostrar en resultados; ai-input = usar como fuente',
    '# de respuestas de IA; ai-train = entrenar modelos.',
    '',
    'User-agent: *',
    SIGNALS,
    'Allow: /',
    'Disallow: /api/',
    '',
    '# Asistentes y buscadores de IA: leen las páginas, no el código ni los estilos.',
    ...AI_READERS.map((agent) => `User-agent: ${agent}`),
    SIGNALS,
    'Allow: /',
    'Disallow: /_astro/',
    'Disallow: /api/',
    '',
    '# Rastreadores que juntan datos para entrenar modelos.',
    ...AI_TRAINERS.map((agent) => `User-agent: ${agent}`),
    'Disallow: /',
    '',
    '# Preferencia contra el entrenamiento de modelos, para cualquier empresa que la lea.',
    `User-agent: ${TRAINING_PREFERENCE}`,
    'Disallow: /',
    '',
    `Sitemap: ${absolute('/sitemap-index.xml')}`,
  ])
}
