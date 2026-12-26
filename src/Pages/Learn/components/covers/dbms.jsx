/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
import { Arrow, Box, Label, Person, fill, solid } from "./shapes";

function Database({ x, y, width = 56, height = 60 }) {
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

function Table({ x, y, columns, rows, cell = 28, row = 18, children }) {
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

const Shade = (props) => (
	<rect fill="currentColor" fillOpacity="0.3" stroke="none" {...props} />
);

// A person asks the DBMS, and only the DBMS reaches the data
function Introduction() {
	return (
		<>
			<Person x={55} y={75} />
			<Arrow x={85} y={75} length={40} />
			<Box x={135} y={55} width={80} height={40} label="DBMS" />
			<Arrow x={225} y={75} length={40} />
			<Database x={278} y={45} />
		</>
	);
}

// Two entities, a relationship and an attribute
function ErModel() {
	return (
		<>
			<path d="M125 90h20M215 90h20M75 72V48" opacity="0.55" />
			<Box x={25} y={72} width={100} label="Employee" />
			<path d="M180 62l35 28-35 28-35-28z" {...fill} />
			<Label x={180} y={94}>works</Label>
			<Box x={235} y={72} width={100} label="Dept" />
			<ellipse cx="75" cy="33" rx="34" ry="15" {...fill} />
			<Label x={75} y={37}>name</Label>
		</>
	);
}

// A key column in one table points to another table
function RelationalModel() {
	return (
		<>
			<Table x={40} y={39} columns={3} rows={4}>
				<Shade x="40" y="57" width="28" height="54" />
			</Table>
			<Table x={236} y={39} columns={3} rows={4}>
				<Shade x="236" y="57" width="28" height="54" />
			</Table>
			<path d="M236 84h-22a12 12 0 0 0-12 12v18a12 12 0 0 1-12 12H66a12 12 0 0 1-12-12m-6 6l6-7 6 7" opacity="0.7" />
			<circle cx="172" cy="52" r="8" />
			<path d="M180 52h22v7M194 52v5" />
		</>
	);
}

// Two overlapping sets
function RelationalAlgebra() {
	return (
		<>
			<circle cx="150" cy="75" r="48" {...fill} />
			<circle cx="210" cy="75" r="48" {...fill} />
			<path d="M180 37.500a48 48 0 0 1 0 75a48 48 0 0 1 0-75z" fill="currentColor" fillOpacity="0.25" />
			<Label x={126} y={79}>R</Label>
			<Label x={180} y={79}>R ∩ S</Label>
			<Label x={234} y={79}>S</Label>
		</>
	);
}

// One column decides the others
function FunctionalDependencies() {
	return (
		<>
			<Box x={40} y={57} width={90} label="roll_no" />
			<path d="M130 75h45M175 75V31h45m-7-7l7 7-7 7M175 75h45m-7-7l7 7-7 7M175 75v44h45m-7-7l7 7-7 7" opacity="0.55" />
			<Box x={230} y={15} width={90} height={32} label="name" />
			<Box x={230} y={59} width={90} height={32} label="email" />
			<Box x={230} y={103} width={90} height={32} label="dept" />
		</>
	);
}

// One wide table becomes smaller ones
function Normalization() {
	return (
		<>
			<Table x={30} y={39} columns={5} rows={4}>
				<Shade x="86" y="57" width="84" height="18" />
				<Shade x="86" y="93" width="84" height="18" />
			</Table>
			<Arrow x={184} y={75} length={34} />
			<Table x={236} y={17} columns={3} rows={3} />
			<Table x={236} y={83} columns={3} rows={3} />
		</>
	);
}

// Money leaves one account and reaches the other, as one unit
function Transactions() {
	return (
		<>
			<rect x="30" y="22" width="300" height="106" rx="12" strokeDasharray="5 5" opacity="0.55" />
			<Box x={52} y={57} width={86} label="A - 500" />
			<Arrow x={150} y={75} length={60} />
			<Box x={222} y={57} width={86} label="B + 500" />
		</>
	);
}

// Four levels, each stronger than the last
function IsolationLevels() {
	return (
		<>
			{[0, 1, 2, 3].map((i) => (
				<rect
					key={i}
					x={74 + i * 56}
					y={92 - i * 22}
					width="44"
					height={30 + i * 22}
					rx="4"
					fill="currentColor"
					fillOpacity={0.1 + i * 0.1}
				/>
			))}
			<path d="M58 122h244" opacity="0.55" />
		</>
	);
}

// Two transactions, each waiting for the other
function ConcurrencyControl() {
	return (
		<>
			<path d="M133 50q47-28 94 0m-10 1l10-1-3-9M227 100q-47 28-94 0m10-1l-10 1 3 9" opacity="0.55" />
			<circle cx="110" cy="75" r="30" {...fill} />
			<Label x={110} y={79}>T1</Label>
			<circle cx="250" cy="75" r="30" {...fill} />
			<Label x={250} y={79}>T2</Label>
			<rect x="168" y="70" width="24" height="19" rx="3" fill="currentColor" fillOpacity="0.35" />
			<path d="M173 70v-6a7 7 0 0 1 14 0v6" />
		</>
	);
}

// The log brings the database back
function Recovery() {
	return (
		<>
			<rect x="60" y="25" width="84" height="100" rx="6" {...fill} />
			<path d="M74 47h56M74 63h40M74 79h56M74 95h32" opacity="0.7" />
			<Arrow x={158} y={75} length={48} />
			<Database x={228} y={48} width={64} height={56} />
			<path d="M247 84l9 9 17-19" strokeWidth="2.5" />
		</>
	);
}

// A B+ tree with linked leaves
function Indexing() {
	return (
		<>
			<path d="M160 47L84 88M180 47v41M200 47l76 41" opacity="0.55" />
			<Box x={140} y={17} width={80} height={30} label="30 50" />
			<Box x={44} y={92} width={80} height={30} label="10 20" />
			<Box x={140} y={92} width={80} height={30} label="30 40" />
			<Box x={236} y={92} width={80} height={30} label="50 60" />
			<path d="M124 107h16M220 107h16" strokeDasharray="3 3" />
		</>
	);
}

// A key goes through the hash function into one bucket
function Hashing() {
	return (
		<>
			<Label x={52} y={79}>key</Label>
			<Arrow x={76} y={75} length={30} />
			<circle cx="140" cy="75" r="26" {...fill} />
			<Label x={140} y={79}>h(x)</Label>
			<path d="M166 75h30v29h34m-7-7l7 7-7 7" opacity="0.55" />
			{[0, 1, 2, 3].map((i) => (
				<rect
					key={i}
					x="240"
					y={17 + i * 29}
					width="76"
					height="24"
					rx="4"
					fill="currentColor"
					fillOpacity={i === 3 ? 0.35 : 0.1}
				/>
			))}
		</>
	);
}

// Pages move between the disk and memory
function Storage() {
	return (
		<>
			<circle cx="95" cy="75" r="48" {...fill} />
			<circle cx="95" cy="75" r="30" opacity="0.5" />
			<circle cx="95" cy="75" r="7" {...solid} />
			<path d="M156 65h50m-7-7l7 7-7 7M206 87h-50m7-7l-7 7 7 7" opacity="0.55" />
			<rect x="220" y="35" width="96" height="80" rx="6" />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<rect
					key={i}
					x={229 + (i % 3) * 27}
					y={44 + Math.floor(i / 3) * 33}
					width="24"
					height="29"
					rx="3"
					fill="currentColor"
					fillOpacity={[0.35, 0.12, 0.35, 0.12, 0.35, 0.12][i]}
				/>
			))}
		</>
	);
}

// One database becomes three shards
function Scaling() {
	return (
		<>
			<Database x={52} y={43} width={70} height={64} />
			<path d="M136 75h64M168 75V31h32M168 75v44h32" opacity="0.55" />
			{[31, 75, 119].map((y) => (
				<g key={y}>
					<Database x={214} y={y - 10} width={44} height={18} />
					<path d={`M270 ${y}h36`} strokeDasharray="4 4" opacity="0.6" />
				</g>
			))}
		</>
	);
}

export default {
	"introduction-to-dbms": Introduction,
	"er-model": ErModel,
	"relational-model-and-keys": RelationalModel,
	"relational-algebra": RelationalAlgebra,
	"functional-dependencies": FunctionalDependencies,
	normalization: Normalization,
	"transactions-and-acid": Transactions,
	"isolation-levels": IsolationLevels,
	"concurrency-control": ConcurrencyControl,
	recovery: Recovery,
	indexing: Indexing,
	"file-organization-and-hashing": Hashing,
	"storage-and-buffer-management": Storage,
	"sql-vs-nosql-and-scaling": Scaling,
};
