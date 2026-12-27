export const TIMEFRAMES = [
	{ value: "thirtyDays", label: "Last 30 days" },
	{ value: "threeMonths", label: "Last 3 months" },
	{ value: "sixMonths", label: "Last 6 months" },
	{ value: "moreThanSixMonths", label: "Over 6 months ago" },
];

export const getLastAsked = (timeframes) =>
	TIMEFRAMES.find(({ value }) => timeframes.includes(value))?.label ||
	"Over a year ago";
