import type { Metadata } from 'next';
import Nav from '../components/Nav';
import Footer from '../components/Footer';

export const revalidate = 3600;
import TableOfContents from '../components/TableOfContents';
import {
	absoluteUrl,
	createBreadcrumbJsonLd,
	createPageMetadata,
	JsonLd,
} from '../seo';
import { client } from '@/sanity/lib/client';
import {
	submissionsQuery,
	type SubmissionsSettings,
} from '@/sanity/queries/settings';

export const metadata: Metadata = createPageMetadata({
	title: 'Submission',
	description:
		'Review submission eligibility, requirements, deadlines, and editorial process information for A Priori undergraduate philosophy articles.',
	path: '/submission',
});

interface SectionProps {
	id: string;
	title: string;
	isSubsection?: boolean;
	children: React.ReactNode;
}

function Section({ id, title, isSubsection = false, children }: SectionProps) {
	return (
		<section id={id} className="scroll-mt-24 flex flex-col gap-2">
			<h2
				className={`${
					isSubsection
						? 'font-poppins font-semibold text-[18px] text-accent'
						: 'font-source-serif-pro font-semibold text-[24px] text-black'
				}`}
			>
				{title}
			</h2>
			<div className="font-source-serif-pro text-base text-black">
				{children}
			</div>
		</section>
	);
}

function formatDeadline(dateStr: string): string {
	const [year, month, day] = dateStr.split('-').map(Number);
	return new Date(year, month - 1, day).toLocaleDateString('en-US', {
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	});
}

const faqJsonLd = {
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	mainEntity: [
		{
			'@type': 'Question',
			name: 'Who is eligible to submit to A Priori?',
			acceptedAnswer: {
				'@type': 'Answer',
				text: 'Submissions are open to individuals actively enrolled in a degree-granting undergraduate program at time of submission. Students from community colleges are encouraged to submit. If co-authored, all listed authors must be undergraduate students.',
			},
		},
		{
			'@type': 'Question',
			name: 'When are submissions open?',
			acceptedAnswer: {
				'@type': 'Answer',
				text: 'Submissions are open in the fall semester of every academic year. The deadline to submit is roughly during the winter.',
			},
		},
		{
			'@type': 'Question',
			name: 'What are the submission requirements?',
			acceptedAnswer: {
				'@type': 'Answer',
				text: 'Submissions must be philosophical in nature, original and unpublished, with all identifying information removed. Include an abstract of no more than 300 words. Word count should be 1,000 to 8,000 words excluding the abstract. Upload the article as a .docx file. Chicago Notes-Bibliography citation style is preferred.',
			},
		},
		{
			'@type': 'Question',
			name: 'Is the use of generative AI allowed?',
			acceptedAnswer: {
				'@type': 'Answer',
				text: 'The use of generative AI in submissions is grounds for rejection.',
			},
		},
		{
			'@type': 'Question',
			name: 'What is the review process?',
			acceptedAnswer: {
				'@type': 'Answer',
				text: 'A Priori applies a double-blind review process. Decisions are released 6–8 weeks after submissions close. Successful articles go through a developmental edit phase.',
			},
		},
	],
};

const breadcrumbJsonLd = createBreadcrumbJsonLd([
	{ name: 'Home', url: absoluteUrl('/') },
	{ name: 'Submission', url: absoluteUrl('/submission') },
]);

