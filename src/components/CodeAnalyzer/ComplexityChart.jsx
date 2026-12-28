import {
	CategoryScale,
	Chart as ChartJS,
	LineElement,
	LinearScale,
	PointElement,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LineElement, LinearScale, PointElement);

const SIZES = Array.from({ length: 50 }, (_, index) => index + 1);
const CURVES = [
	{ type: "constant", label: "O(1)", getValue: () => 2 },
	{ type: "logarithmic", label: "O(log n)", getValue: (n) => Math.log2(n) * 1.7 },
	{ type: "linear", label: "O(n)", getValue: (n) => n },
	{ type: "linearithmic", label: "O(n log n)", getValue: (n) => n * Math.log2(n) * 0.6 },
	{ type: "quadratic", label: "O(n²)", getValue: (n) => n * n },
];
const LINE_COLOR = "#404040";
const AXIS = {
	max: 50,
	grid: { display: false },
	ticks: { display: false },
	border: { color: LINE_COLOR },
};
const OPTIONS = {
	maintainAspectRatio: false,
	events: [],
	elements: { point: { radius: 0 } },
	scales: { x: AXIS, y: { ...AXIS, min: 0 } },
};

const toDataset = ({ getValue }, style) => ({
	data: SIZES.map(getValue),
	borderColor: LINE_COLOR,
	borderWidth: 1.5,
	order: 2,
	...style,
});

export const ComplexityChart = ({ result }) => {
	const lines = [
		{
			label: "Time",
			value: result.timeComplexity,
			type: result.timeComplexityType,
			style: { borderColor: "#eab308", borderWidth: 3, order: 1 },
		},
		{
			label: "Space",
			value: result.spaceComplexity,
			type: result.spaceComplexityType,
			style: {
				borderColor: "#38bdf8",
				borderWidth: 3,
				borderDash: [6, 6],
				order: 0,
			},
		},
	].map((line) => ({
		...line,
		curve: CURVES.find(({ type }) => type === line.type),
	}));
	const missing = lines.filter(({ curve }) => !curve);
	const data = {
		labels: SIZES,
		datasets: [
			...CURVES.map((curve) => toDataset(curve)),
			...lines
				.filter(({ curve }) => curve)
				.map(({ curve, style }) => toDataset(curve, style)),
		],
	};

	return (
		<div>
			<ul className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-neutral-200">
				{lines.map(({ label, value, style }) => (
					<li key={label} className="flex items-center gap-2">
						<span
							className="w-5 border-t-[3px]"
							style={{
								borderColor: style.borderColor,
								borderStyle: style.borderDash ? "dashed" : "solid",
							}}
						/>
						{label} {value}
					</li>
				))}
			</ul>
			<div className="h-44" aria-hidden="true">
				<Line data={data} options={OPTIONS} />
			</div>
			<ul className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-neutral-500">
				{CURVES.map(({ type, label }) => (
					<li
						key={type}
						style={{
							color: lines.find((line) => line.type === type)?.style.borderColor,
						}}
					>
						{label}
					</li>
				))}
			</ul>
			{missing.length > 0 && (
				<p className="mt-2 text-sm text-neutral-400">
					Not on the graph:{" "}
					{missing.map(({ label, value }) => `${label} ${value}`).join(", ")}
				</p>
			)}
		</div>
	);
};
