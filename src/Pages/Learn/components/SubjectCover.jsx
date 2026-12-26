// The drawing at the top of a subject's card. Add one here for a new subject.
const COVERS = {
	"system-design": { color: "bg-[#0d2136] text-[#7db9ee]", Drawing: Servers },
	oop: { color: "bg-[#25173a] text-[#c3a0f0]", Drawing: ClassDiagram },
	dbms: { color: "bg-[#10291d] text-[#86d6ab]", Drawing: Tables },
};

export function SubjectCover({ slug }) {
	const { color, Drawing } = COVERS[slug];
	return (
		<div className={`overflow-hidden rounded-t-[11px] ${color}`}>
			<svg
				viewBox="0 0 360 170"
				className="block w-full"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<Drawing />
			</svg>
		</div>
	);
}

// A client, a load balancer, three servers and a database
function Servers() {
	return (
		<>
			<g opacity="0.55">
				<path d="M78 85h40M166 85h16M182 85V41h18M182 85h18M182 85v44h18M250 41h16v44M250 85h34M250 129h16V85" />
			</g>
			<rect x="30" y="66" width="48" height="32" rx="4" />
			<path d="M44 106h20M54 98v8" />
			<circle cx="142" cy="85" r="24" fill="currentColor" fillOpacity="0.14" />
			<path d="M131 85h22M147 79l6 6-6 6M137 79l-6 6 6 6" />
			{[41, 85, 129].map((y) => (
				<g key={y}>
					<rect x="200" y={y - 14} width="50" height="28" rx="4" fill="currentColor" fillOpacity="0.14" />
					<circle cx="211" cy={y} r="2" fill="currentColor" stroke="none" />
					<path d={`M220 ${y}h20`} />
				</g>
			))}
			<path d="M284 66v38c0 5 10 9 23 9s23-4 23-9V66" fill="currentColor" fillOpacity="0.14" />
			<ellipse cx="307" cy="66" rx="23" ry="9" />
			<path d="M284 85c0 5 10 9 23 9s23-4 23-9" />
		</>
	);
}

// A parent class with two child classes
function ClassDiagram() {
	return (
		<>
			<path d="M180 82v12M105 106V94h150v12" opacity="0.55" />
			<path d="M180 68l8 14h-16z" />
			<ClassBox x={130} y={18} name="Shape" method="area()" />
			<ClassBox x={55} y={106} name="Circle" method="area()" />
			<ClassBox x={205} y={106} name="Square" method="area()" />
		</>
	);
}

function ClassBox({ x, y, name, method }) {
	return (
		<g>
			<rect x={x} y={y} width="100" height="50" rx="4" fill="currentColor" fillOpacity="0.14" />
			<path d={`M${x} ${y + 24}h100`} />
			<g fill="currentColor" stroke="none" fontSize="12" textAnchor="middle">
				<text x={x + 50} y={y + 16} fontWeight="600">
					{name}
				</text>
				<text x={x + 50} y={y + 41} fontFamily="ui-monospace, Menlo, monospace" fontSize="11">
					{method}
				</text>
			</g>
		</g>
	);
}

// Two tables joined by a key
function Tables() {
	return (
		<>
			<path d="M150 71h30v45h30m-7-6l7 6-7 6" opacity="0.55" />
			<TableBox x={50} y={26} />
			<TableBox x={210} y={71} />
		</>
	);
}

function TableBox({ x, y }) {
	return (
		<>
			<rect x={x} y={y} width="100" height="72" rx="4" fill="currentColor" fillOpacity="0.14" />
			<rect x={x} y={y + 36} width="33" height="18" fill="currentColor" fillOpacity="0.35" stroke="none" />
			<path d={`M${x} ${y + 18}h100M${x + 33} ${y + 18}v54M${x + 66} ${y + 18}v54`} />
			<path d={`M${x} ${y + 36}h100M${x} ${y + 54}h100`} opacity="0.5" />
		</>
	);
}
