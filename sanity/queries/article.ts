import {groq} from 'next-sanity'

export const articleBySlugQuery = groq`*[_type == "journalArticle" && slug.current == $slug][0] {
  _id,
  _updatedAt,
  title,
  authors,
  abstract,
  content[] {
    ...,
    _type == "figure" => {
      "url": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    }
  },
  "slug": slug.current,
  pageRange,
  "pdfUrl": pdf.asset->url,
  "coverImageUrl": coverImage.asset->url,
  "volume": *[_type == "volume" && references(^._id)][0] {
    number,
    year
  }
}`

export const allArticleSitemapItemsQuery = groq`*[_type == "journalArticle" && defined(slug.current)] {
  _id,
  _updatedAt,
  title,
  "slug": slug.current
}`

export type ArticleVolume = {
  number: number
  year: number
}

export type PortableTextChild = {
  text?: string
  marks?: string[]
}

export type PortableTextMarkDef = {
  _key: string
  _type?: string
  content?: PortableTextBlock[]
}

export type PortableTextBlock = {
  _type: string
  style?: string
  children?: PortableTextChild[]
  markDefs?: PortableTextMarkDef[]
}

export type ArticleFigure = {
  _type: 'figure'
  url: string
  width: number
  height: number
  alt: string
  caption?: PortableTextBlock[]
}

export type ArticleContentItem = PortableTextBlock | ArticleFigure

export type ArticleDetail = {
  _id: string
  _updatedAt: string
  title: string
  authors: string[]
  abstract: string
  content: ArticleContentItem[]
  slug: string
  pageRange: {start: number; end: number} | null
  pdfUrl: string | null
  coverImageUrl: string | null
  volume: ArticleVolume | null
}

export type ArticleSitemapItem = {
  _id: string
  _updatedAt: string
  title: string
  slug: string
}

export type ExtractedFootnote = {
  id: string
  superscript: string
  content: PortableTextBlock[]
}

export function formatAuthors(authors: string[]): string {
  if (authors.length === 0) return ''
  if (authors.length === 1) return authors[0]
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}`
  return `${authors[0]}, et al.`
}

export function buildCitationText(article: ArticleDetail): string {
  const authors = formatAuthors(article.authors)
  const pages = article.pageRange
    ? `, pp. ${article.pageRange.start}–${article.pageRange.end}`
    : ''
  const vol = article.volume
    ? `, vol. ${article.volume.number}, ${article.volume.year}`
    : ''
  return `${authors}. "${article.title}." A Priori${vol}${pages}.`
}

export function buildCitationHtml(article: ArticleDetail): string {
  const authors = formatAuthors(article.authors)
  const pages = article.pageRange
    ? `, pp. ${article.pageRange.start}–${article.pageRange.end}`
    : ''
  const vol = article.volume
    ? `, vol. ${article.volume.number}, ${article.volume.year}`
    : ''
  return `${authors}. &ldquo;${article.title}.&rdquo; <em>A Priori</em>${vol}${pages}.`
}

function isFigure(item: ArticleContentItem): item is ArticleFigure {
  return item._type === 'figure'
}

export function extractFootnotes(content: ArticleContentItem[]): {
  footnotes: ExtractedFootnote[]
  footnoteMarkMap: Record<string, string>
} {
  const footnotes: ExtractedFootnote[] = []
  const footnoteMarkMap: Record<string, string> = {}
  const seen = new Set<string>()

  const blocks = content.flatMap(item => (isFigure(item) ? (item.caption ?? []) : [item]))

  for (const block of blocks) {
    if (block._type !== 'block') continue
    const markDefsMap = new Map<string, PortableTextMarkDef>(
      (block.markDefs ?? []).map(md => [md._key, md]),
    )

    for (const child of block.children ?? []) {
      for (const markKey of child.marks ?? []) {
        const markDef = markDefsMap.get(markKey)
        if (markDef?._type === 'footnote' && !seen.has(markKey)) {
          seen.add(markKey)
          footnoteMarkMap[markKey] = child.text ?? ''
          footnotes.push({
            id: markKey,
            superscript: child.text ?? '',
            content: markDef.content ?? [],
          })
        }
      }
    }
  }

  return {footnotes, footnoteMarkMap}
}

// A footnote number inside a heading is not part of its title or anchor.
export function describeHeading(
  block: Pick<PortableTextBlock, 'children' | 'markDefs'>,
): {id: string; text: string} {
  const markKeys = new Set((block.markDefs ?? []).map(md => md._key))
  const text = (block.children ?? [])
    .filter(child => !child.marks?.some(mark => markKeys.has(mark)))
    .map(child => child.text ?? '')
    .join('')
  const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/, '')
  return {id, text}
}

export function extractHeadings(
  content: ArticleContentItem[],
): Array<{id: string; text: string; style: 'h2' | 'h3'}> {
  return content
    .filter(
      (block): block is PortableTextBlock & {style: 'h2' | 'h3'} =>
        !isFigure(block) &&
        block._type === 'block' &&
        (block.style === 'h2' || block.style === 'h3'),
    )
    .map(block => ({
      ...describeHeading(block),
      style: block.style as 'h2' | 'h3',
    }))
}
