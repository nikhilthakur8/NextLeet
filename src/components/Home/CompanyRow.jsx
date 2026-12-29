import { Link } from "react-router-dom";
import Marquee from "react-fast-marquee";
import { useReducedMotion } from "motion/react";
import { COMPANIES } from "./companies";

export const CompanyRow = () => {
	const reducedMotion = useReducedMotion();

	return (
		<section>
			<div className="px-5 text-center">
				<h2 className="text-3xl font-bold tracking-tight text-neutral-100 md:text-4xl">
					Pick a company and start
				</h2>
				<p className="mt-3 text-neutral-400">
					Each one has its own list of questions.{" "}
					<Link to="/search/sheet" className="whitespace-nowrap text-yellow-500 hover:underline">
						See all 470
					</Link>
				</p>
			</div>
			<div className="mx-auto mt-10 max-w-6xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
				<Marquee speed={35} pauseOnHover play={!reducedMotion}>
					{COMPANIES.map(({ name, slug, logo, problems }) => (
						<Link
							key={slug}
							to={`/sheet/${slug}`}
							className="mr-4 flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-950 py-4 pr-8 pl-4 transition-colors hover:border-neutral-600"
						>
							<img src={logo} alt="" loading="lazy" className="size-11 rounded-lg bg-white" />
							<span>
								<span className="block font-semibold text-neutral-100">{name}</span>
								<span className="text-sm text-neutral-400">
									{problems.toLocaleString("en-IN")}+ questions
								</span>
							</span>
						</Link>
					))}
				</Marquee>
			</div>
		</section>
	);
};
