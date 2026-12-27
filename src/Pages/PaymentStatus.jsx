import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import api from "../api/api";
import { Spotlight } from "../components/ui/Spotlight";
import { PLANS } from "./Pricing/plans";

const ICONS = {
	check: ["M8 12.5l2.7 2.7L16 9.5"],
	clock: ["M12 7.5V12l3 2"],
	cross: ["M9 9l6 6", "M15 9l-6 6"],
	question: ["M9.7 9.5a2.4 2.4 0 1 1 3.3 2.3c-.6.3-1 .8-1 1.5", "M12 16.3v.1"],
};

const VIEWS = {
	loading: {
		color: "#facc15",
		title: "Checking your payment",
		text: "This only takes a moment.",
	},
	paid: {
		color: "#22c55e",
		icon: "check",
		title: "You're all set",
		text: "Pro will be on within 2 minutes.",
	},
	unpaid: {
		color: "#facc15",
		icon: "clock",
		title: "Payment not completed",
		text: "We haven't received a payment for this order. If you've just paid, wait a minute and check again.",
		canCheck: true,
		link: "Back to plans",
	},
	expired: {
		color: "#ef4444",
		icon: "cross",
		title: "This order has expired",
		text: "It wasn't paid in time. You can choose a plan and start again.",
		link: "See plans",
	},
	cancelled: {
		color: "#ef4444",
		icon: "cross",
		title: "This order was cancelled",
		text: "You can choose a plan and start again.",
		link: "See plans",
	},
	unknown: {
		color: "#facc15",
		icon: "question",
		title: "We couldn't check your payment",
		text: "If you've already paid, don't pay again. Check your connection and try once more.",
		canCheck: true,
	},
	missing: {
		color: "#ef4444",
		icon: "cross",
		title: "Order not found",
		text: "This link has no order ID.",
		link: "See plans",
	},
};

const STATUS_VIEW = {
	PAID: "paid",
	ACTIVE: "unpaid",
	TERMINATION_REQUESTED: "unpaid",
	EXPIRED: "expired",
	TERMINATED: "cancelled",
};

const buttonClass =
	"flex h-11 w-full cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition-colors";
const primaryClass = `${buttonClass} bg-yellow-500 text-black hover:bg-yellow-400`;
const secondaryClass = `${buttonClass} bg-neutral-800 text-neutral-100 hover:bg-neutral-700`;

const celebrate = async () => {
	const { default: confetti } = await import("canvas-confetti");
	const options = {
		particleCount: 70,
		spread: 65,
		startVelocity: 50,
		colors: ["#facc15", "#22c55e", "#38bdf8", "#f472b6"],
		disableForReducedMotion: true,
	};
	confetti({ ...options, angle: 60, origin: { x: 0, y: 0.75 } });
	confetti({ ...options, angle: 120, origin: { x: 1, y: 0.75 } });
};

const StatusIcon = ({ icon, color }) => (
	<svg
		viewBox="0 0 24 24"
		className="mx-auto size-16"
		fill="none"
		stroke={color}
		strokeWidth="1.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		{icon ? (
			<>
				<motion.circle
					cx="12"
					cy="12"
					r="10"
					initial={{ pathLength: 0 }}
					animate={{ pathLength: 1 }}
					transition={{ duration: 0.5 }}
				/>
				{ICONS[icon].map((d) => (
					<motion.path
						key={d}
						d={d}
						initial={{ pathLength: 0, opacity: 0 }}
						animate={{ pathLength: 1, opacity: 1 }}
						transition={{ duration: 0.3, delay: 0.4 }}
					/>
				))}
			</>
		) : (
			<>
				<circle cx="12" cy="12" r="10" stroke="#262626" />
				<path
					d="M12 2a10 10 0 0 1 10 10"
					className="origin-center animate-spin"
				/>
			</>
		)}
	</svg>
);

const Row = ({ label, children }) => (
	<div className="flex justify-between gap-6 py-2.5">
		<dt className="text-neutral-500">{label}</dt>
		<dd className="text-neutral-200">{children}</dd>
	</div>
);

const OrderIdRow = ({ orderId }) => {
	const [copied, setCopied] = useState(false);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(orderId);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			toast.error("Couldn't copy the order ID.");
		}
	};

	return (
		<div className="flex items-center gap-6 py-2.5">
			<dt className="shrink-0 text-neutral-500">Order ID</dt>
			<dd className="ml-auto flex min-w-0 items-center gap-2 text-neutral-200">
				<span className="max-w-40 truncate" title={orderId}>
					{orderId}
				</span>
				<button
					onClick={copy}
					aria-label="Copy order ID"
					className="-m-1 shrink-0 cursor-pointer p-1 text-neutral-400 transition-colors hover:text-neutral-100"
				>
					{copied ? (
						<Check className="size-4 text-green-500" />
					) : (
						<Copy className="size-4" />
					)}
				</button>
			</dd>
		</div>
	);
};

export const PaymentStatus = () => {
	const [searchParams] = useSearchParams();
	const orderId = searchParams.get("orderId");
	const [view, setView] = useState("loading");
	const [order, setOrder] = useState(null);

	const checkPayment = useCallback(async () => {
		if (!orderId) return setView("missing");
		setView("loading");
		try {
			const { data } = await api.get("/api/payments/cashfree/order-status", {
				params: { orderId },
			});
			setOrder(data.data);
			setView(STATUS_VIEW[data.data.order_status] || "unknown");
		} catch {
			setView("unknown");
		}
	}, [orderId]);

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "Payment Status | NextLeet";
		checkPayment();
	}, [checkPayment]);

	useEffect(() => {
		if (view === "paid") celebrate();
	}, [view]);

	const { color, icon, title, text, canCheck, link } = VIEWS[view];
	const plan = PLANS.find(({ id }) => id === order?.order_tags?.plan);

	return (
		<MotionConfig reducedMotion="user">
			<div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-24">
				<Spotlight />
				<div
					className="relative z-40 w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 text-center md:p-8"
					aria-live="polite"
				>
					<AnimatePresence mode="wait">
						<motion.div
							key={view}
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.25 }}
						>
							<StatusIcon icon={icon} color={color} />
							<h1 className="mt-6 text-2xl font-semibold tracking-tight text-neutral-50">
								{title}
							</h1>
							<p className="mt-2 text-sm leading-relaxed text-balance text-neutral-400">
								{text}
							</p>

							{orderId && (
								<dl className="mt-6 divide-y divide-neutral-800 border-y border-neutral-800 text-sm">
									{view === "paid" && plan && (
										<Row label="Plan">Pro, {plan.name}</Row>
									)}
									{view === "paid" && (
										<Row label="Amount paid">₹{order.order_amount}</Row>
									)}
									<OrderIdRow orderId={orderId} />
								</dl>
							)}

							<div className="mt-6 space-y-3 empty:hidden">
								{view === "paid" && (
									<a href="/" className={primaryClass}>
										Start practising
									</a>
								)}
								{canCheck && (
									<button onClick={checkPayment} className={primaryClass}>
										Check again
									</button>
								)}
								{link && (
									<Link
										to="/pricing"
										className={canCheck ? secondaryClass : primaryClass}
									>
										{link}
									</Link>
								)}
							</div>
						</motion.div>
					</AnimatePresence>
				</div>
			</div>
		</MotionConfig>
	);
};
