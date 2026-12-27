import { Link } from "react-router-dom";
import { useUserContext } from "../../context/context";
import { PlanGrid } from "../../Pages/Pricing/PlanGrid";
import { PLANS } from "../../Pages/Pricing/plans";

const HIDDEN_FOR = ["cashfree", "international"];

export const PricingSection = () => {
	const { userData } = useUserContext();
	const subscription = userData?.subscription;
	if (subscription?.isActive && HIDDEN_FOR.includes(subscription.source))
		return null;

	return (
		<section className="mx-auto w-full max-w-6xl px-5">
			<div className="text-center">
				<h2 className="text-3xl font-bold tracking-tight text-neutral-100 md:text-4xl">
					Pro from ₹{PLANS[0].price}
				</h2>
				<p className="mt-3 text-neutral-400">
					Pay once, no auto-renewal.{" "}
					<Link to="/pricing" className="whitespace-nowrap text-yellow-500 hover:underline">
						Questions about Pro?
					</Link>
				</p>
			</div>
			<PlanGrid />
		</section>
	);
};
