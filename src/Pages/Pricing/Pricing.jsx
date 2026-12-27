import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { MotionConfig } from "motion/react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "../../components/ui/accordion";
import { useUserContext } from "../../context/context";
import { PlanCard } from "./PlanCard";
import { FAQS, FEATURES, PLANS } from "./plans";
import { useCheckout } from "./useCheckout";

export const Pricing = () => {
	const { userData } = useUserContext();
	const { buy, loadingPlan } = useCheckout();
	const isInternational = userData?.subscription?.source === "international";

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "Pricing | NextLeet";
	}, []);

	return (
		<MotionConfig reducedMotion="user">
			<div className="mx-auto min-h-svh max-w-6xl px-5 pt-28 pb-20 text-neutral-300 md:pt-36">
				<header className="text-center">
					<h1 className="text-3xl font-bold tracking-tight text-neutral-100 md:text-5xl">
						Get ready for your next interview
					</h1>
					<p className="mt-4 text-neutral-400">
						{isInternational
							? "Pro is free in your country right now. You don't need to buy a plan."
							: "Every plan includes all of Pro. Pay once, no auto-renewal."}
					</p>
				</header>

				{!isInternational && (
					<>
						<div className="mt-10 grid gap-4 md:mt-16 md:gap-5 md:grid-cols-3">
							{PLANS.map((plan, index) => (
								<PlanCard
									key={plan.id}
									plan={plan}
									index={index}
									loggedIn={Boolean(userData)}
									loadingPlan={loadingPlan}
									onBuy={buy}
								/>
							))}
						</div>
						<p className="mt-10 text-center text-xs text-neutral-500 md:mt-12">
							By buying a plan, you agree to our{" "}
							<Link to="/terms" className="underline hover:text-neutral-300">
								Terms
							</Link>{" "}
							and{" "}
							<Link
								to="/privacy-policy"
								className="underline hover:text-neutral-300"
							>
								Privacy Policy
							</Link>
							. Purchases can't be refunded.
						</p>
					</>
				)}

				<section className="mx-auto mt-16 max-w-2xl">
					<h2 className="mb-5 text-2xl font-semibold text-neutral-100">
						What you get with Pro
					</h2>
					<ul className="grid gap-3 text-neutral-300 sm:grid-cols-2">
						{FEATURES.map((feature) => (
							<li key={feature} className="flex gap-2.5 text-sm">
								<Check className="mt-0.5 size-4 shrink-0 text-yellow-400" />
								{feature}
							</li>
						))}
					</ul>
				</section>

				<section className="mx-auto mt-16 max-w-2xl">
					<h2 className="mb-4 text-2xl font-semibold text-neutral-100">
						Questions
					</h2>
					<Accordion type="single" collapsible>
						{FAQS.map(({ question, answer }) => (
							<AccordionItem
								key={question}
								value={question}
								className="border-neutral-800"
							>
								<AccordionTrigger className="cursor-pointer text-base text-neutral-100">
									{question}
								</AccordionTrigger>
								<AccordionContent className="text-neutral-400">
									{answer}
								</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>
				</section>
			</div>
		</MotionConfig>
	);
};
