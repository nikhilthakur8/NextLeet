import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ContainerScroll } from "../ui/container-scroll-animation";
import { ContainerTextFlip } from "../ui/container-text-flip";
import { HoverBorderGradient } from "../ui/hover-border-gradient";
import { Spotlight } from "../ui/Spotlight";
import { COMPANIES } from "./companies";
import { SheetPreview } from "./SheetPreview";

const HERO_COMPANIES = COMPANIES.slice(0, 6);

const pickCompanies = () => {
	const start = Math.floor(Math.random() * HERO_COMPANIES.length);
	return [...HERO_COMPANIES.slice(start), ...HERO_COMPANIES.slice(0, start)];
};

export const Hero = () => {
	const [companies] = useState(pickCompanies);
	const [names] = useState(() => companies.map(({ name }) => name));

	return (
		<section className="relative overflow-hidden px-5 pt-28 pb-10 md:pt-36">
			<div className="absolute inset-x-0 top-0 hidden h-[40rem] overflow-hidden sm:block">
				<Spotlight />
			</div>
			<ContainerScroll
				titleComponent={
					<div className="relative z-40 mx-auto max-w-4xl text-center">
						<Link
							to="/learn"
							className="group inline-flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 py-1 pr-3 pl-1 text-sm text-neutral-200 transition-colors hover:border-yellow-500/60"
						>
							<span className="rounded-full bg-yellow-500 px-2 py-0.5 text-xs font-semibold text-black">
								New
							</span>
							Learn CS concepts
							<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
						</Link>
						<h1 className="mt-6 text-3xl leading-snug font-bold tracking-tight text-neutral-50 md:text-6xl md:leading-[1.2]">
							<span className="sr-only">
								Know what companies ask before your interview
							</span>
							<span aria-hidden="true">
								Know what <br className="md:hidden" />
								<ContainerTextFlip words={names} /> asks
								<br /> before your interview
							</span>
						</h1>
						<p className="mx-auto mt-5 max-w-xl text-balance text-neutral-400 md:text-lg">
							LeetCode questions asked by 470 companies, sorted by how often
							they come up.
						</p>
						<div className="mt-8">
							<HoverBorderGradient as={Link} to="/search/sheet">
								Where will you work next?
								<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
							</HoverBorderGradient>
						</div>
					</div>
				}
			>
				<SheetPreview company={companies[0]} />
			</ContainerScroll>
		</section>
	);
};
