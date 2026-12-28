import { useEffect, useMemo, useRef } from "react";
import { ActivityCalendar } from "react-activity-calendar";
import "react-activity-calendar/tooltips.css";
import { Skeleton } from "../ui/skeleton";
import { getDays, getSummary } from "./activity";

const THEME = {
	dark: [
		"var(--color-neutral-800)",
		"var(--color-green-900)",
		"var(--color-green-700)",
		"var(--color-green-500)",
		"var(--color-green-300)",
	],
};
const TOOLTIPS = {
	activity: {
		text: ({ count, date }) =>
			`${count || "No"} ${count === 1 ? "question" : "questions"} on ${new Date(
				`${date}T00:00`
			).toLocaleDateString("en-IN", {
				day: "numeric",
				month: "short",
				year: "numeric",
			})}`,
	},
};

const Stat = ({ label, value }) => (
	<p>
		{label} <span className="text-neutral-100 tabular-nums">{value}</span>
	</p>
);

export const ActivityCard = ({ solvedDates }) => {
	const calendarRef = useRef(null);
	const days = useMemo(() => solvedDates && getDays(solvedDates), [solvedDates]);

	useEffect(() => {
		const scroller = calendarRef.current?.querySelector(
			".react-activity-calendar__scroll-container"
		);
		if (scroller) scroller.scrollLeft = scroller.scrollWidth;
	}, [days]);

	if (!days) return <Skeleton className="h-52 rounded-xl bg-neutral-900" />;

	const { solved, activeDays, maxStreak } = getSummary(days);
	return (
		<section
			aria-label="Your activity"
			className="rounded-xl border border-neutral-800 bg-neutral-950 p-5"
		>
			<div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm text-neutral-400">
				<h2>
					<span className="text-base font-medium text-neutral-100 tabular-nums">
						{solved}
					</span>{" "}
					solved in the past year
				</h2>
				<div className="flex gap-6">
					<Stat label="Active days" value={activeDays} />
					<Stat label="Best streak" value={maxStreak} />
				</div>
			</div>
			<ActivityCalendar
				ref={calendarRef}
				data={days}
				theme={THEME}
				colorScheme="dark"
				tooltips={TOOLTIPS}
				blockSize={11}
				blockMargin={4}
				fontSize={12}
				showTotalCount={false}
				className="mx-auto text-neutral-400"
			/>
		</section>
	);
};
