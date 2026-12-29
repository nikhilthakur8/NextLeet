import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { ImportCard } from "../../components/LeetCodeSync/ImportCard";
import { Button } from "../../components/ui/button";

const STORE_URL =
	"https://chromewebstore.google.com/detail/nextleet-sync-for-leetcod/efnlcfoemeonbhglejgmlmaompgelenb";
const NOTES = [
	"The extension reads your solved list only when you click Import. It never sees your password.",
	"Importing only adds ticks. It never removes one, so you can run it again any time.",
	"It works in Chrome, Edge and Brave on a computer.",
];

const Step = ({ number, title, children }) => (
	<li className="flex gap-4">
		<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-sm text-neutral-100">
			{number}
		</span>
		<div className="min-w-0 flex-1">
			<h2 className="text-lg font-semibold text-neutral-100">{title}</h2>
			<div className="mt-1 text-neutral-400">{children}</div>
		</div>
	</li>
);

const OutsideLink = ({ href, children }) => (
	<Button
		asChild
		variant="outline"
		className="mt-3 h-10 rounded-lg border-neutral-800 bg-transparent font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
	>
		<a href={href} target="_blank" rel="noopener noreferrer">
			{children}
			<ArrowUpRight className="size-4" />
		</a>
	</Button>
);

export default function LeetCodeSync() {
	useEffect(() => {
		document.title = "Import from LeetCode | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	return (
		<div className="mx-auto min-h-svh w-full max-w-3xl px-5 pt-28 pb-20 text-neutral-300 md:pt-36">
			<h1 className="text-3xl font-bold text-balance text-neutral-100 md:text-5xl md:leading-tight">
				Bring your LeetCode progress
			</h1>
			<p className="mt-3 text-neutral-400">
				Every question you solved on LeetCode gets ticked on your company sheets.
			</p>
			<ol className="mt-10 space-y-8">
				<Step number={1} title="Add the extension">
					<p>Install it from the Chrome Web Store, then refresh this page.</p>
					<OutsideLink href={STORE_URL}>Add to Chrome</OutsideLink>
				</Step>
				<Step number={2} title="Sign in to LeetCode">
					<p>Use this same browser.</p>
					<OutsideLink href="https://leetcode.com/accounts/login/">
						Open LeetCode
					</OutsideLink>
				</Step>
				<Step number={3} title="Import your solved questions">
					<p className="mb-3">We show you what we found before saving it.</p>
					<ImportCard />
				</Step>
			</ol>
			<ul className="mt-12 list-disc space-y-2 border-t border-neutral-800 pt-6 pl-5 text-sm text-neutral-400">
				{NOTES.map((note) => (
					<li key={note}>{note}</li>
				))}
			</ul>
		</div>
	);
}
