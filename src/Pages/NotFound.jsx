import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GlowingEffect } from "../components/ui/glowing-effect";

const JUDGING_TIME = 900; // ms

const SIMILAR = [
	{ title: "Learn CS Concepts", to: "/learn", level: "Easy" },
	{ title: "Company Wise Sheets", to: "/search/sheet", level: "Medium" },
	{ title: "Analyze Your Code", to: "/analyze", level: "Hard" },
];
const LEVEL_COLORS = {
	Easy: "text-teal-400",
	Medium: "text-yellow-400",
	Hard: "text-red-400",
};

// A wrong link, shown as a failed LeetCode submission.
export const NotFound = () => {
	const { pathname } = useLocation();
	const [judging, setJudging] = useState(true);

	useEffect(() => {
		document.title = "404. Page Not Found | NextLeet";
		window.scrollTo(0, 0);
		const timer = setTimeout(() => setJudging(false), JUDGING_TIME);
		return () => clearTimeout(timer);
	}, []);

	return (
		<div className="flex min-h-svh items-center justify-center px-5 py-28 text-neutral-300">
			<meta name="robots" content="noindex" />
			<div className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950 p-5 md:p-8">
				<GlowingEffect />
				<div className="flex flex-wrap items-center gap-3">
					<h1 className="text-2xl font-bold text-neutral-100 md:text-3xl">
						404. Page Not Found
					</h1>
					<span className="rounded-full bg-red-400/10 px-3 py-0.5 text-sm text-red-400">
						Hard
					</span>
				</div>
				<p className="mt-3 text-neutral-400">
					Given a URL, return the page. You may assume that the page exists.{" "}
					<span className="text-neutral-200">It does not.</span>
				</p>

				<div className="mt-7 flex flex-wrap items-baseline gap-x-3" role="status">
					{judging ? (
						<p className="animate-pulse text-xl font-semibold text-neutral-400">
							Judging...
						</p>
					) : (
						<>
							<p className="text-xl font-semibold text-red-500">Wrong Answer</p>
							<p className="text-sm text-neutral-500">0 / 1 testcases passed</p>
						</>
					)}
				</div>

				<dl
					className={`mt-4 space-y-3 transition-opacity duration-500 ${judging ? "opacity-0" : ""}`}
				>
					<Case label="Input">
						url = <span className="break-all">"{pathname}"</span>
					</Case>
					<Case label="Output" className="text-red-400">
						null
					</Case>
					<Case label="Expected" className="text-green-400">
						a page that exists
					</Case>
				</dl>

				<Link
					to="/"
					className="mt-7 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-500"
				>
					<ArrowLeft className="size-4" /> Back to Home
				</Link>

				<h2 className="mt-9 text-sm font-medium text-neutral-500">
					Similar Questions
				</h2>
				<ul className="mt-2 divide-y divide-neutral-800">
					{SIMILAR.map(({ title, to, level }) => (
						<li key={to}>
							<Link
								to={to}
								className="group flex items-center gap-3 py-3 text-neutral-200 hover:text-white"
							>
								<span className="flex-1">{title}</span>
								<span className={`text-sm ${LEVEL_COLORS[level]}`}>{level}</span>
								<ArrowRight className="size-4 text-neutral-500 transition-transform group-hover:translate-x-0.5" />
							</Link>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

function Case({ label, className = "", children }) {
	return (
		<div>
			<dt className="text-xs text-neutral-500">{label}</dt>
			<dd
				className={`mt-1 rounded-lg bg-neutral-900 px-4 py-2.5 font-mono text-sm ${className}`}
			>
				{children}
			</dd>
		</div>
	);
}
