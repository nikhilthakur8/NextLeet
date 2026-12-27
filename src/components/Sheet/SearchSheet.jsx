import { useEffect, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { getCompaniesPage } from "../../api/companies";
import { SearchBar } from "../SearchBar";
import { Button } from "../ui/button";
import { CompanyGrid } from "./CompanyGrid";
import { CompanyLogo } from "./CompanyLogo";
import { PagedListStatus } from "./PagedListStatus";
import { useFavorites } from "./useFavorites";
import { usePagedList } from "./usePagedList";

const SEARCH_DELAY = 300;
const SEARCH_EXAMPLES = ["Google", "Goldman Sachs", "Zoho"];

const Favorites = ({ companies, onRemove }) => (
	<section className="mt-10">
		<h2 className="text-sm font-medium text-neutral-400">Your favourites</h2>
		<ul className="mt-3 flex flex-wrap gap-2">
			{companies.map((company) => (
				<li
					key={company.slug}
					className="flex items-center rounded-full border border-neutral-800 bg-neutral-950 text-sm text-neutral-100 transition-colors hover:border-neutral-600"
				>
					<Link to={`/sheet/${company.slug}`} className="flex items-center gap-2 py-2 pl-3">
						<CompanyLogo website={company.website} className="size-5 rounded-full" />
						{company.name}
					</Link>
					<Button
						variant="link"
						size="icon"
						onClick={() => onRemove(company)}
						aria-label={`Remove ${company.name} from favourites`}
						className="w-9 cursor-pointer text-neutral-500 hover:text-neutral-100"
					>
						<X className="size-4" />
					</Button>
				</li>
			))}
		</ul>
	</section>
);

export const SearchSheet = () => {
	const [search, setSearch] = useState("");
	const [query] = useDebounceValue(search.trim(), SEARCH_DELAY);
	const list = usePagedList(getCompaniesPage, { search: query });
	const { favorites, isFavorite, toggleFavorite, disabled } = useFavorites();

	useEffect(() => {
		document.title = "Companies | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	return (
		<div className="mx-auto min-h-svh w-full max-w-6xl px-5 pt-28 md:pt-36">
			<div className="text-center">
				<h1 className="text-[min(2.5rem,10vw)] leading-[1.1] font-bold tracking-tight text-neutral-100 md:text-5xl md:leading-none">
					Where do <br className="md:hidden" />
					you want to work?
				</h1>
				<p className="mt-4 hidden text-neutral-400 md:block">
					Check the questions they ask before your interview.
				</p>
				<div className="mx-auto mt-8 max-w-xl text-left">
					<SearchBar
						value={search}
						onChange={setSearch}
						label="Search companies"
						examples={SEARCH_EXAMPLES}
					/>
				</div>
			</div>

			{!search.trim() && favorites.length > 0 && (
				<Favorites companies={favorites} onRemove={toggleFavorite} />
			)}

			<div className="mt-10">
				<CompanyGrid
					companies={list.items}
					isFavorite={isFavorite}
					onToggleFavorite={toggleFavorite}
					disabled={disabled}
					loading={list.loadingRows}
				/>
				<PagedListStatus list={list} emptyText={`No company matches “${query}”.`} />
			</div>
		</div>
	);
};
