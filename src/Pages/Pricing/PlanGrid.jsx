import { MotionConfig } from "motion/react";
import { useUserContext } from "../../context/context";
import { PlanCard } from "./PlanCard";
import { PLANS } from "./plans";
import { useCheckout } from "./useCheckout";

export const PlanGrid = () => {
	const { userData } = useUserContext();
	const { buy, loadingPlan } = useCheckout();

	return (
		<MotionConfig reducedMotion="user">
			<div className="mt-10 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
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
		</MotionConfig>
	);
};
