import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";
import { CardSpotlight } from "../ui/card-spotlight";
import { CompanyLogo } from "./CompanyLogo";
import { CompanySkeletons } from "./CompanySkeletons";

export const CompanyGrid = ({
	companies,
	isFavorite,
	onToggleFavorite,
	disabled,
	loading,
}) => (
	<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{companies.map((company) => {
			const { name, slug, website, totalProblems } = company;
			const favorite = isFavorite(company);
			return (
				<li key={slug} className="relative">
					<CardSpotlight
						as={Link}
						to={`/sheet/${slug}`}
						className="flex items-center gap-4 py-4 pr-14 pl-4"
					>
						<CompanyLogo website={website} className="relative size-11 rounded-lg" />
						<span className="relative min-w-0">
							<span className="block truncate text-lg leading-6 font-semibold text-neutral-100">
								{name}
							</span>
							<span className="text-sm text-neutral-400">
								{totalProblems.toLocaleString("en-IN")}{" "}
								{totalProblems === 1 ? "question" : "questions"}
							</span>
						</span>
					</CardSpotlight>
					<Button
						variant="link"
						size="icon"
						onClick={() => onToggleFavorite(company)}
						disabled={disabled}
						aria-label={`Favourite ${name}`}
						aria-pressed={favorite}
						className="absolute top-1/2 right-4 size-10 -translate-y-1/2 cursor-pointer"
					>
						<Star
							className={cn(
								"size-5 transition-colors",
								favorite
									? "fill-yellow-500 text-yellow-500"
									: "text-neutral-600 hover:text-neutral-300"
							)}
						/>
					</Button>
				</li>
			);
		})}
		{loading && <CompanySkeletons />}
	</ul>
);
