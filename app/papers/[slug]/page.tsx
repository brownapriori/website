import type {Metadata} from 'next';
import {notFound} from 'next/navigation';

export const revalidate = 3600;
import {client} from '@/sanity/lib/client';
import {
	articleBySlugQuery,
	buildCitationText,
	buildCitationHtml,
	extractFootnotes,
	extractHeadings,
	type ArticleDetail,
} from '@/sanity/queries/article';
import Nav from '../../components/Nav';
import Footer from '../../components/Footer';
import PaperDetailClient from './PaperDetailClient';
import {
	absoluteUrl,
	createBreadcrumbJsonLd,
	createPageMetadata,
	JsonLd,
	siteName,
	sitePublisher,
	truncateDescription,
} from '../../seo';

type PaperDetailPageProps = {
	params: Promise<{slug: string}>;
};

export async function generateMetadata({
	params,
}: PaperDetailPageProps): Promise<Metadata> {
	const {slug} = await params;
	const article = await client.fetch<ArticleDetail | null>(articleBySlugQuery, {
		slug,
	});

	if (!article) {
		return createPageMetadata({
			title: 'Paper Not Found',
			description: 'The requested A Priori paper could not be found.',
			path: `/papers/${slug}`,
		});
	}

	const authors = article.authors.join(', ');
	const description = truncateDescription(
		article.abstract ||
			`Read "${article.title}" by ${authors} in ${siteName}.`,
	);

	const citationMeta: Record<string, string | string[]> = {
		citation_title: article.title,
		citation_author: article.authors,
		citation_journal_title: siteName,
		citation_fulltext_html_url: absoluteUrl(`/papers/${article.slug}`),
	};
	if (article.volume) {
		citationMeta['citation_volume'] = String(article.volume.number);
		citationMeta['citation_date'] = String(article.volume.year);
		citationMeta['citation_publication_date'] = String(article.volume.year);
	}
	if (article.pageRange) {
		citationMeta['citation_firstpage'] = String(article.pageRange.start);
		citationMeta['citation_lastpage'] = String(article.pageRange.end);
	}
	if (article.pdfUrl) {
		citationMeta['citation_pdf_url'] = absoluteUrl(`/papers/${article.slug}/pdf`);
	}

	return {
		...createPageMetadata({
			title: article.title,
			description,
			path: `/papers/${article.slug}`,
			image: article.coverImageUrl ?? undefined,
			imageAlt: article.title,
		}),
		other: citationMeta,
	};
}

export default async function PaperDetailPage({
	params,
}: PaperDetailPageProps) {
	const {slug} = await params;
	const article = await client.fetch<ArticleDetail | null>(articleBySlugQuery, {
		slug,
	});

	if (!article) {
		notFound();
	}

	const citationText = buildCitationText(article);
	const citationHtml = buildCitationHtml(article);
	const {footnotes} = extractFootnotes(article.content ?? []);
	const headings = extractHeadings(article.content ?? []);

	const hasContent = (article.content?.length ?? 0) > 0;
	const tocItems = hasContent
		? [
				{href: '#abstract', label: 'Abstract'},
				...headings.map(h => ({href: `#${h.id}`, label: h.text})),
				...(footnotes.length > 0 ? [{href: '#footnotes', label: 'Notes'}] : []),
		  ]
		: [];

	const articleJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'ScholarlyArticle',
		headline: article.title,
		description: article.abstract,
		url: absoluteUrl(`/papers/${article.slug}`),
		image: article.coverImageUrl ?? undefined,
		author: article.authors.map(name => ({
			'@type': 'Person',
			name,
		})),
		isPartOf: article.volume
			? {
					'@type': 'PublicationVolume',
					name: `${siteName} Volume ${article.volume.number}`,
					volumeNumber: article.volume.number,
					datePublished: String(article.volume.year),
					isPartOf: {
						'@type': 'Periodical',
						name: siteName,
						url: absoluteUrl('/'),
					},
				}
			: {
					'@type': 'Periodical',
					name: siteName,
					url: absoluteUrl('/'),
				},
		pagination: article.pageRange
			? `${article.pageRange.start}-${article.pageRange.end}`
			: undefined,
		encoding: article.pdfUrl
			? {
					'@type': 'MediaObject',
					contentUrl: absoluteUrl(`/papers/${article.slug}/pdf`),
					encodingFormat: 'application/pdf',
				}
			: undefined,
		publisher: {
			'@type': 'Organization',
			name: sitePublisher,
			url: absoluteUrl('/'),
		},
	};

	const breadcrumbJsonLd = createBreadcrumbJsonLd([
		{name: 'Home', url: absoluteUrl('/')},
		{name: 'Volumes', url: absoluteUrl('/volumes')},
		{name: article.title, url: absoluteUrl(`/papers/${article.slug}`)},
	]);

	return (
		<div className="bg-white min-h-screen w-full flex flex-col items-center">
			<JsonLd data={articleJsonLd} />
			<JsonLd data={breadcrumbJsonLd} />
			<Nav
				variant="paper"
				paperTitle={article.title}
				paperAuthor={article.authors.join(', ')}
			/>

			<main
				id="main"
				tabIndex={-1}
				className="flex w-full scroll-mt-24 flex-col items-center outline-none"
			>
				<PaperDetailClient
					article={article}
					volume={article.volume}
					footnotes={footnotes}
					tocItems={tocItems}
					citationText={citationText}
					citationHtml={citationHtml}
				/>
			</main>

			<Footer />
		</div>
	);
}
