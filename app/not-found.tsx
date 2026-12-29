import type { Metadata } from 'next';
import Link from 'next/link';
import Nav from './components/Nav';
import Footer from './components/Footer';

export const metadata: Metadata = {
	title: 'Page Not Found',
};

export default function NotFound() {
	return (
		<div className="bg-white min-h-screen w-full flex flex-col items-center">
			<Nav />

			<main
				id="main"
				tabIndex={-1}
				className="flex w-full flex-1 scroll-mt-24 flex-col items-center outline-none"
			>
				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24 py-4">
					<h1 className="font-source-serif-pro font-semibold text-[32px] text-black">
						Page Not Found
					</h1>
				</div>

				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24">
					<div className="border-t border-tertiary" />
				</div>

				<div className="w-full max-w-[1280px] px-4 sm:px-6 lg:px-24 py-8 font-source-serif-pro text-base text-black">
					<p>
						We couldn&apos;t find the page you were looking for. You
						can browse{' '}
						<Link
							href="/volumes"
							className="text-accent hover:underline"
						>
							all volumes
						</Link>{' '}
						or return to the{' '}
						<Link href="/" className="text-accent hover:underline">
							homepage
						</Link>
						.
					</p>
				</div>
			</main>

			<Footer />
		</div>
	);
}
