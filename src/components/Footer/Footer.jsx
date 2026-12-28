import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { subscribe } from "../../api/newsletter";
import { Logo } from "../Logo";
import { Button } from "../ui/button";
import { TextHoverEffect } from "../ui/text-hover-effect";
import { Input } from "../ui/text-input";

const COLUMNS = [
	{
		title: "Prepare",
		links: [
			{ label: "Company sheets", to: "/search/sheet" },
			{ label: "Question insights", to: "/insights" },
			{ label: "Learn CS concepts", to: "/learn" },
			{ label: "Code Analyzer", to: "/analyze" },
			{ label: "Find a buddy", to: "/find-buddy" },
			{ label: "Premium questions", href: "https://code.nextleet.com" },
		],
	},
	{
		title: "NextLeet",
		links: [
			{ label: "Pricing", to: "/pricing" },
			{ label: "Shortcuts", to: "/shortcuts" },
			{ label: "Feature requests", to: "/feature-requests" },
			{ label: "Sponsor", href: "https://github.com/sponsors/nikhilthakur8" },
		],
	},
	{
		title: "Help",
		links: [
			{ label: "Contact us", href: "mailto:support@nextleet.com" },
			{ label: "X", href: "https://x.com/nikhilthakur80" },
			{ label: "Terms", to: "/terms" },
			{ label: "Privacy", to: "/privacy-policy" },
		],
	},
];

const FooterLink = ({ label, to, href }) => {
	const className = "transition-colors hover:text-neutral-100";
	if (to)
		return (
			<Link to={to} className={className}>
				{label}
			</Link>
		);
	return (
		<a href={href} target="_blank" rel="noopener noreferrer" className={className}>
			{label}
		</a>
	);
};

const SubscribeForm = () => {
	const [email, setEmail] = useState("");
	const [sending, setSending] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSending(true);
		try {
			await subscribe(email);
			toast.success("You're subscribed.");
			setEmail("");
		} catch {
			toast.error("Couldn't subscribe you. Please try again.");
		} finally {
			setSending(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="mt-6 flex max-w-sm gap-2">
			<Input
				type="email"
				name="email"
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				placeholder="Your email"
				aria-label="Your email"
				autoComplete="email"
				required
				className="h-10 flex-1 rounded-lg border-neutral-800 bg-neutral-950 text-neutral-100 placeholder:text-neutral-500 focus-visible:border-neutral-500 focus-visible:ring-0 dark:bg-neutral-950"
			/>
			<Button
				type="submit"
				disabled={sending}
				className="h-10 cursor-pointer rounded-lg bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
			>
				Subscribe
			</Button>
		</form>
	);
};

export const Footer = () => (
	<footer className="mt-24 border-t border-neutral-800 text-sm text-neutral-400">
		<div className="mx-auto max-w-6xl px-5 pt-14 pb-8">
			<div className="grid gap-12 lg:grid-cols-[1.2fr_1.8fr]">
				<div>
					<Logo className="gap-3 text-[1.75rem]" iconClassName="size-12 rounded-xl" />
					<p className="mt-3 max-w-sm leading-relaxed">
						Know what companies ask before your interview. Get new features
						and questions by email.
					</p>
					<SubscribeForm />
				</div>
				<nav className="grid grid-cols-2 gap-10 sm:grid-cols-3">
					{COLUMNS.map(({ title, links }) => (
						<div key={title}>
							<h2 className="font-medium text-neutral-100">{title}</h2>
							<ul className="mt-4 space-y-3">
								{links.map((link) => (
									<li key={link.label}>
										<FooterLink {...link} />
									</li>
								))}
							</ul>
						</div>
					))}
				</nav>
			</div>
			<div className="mt-14">
				<TextHoverEffect text="NEXTLEET" />
			</div>
			<p className="mt-6 text-center text-xs text-neutral-500">
				© {new Date().getFullYear()} NextLeet
			</p>
		</div>
	</footer>
);
