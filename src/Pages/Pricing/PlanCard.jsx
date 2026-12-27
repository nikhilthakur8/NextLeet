import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { GlowingEffect } from "../../components/ui/glowing-effect";
import { MovingBorder } from "../../components/ui/moving-border";

const buttonClass =
	"mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const PlanCard = ({ plan, index, loggedIn, loadingPlan, onBuy }) => {
	const { id, name, price, oldPrice, perMonth, note, recommended } = plan;
	const buttonColors = recommended
		? "bg-yellow-500 text-black hover:bg-yellow-400"
		: "bg-neutral-800 text-neutral-100 hover:bg-neutral-700";

	return (
		<motion.article
			initial={{ opacity: 0, y: 24 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.45, delay: index * 0.1 }}
			className={`relative rounded-2xl p-px ${
				recommended ? "bg-yellow-500/30 md:-my-3" : "bg-neutral-800"
			}`}
		>
			{recommended ? (
				<div className="absolute inset-0 overflow-hidden rounded-2xl">
					<MovingBorder duration={5000} rx="16" ry="16">
						<div className="size-40 bg-[radial-gradient(#facc15_30%,transparent_65%)]" />
					</MovingBorder>
				</div>
			) : (
				<GlowingEffect />
			)}
			<div
				className={`relative flex h-full flex-col rounded-[15px] bg-neutral-950 p-5 md:p-6 ${
					recommended ? "md:py-9" : ""
				}`}
			>
				<div className="flex items-center justify-between">
					<h2 className="text-lg font-semibold text-neutral-100">{name}</h2>
					{recommended && (
						<span className="rounded-full bg-yellow-500/15 px-3 py-1 text-xs font-semibold text-yellow-400">
							Recommended
						</span>
					)}
				</div>
				<p className="mt-1 text-sm text-neutral-400">{note}</p>
				<p className="mt-5 text-4xl font-medium tracking-tight text-neutral-50 md:mt-7 md:text-[2.75rem] md:leading-none">
					₹{price}
				</p>
				<p className="mt-2 flex gap-2.5 text-sm text-neutral-400 md:mt-3">
					<s className="text-neutral-500">₹{oldPrice}</s>
					{perMonth}
				</p>
				{loggedIn ? (
					<button
						onClick={() => onBuy(id)}
						disabled={loadingPlan !== null}
						className={`${buttonClass} ${buttonColors}`}
					>
						{loadingPlan === id ? "Opening payment..." : `Get ${name}`}
					</button>
				) : (
					<Link
						to="/login?redirect_uri=/pricing"
						className={`${buttonClass} ${buttonColors}`}
					>
						Get {name}
					</Link>
				)}
			</div>
		</motion.article>
	);
};