export default async function SubmissionsPage() {
	const submissions = await client.fetch<SubmissionsSettings | null>(
		submissionsQuery,
	);
	const isOpen = submissions?.open === 'yes';
	return (
		<div className="min-h-screen w-full flex flex-col items-center">
			<JsonLd data={faqJsonLd} />
			<JsonLd data={breadcrumbJsonLd} />
			<Nav />

			<main
				id="main"
				tabIndex={-1}
				className="flex w-full scroll-mt-24 flex-col items-center outline-none"
			>
				{/* Masthead */}
				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24 py-4">
					<h1 className="font-source-serif-pro font-semibold text-[32px] text-black">
						Submission
					</h1>
				</div>

				{/* Divider */}
				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24">
					<div className="border-t border-tertiary" />
				</div>

				{/* Main Content */}
				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24 py-8">
					<div className="grid grid-cols-1 lg:grid-cols-[1fr_272px] gap-8 lg:gap-24">
						{/* Left Column - Main Content */}
						<div className="order-2 lg:order-1 flex flex-col gap-6">
							<Section id="journal-articles" title="Journal Articles">
								<p>
									<em>A Priori</em>, Brown University&apos;s
									undergraduate journal of philosophy, is an
									annual review of the best essays from all
									branches of philosophy written by
									undergraduates. Our journal publishes one volume
									per academic year. We receive submissions from
									students around the world, and selection is
									highly competitive.
								</p>
								<p className="mt-4">
									We aim to publish exceptional articles in the
									philosophical discipline at large. The journal
									especially encourages submissions addressing
									topics on the margins of traditional analytical
									philosophy, including essays on philosophy of
									race, philosophy of gender, and non-Western
									philosophy. We are furthermore committed to
									highlighting the work of students from groups
									underrepresented in philosophy.
								</p>
							</Section>

							<Section id="process" title="Process" isSubsection>
								<p>
									Submissions open in the fall semester of every
									academic year. The deadline to submit is roughly
									during the winter, and we encourage all
									potential authors who are interested in
									publishing under our yearly volume to plan
									ahead.
								</p>
								<p className="mt-4">
									Decisions regarding the outcome of the
									submission are released 6–8 weeks after
									submissions close.
								</p>
								<p className="mt-4">
									Works submitted to <em>A Priori</em> undergo
									double-blind review during the screening
									process. Successful articles will go through a
									developmental edit phase, where our editors will
									work in conjunction with authors to further
									develop the arguments raised in the paper.
								</p>
							</Section>

							<Section
								id="eligibility"
								title="Eligibility"
								isSubsection
							>
								<p>
									Our journal currently only accepts submissions
									from individuals who meet our eligibility
									requirements:
								</p>
								<ul className="list-disc ml-6 mt-4">
									<li>
										Must be an actively enrolled in a
										degree-granting undergraduate program at
										time of submission
									</li>
									<li>
										Students from community colleges are
										encouraged to submit
									</li>
									<li>
										If co-authored, all listed authors must be
										an undergraduate student
									</li>
								</ul>
							</Section>

							<Section
								id="generative-ai"
								title="Use of Generative AI"
								isSubsection
							>
								<p>
									The Editorial Board may reject submissions that
									use generative AI or raise concerns about
									originality. We request that all ideas and
									arguments presented in submissions be the
									original work of the authors.
								</p>
							</Section>

							<Section
								id="requirements"
								title="Submission Requirements"
								isSubsection
							>
								<p>
									We request that all submissions adhere to the
									following specifications:
								</p>
								<ul className="list-disc ml-6 mt-4">
									<li>
										Submission is sufficiently philosophical in
										nature
									</li>
									<li>
										Work must be original and not published
										elsewhere
									</li>
									<li>
										Remove all identifiable information in the
										submission document itself
									</li>
									<li>
										Include an abstract of no more than 300
										words
									</li>
									<li>
										The word count should be from 1,000 to 8,000
										words (excluding the abstract)
									</li>
									<li>
										Upload the article as a{' '}
										<code className="font-mono text-accent">
											.docx
										</code>{' '}
										file
									</li>
									<li>
										(Preferred) Format citations and
										bibliography in the Chicago
										Notes-Bibliography style
									</li>
								</ul>
							</Section>

							<Section id="submit" title="Submit" isSubsection>
								{isOpen ? (
									<>
										<p>
											Submissions for
											{submissions?.volumeNumber ? (
												<>
													{' '}
													<strong>
														Volume{' '}
														{submissions.volumeNumber}
													</strong>
												</>
											) : (
												' our yearly volume'
											)}{' '}
											are <strong>currently open!</strong>
										</p>
										{submissions?.deadline && (
											<p className="mt-4">
												The deadline to submit is{' '}
												<strong>
													{formatDeadline(
														submissions.deadline,
													)}
												</strong>
												. Please ensure you meet the
												eligibility and submission
												requirements prior to submission.
											</p>
										)}
										<p className="mt-4">
											Please contact{' '}
											<a
												href="mailto:a-priori@brown.edu"
												className="text-accent hover:underline"
											>
												a-priori@brown.edu
											</a>{' '}
											if you have any questions.
										</p>
										{submissions?.submissionLink && (
											<a
												href={submissions.submissionLink}
												className="inline-flex items-center gap-4 border border-accent px-8 py-3 mt-4 text-accent font-poppins hover:bg-accent hover:text-white transition-colors"
											>
												Submit now
												<svg
													width="6"
													height="12"
													viewBox="0 0 6 12"
													fill="none"
													xmlns="http://www.w3.org/2000/svg"
													className="mt-0.5"
												>
													<path
														d="M1 1L5 6L1 11"
														stroke="currentColor"
														strokeWidth="2"
														strokeLinecap="round"
														strokeLinejoin="round"
													/>
												</svg>
											</a>
										)}
									</>
								) : (
									<>
										<p>
											Submissions for our yearly volume are{' '}
											<strong>currently closed</strong>.
										</p>
										{submissions?.nextOpenDate && (
											<p className="mt-4">
												We anticipate submissions to re-open
												in {submissions.nextOpenDate}.
											</p>
										)}
										<p className="mt-4">
											Please contact{' '}
											<a
												href="mailto:a-priori@brown.edu"
												className="text-accent hover:underline"
											>
												a-priori@brown.edu
											</a>{' '}
											if you have any questions.
										</p>
									</>
								)}
							</Section>
						</div>

						<div className="order-1 lg:order-2">
							<TableOfContents
								variant="submission"
								items={[
									{
										href: '#journal-articles',
										label: 'Journal Articles',
										children: [
											{
												href: '#process',
												label: 'Process',
											},
											{
												href: '#eligibility',
												label: 'Eligibility',
											},
											{
												href: '#generative-ai',
												label: 'Use of Generative AI',
											},
											{
												href: '#requirements',
												label: 'Submission Requirements',
											},
											{
												href: '#submit',
												label: 'Submit',
											},
										],
									},
								]}
							/>
						</div>
					</div>
				</div>
			</main>

			<Footer />
		</div>
	);
}
