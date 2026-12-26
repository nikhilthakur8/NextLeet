/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
// Shapes shared by the chapter drawings. A drawing is 360 x 150.
export const fill = { fill: "currentColor", fillOpacity: 0.14 };
export const solid = { fill: "currentColor", stroke: "none" };

export function Label({ x, y, children }) {
	return (
		<text
			{...solid}
			x={x}
			y={y}
			fontSize="12"
			textAnchor="middle"
			fontFamily="ui-monospace, Menlo, monospace"
		>
			{children}
		</text>
	);
}

export function Box({ x, y, width = 90, height = 36, label, ...props }) {
	return (
		<>
			<rect x={x} y={y} width={width} height={height} rx="5" {...fill} {...props} />
			<Label x={x + width / 2} y={y + height / 2 + 4}>
				{label}
			</Label>
		</>
	);
}

export function Person({ x, y }) {
	return (
		<>
			<circle cx={x} cy={y - 14} r="9" {...fill} />
			<path d={`M${x - 17} ${y + 18}a17 17 0 0 1 34 0z`} {...fill} />
		</>
	);
}

export function Server({ x, y }) {
	return (
		<>
			<rect x={x} y={y} width="50" height="28" rx="4" {...fill} />
			<circle cx={x + 11} cy={y + 14} r="2" {...solid} />
			<path d={`M${x + 20} ${y + 14}h20`} />
		</>
	);
}

export function Phone({ x, y }) {
	return (
		<>
			<rect x={x} y={y} width="34" height="60" rx="6" {...fill} />
			<path d={`M${x + 13} ${y + 53}h8`} />
		</>
	);
}

export function Arrow({ x, y, length = 40 }) {
	return (
		<path
			d={`M${x} ${y}h${length}m-7 -7l7 7l-7 7`}
			opacity="0.55"
		/>
	);
}

export function Database({ x, y, width = 56, height = 60 }) {
	const rx = width / 2;
	return (
		<>
			<path
				d={`M${x} ${y}v${height}c0 5 ${rx * 0.45} 9 ${rx} 9s${rx} -4 ${rx} -9v${-height}`}
				{...fill}
			/>
			<ellipse cx={x + rx} cy={y} rx={rx} ry="9" {...fill} />
		</>
	);
}

export function Table({ x, y, columns, rows, cell = 28, row = 18, children }) {
	const width = columns * cell;
	const height = rows * row;
	const lines = [
		...Array.from({ length: columns - 1 }, (_, i) => `M${x + (i + 1) * cell} ${y}v${height}`),
		...Array.from({ length: rows - 1 }, (_, i) => `M${x} ${y + (i + 1) * row}h${width}`),
	];
	return (
		<>
			{children}
			<rect x={x} y={y} width={width} height={height} rx="4" />
			<path d={`M${x} ${y + row}v-${row - 4}a4 4 0 0 1 4-4h${width - 8}a4 4 0 0 1 4 4v${row - 4}z`} {...fill} stroke="none" />
			<path d={lines.join("")} opacity="0.5" />
		</>
	);
}

export const Shade = (props) => (
	<rect fill="currentColor" fillOpacity="0.3" stroke="none" {...props} />
);
