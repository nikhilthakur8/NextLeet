import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDebounceValue } from "usehooks-ts";
import { getBuddiesPage } from "../../api/buddies";
import { BuddyCard } from "../../components/Buddy/BuddyCard";
import { BuddyFaces } from "../../components/Buddy/BuddyFaces";
import { BuddyProfile } from "../../components/Buddy/BuddyProfile";
import { BuddySkeletons } from "../../components/Buddy/BuddySkeletons";
import { CompanyFilter } from "../../components/Buddy/CompanyFilter";
import { LANGUAGES } from "../../components/Buddy/languages";
import { useCompanies } from "../../components/Buddy/useCompanies";
import { PagedListStatus } from "../../components/Sheet/PagedListStatus";
import { usePagedList } from "../../components/Sheet/usePagedList";
import { Button } from "../../components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/select";
import { Input } from "../../components/ui/text-input";
import { cn } from "../../service/utils";

const SEARCH_DELAY = 300;
const ALL = "all";
const FACE_COUNT = 8;
const FILTER_STYLE =
	"h-10 cursor-pointer rounded-lg border-neutral-800 bg-neutral-950 px-3 text-sm font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 focus-visible:border-neutral-500 focus-visible:ring-0 data-[size=default]:h-10 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-900";
const LANGUAGE_OPTIONS = [{ value: ALL, label: "All languages" }, ...LANGUAGES];

export default function Buddy() {
	const [searchParams, setSearchParams] = useSearchParams();
	const { companies, failed, findCompany } = useCompanies();
	const companySlug = searchParams.get("company") || "";
	const company = companySlug ? findCompany(companySlug) : null;
	const [search, setSearch] = useState("");
	const [language, setLanguage] = useState(ALL);
	const [faces, setFaces] = useState([]);
	const [openBuddy, setOpenBuddy] = useState(null);
	const [query] = useDebounceValue(search.trim(), SEARCH_DELAY);
	const list = usePagedList(getBuddiesPage, {
		search: query,
		language: language === ALL ? "" : language,
		company: companySlug,
	});

	useEffect(() => {
		document.title = "Find a Coding Buddy | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	const pickCompany = (slug) =>
		setSearchParams(slug ? { company: slug } : {}, { replace: true });

	const isEmptyCompany =
		company && list.status === "ready" && !list.items.length && !query && language === ALL;

	useEffect(() => {
		if (!faces.length && list.items.length)
			setFaces(list.items.slice(0, FACE_COUNT));
	}, [faces, list.items]);

	return (
		<div className="mx-auto min-h-svh w-full max-w-6xl px-5 pt-28 md:pt-36">
			<header className="text-center">
				<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
					Find a coding buddy
				</h1>
				<p className="mt-3 text-base text-neutral-400">
					Practise LeetCode with someone who is preparing too.
				</p>
				{(faces.length > 0 || list.status === "loading") && (
					<BuddyFaces buddies={faces} onOpen={setOpenBuddy} />
				)}
				<Button
					asChild
					className="mt-6 h-10 rounded-lg bg-neutral-100 px-5 text-black hover:bg-neutral-300"
				>
					<Link to="/register-buddy">Add or edit your profile</Link>
				</Button>
			</header>

			<div className="mt-10 flex flex-wrap items-center gap-2">
				<Input
					type="search"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
					placeholder="Search by name or LeetCode username"
					aria-label="Search by name or LeetCode username"
					className="h-10 w-full rounded-lg border-neutral-800 bg-neutral-950 text-base text-neutral-100 placeholder:text-neutral-500 focus-visible:border-neutral-500 focus-visible:ring-0 sm:w-80 md:text-sm dark:bg-neutral-950"
				/>
				<CompanyFilter
					companies={companies}
					failed={failed}
					company={company}
					onChange={pickCompany}
					className={FILTER_STYLE}
				/>
				<Select value={language} onValueChange={setLanguage}>
					<SelectTrigger
						aria-label="Language"
						className={FILTER_STYLE}
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
						{LANGUAGE_OPTIONS.map(({ value, label }) => (
							<SelectItem
								key={value}
								value={value}
								className="cursor-pointer focus:bg-neutral-800 focus:text-neutral-100"
							>
								{label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				{list.total > 0 && (
					<p className="ml-auto text-sm text-neutral-400">
						{list.total.toLocaleString("en-IN")}{" "}
						{list.total === 1 ? "person" : "people"}
					</p>
				)}
			</div>

			<ul
				className={cn(
					"mt-5 grid grid-cols-1 gap-3 transition-opacity sm:grid-cols-2 lg:grid-cols-3",
					list.refreshing && "opacity-50"
				)}
			>
				{list.items.map((buddy) => (
					<li key={buddy._id}>
						<BuddyCard buddy={buddy} findCompany={findCompany} onOpen={setOpenBuddy} />
					</li>
				))}
				{list.loadingRows && <BuddySkeletons />}
			</ul>
			{isEmptyCompany ? (
				<div className="py-10 text-center text-neutral-400">
					<p>No one has picked {company.name} yet.</p>
					<Button
						asChild
						variant="link"
						className="mt-1 h-auto p-0 text-base font-normal text-yellow-500"
					>
						<Link to={`/register-buddy?company=${company.slug}`}>Be the first</Link>
					</Button>
				</div>
			) : (
				<PagedListStatus list={list} emptyText="No one matches your search." />
			)}
			<BuddyProfile
				buddy={openBuddy}
				findCompany={findCompany}
				onClose={() => setOpenBuddy(null)}
			/>
		</div>
	);
}
