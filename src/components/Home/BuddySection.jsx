import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CardSpotlight } from "../ui/card-spotlight";
import { HoverBorderGradient } from "../ui/hover-border-gradient";
import { COMPANIES } from "./companies";

const AVATAR_URL = "https://api.dicebear.com/9.x/notionists/svg?backgroundColor=facc15&seed=";
const BUDDIES = [
	{
		name: "Aarav",
		username: "aarav_codes",
		intro: "SDE 1 interviews next month. Free after 8 PM.",
		companies: ["amazon", "microsoft"],
		solved: 214,
		language: "C++",
	},
	{
		name: "Diya",
		username: "diya.dev",
		intro: "Looking for a mock interview partner.",
		companies: ["google", "uber"],
		solved: 342,
		language: "Java",
	},
	{
		name: "Kabir",
		username: "kabir_01",
		intro: "Starting graphs and DP. Two questions a day.",
		companies: ["meta", "apple"],
		solved: 97,
		language: "Python",
	},
];

const BuddyCard = ({ buddy }) => {
	const { name, username, intro, companies, solved, language } = buddy;

	return (
		<CardSpotlight
			as={Link}
			to="/find-buddy"
			className="flex h-full flex-col p-5 text-sm text-neutral-400 md:p-6"
		>
			<span className="relative flex items-center gap-3">
				<img
					src={AVATAR_URL + name}
					alt=""
					loading="lazy"
					className="size-12 rounded-full bg-neutral-800"
				/>
				<span className="min-w-0">
					<span className="block text-lg leading-6 font-semibold text-neutral-100">
						{name}
					</span>
					<span className="block truncate text-neutral-500">@{username}</span>
				</span>
			</span>
			<span className="relative mt-4 mb-5 leading-relaxed">{intro}</span>
			<span className="relative mt-auto flex gap-1.5">
				{COMPANIES.filter(({ slug }) => companies.includes(slug)).map(
					({ slug, name: company, logo }) => (
						<img
							key={slug}
							src={logo}
							alt={company}
							loading="lazy"
							className="size-6 rounded-md bg-white"
						/>
					)
				)}
			</span>
			<span className="relative mt-4 flex justify-between">
				<span>
					<span className="font-medium text-neutral-100">{solved}</span> solved
				</span>
				<span>{language}</span>
			</span>
		</CardSpotlight>
	);
};

export const BuddySection = () => (
	<section className="mx-auto w-full max-w-6xl px-5">
		<div className="text-center">
			<h2 className="text-3xl font-bold tracking-tight text-neutral-100 md:text-4xl">
				Don&apos;t prepare alone
			</h2>
			<p className="mt-3 text-neutral-400">
				Find someone preparing for the same company and practise together.
			</p>
		</div>
		<ul className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
			{BUDDIES.map((buddy) => (
				<li key={buddy.username}>
					<BuddyCard buddy={buddy} />
				</li>
			))}
		</ul>
		<div className="mt-8 text-center">
			<HoverBorderGradient as={Link} to="/find-buddy">
				Find a buddy
				<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
			</HoverBorderGradient>
		</div>
	</section>
);
