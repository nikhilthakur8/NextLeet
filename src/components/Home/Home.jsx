import { useEffect } from "react";
import { BuddySection } from "./BuddySection";
import { CompanyRow } from "./CompanyRow";
import { Features } from "./Features";
import { Hero } from "./Hero";
import { PricingSection } from "./PricingSection";

export const Home = () => {
	useEffect(() => {
		document.title = "NextLeet: Company-Wise LeetCode Questions";
		window.scrollTo(0, 0);
	}, []);

	return (
		<div className="flex flex-col gap-24 pb-24 md:gap-36 md:pb-32">
			<Hero />
			<CompanyRow />
			<Features />
			<BuddySection />
			<PricingSection />
		</div>
	);
};
