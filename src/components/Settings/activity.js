const DAYS_SHOWN = 365;
const LEVEL_STARTS = [1, 3, 5, 8];

const toDay = (date) => {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
};

const countByDay = (dates) => {
	const counts = new Map();
	dates.forEach((date) => {
		const day = toDay(new Date(date));
		counts.set(day, (counts.get(day) || 0) + 1);
	});
	return counts;
};

export const getDays = (solvedDates) => {
	const counts = countByDay(solvedDates);
	const today = new Date();
	return Array.from({ length: DAYS_SHOWN }, (_, index) => {
		const date = toDay(
			new Date(
				today.getFullYear(),
				today.getMonth(),
				today.getDate() - (DAYS_SHOWN - 1 - index)
			)
		);
		const count = counts.get(date) || 0;
		const level = LEVEL_STARTS.filter((start) => count >= start).length;
		return { date, count, level };
	});
};

export const getSummary = (days) => {
	let streak = 0;
	let maxStreak = 0;
	days.forEach(({ count }) => {
		streak = count > 0 ? streak + 1 : 0;
		maxStreak = Math.max(maxStreak, streak);
	});
	return {
		solved: days.reduce((total, { count }) => total + count, 0),
		activeDays: days.filter(({ count }) => count > 0).length,
		maxStreak,
	};
};

export const getDaysAgo = (date) => {
	const startOfDay = (value) => new Date(value).setHours(0, 0, 0, 0);
	const days = Math.round(
		(startOfDay(Date.now()) - startOfDay(date)) / (24 * 60 * 60 * 1000)
	);
	if (days <= 0) return "Today";
	if (days === 1) return "Yesterday";
	if (days < 30) return `${days} days ago`;
	return new Date(date).toLocaleDateString("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
};
