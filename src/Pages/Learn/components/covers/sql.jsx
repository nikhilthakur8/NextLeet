/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
import { Arrow, Box, Label, Shade, Table, fill } from "./shapes";

// Some rows of a table are chosen
function Select() {
	return (
		<>
			<Table x={45} y={30} columns={3} rows={5}>
				<Shade x="45" y="66" width="84" height="18" />
				<Shade x="45" y="102" width="84" height="18" />
			</Table>
			<Arrow x={150} y={75} length={50} />
			<Table x={225} y={48} columns={3} rows={3}>
				<Shade x="225" y="66" width="84" height="36" />
			</Table>
		</>
	);
}

// A comparison with NULL is unknown
function Null() {
	return (
		<>
			<Box x={45} y={57} width={70} label="NULL" strokeDasharray="4 4" />
			<Label x={135} y={79}>=</Label>
			<Box x={155} y={57} width={70} label="NULL" strokeDasharray="4 4" />
			<Arrow x={240} y={75} length={30} />
			<circle cx="300" cy="75" r="20" {...fill} />
			<Label x={300} y={79}>?</Label>
		</>
	);
}

// One value takes one of three branches
function Case() {
	return (
		<>
			<path d="M125 75h45M170 33v84M170 33h40M170 75h40M170 117h40" opacity="0.55" />
			<Box x={45} y={57} width={80} label="CASE" />
			<Box x={210} y={18} width={100} height={30} label="high" />
			<Box x={210} y={60} width={100} height={30} label="medium" />
			<Box x={210} y={102} width={100} height={30} label="low" />
		</>
	);
}

// Rows fall into groups, and each group gives one value
function GroupBy() {
	return (
		<>
			{[22, 60, 98].map((y, i) => (
				<g key={y}>
					<rect x="45" y={y} width="110" height="12" rx="3" {...fill} />
					<rect x="45" y={y + 17} width="110" height="12" rx="3" {...fill} />
					<Arrow x={175} y={y + 15} length={45} />
					<Box x={240} y={y} width={75} height={30} label={["SUM", "AVG", "COUNT"][i]} />
				</g>
			))}
		</>
	);
}

// Two circles that overlap
function Joins() {
	return (
		<>
			<circle cx="150" cy="75" r="50" {...fill} />
			<circle cx="210" cy="75" r="50" {...fill} />
			<path d="M180 35a50 50 0 0 1 0 80a50 50 0 0 1 0-80z" fill="currentColor" fillOpacity="0.3" />
			<Label x={128} y={79}>A</Label>
			<Label x={232} y={79}>B</Label>
		</>
	);
}

// A query inside a query
function Subqueries() {
	return (
		<>
			<rect x="60" y="20" width="240" height="110" rx="6" {...fill} />
			<Label x={110} y={47}>SELECT</Label>
			<rect x="125" y="60" width="155" height="52" rx="6" {...fill} />
			<Label x={202} y={90}>(SELECT ...)</Label>
		</>
	);
}

// Two results, one on top of the other
function SetOperations() {
	return (
		<>
			<Table x={55} y={18} columns={3} rows={3} />
			<Table x={55} y={80} columns={3} rows={3}>
				<Shade x="55" y="98" width="84" height="36" />
			</Table>
			<Arrow x={160} y={75} length={45} />
			<Table x={225} y={30} columns={3} rows={5}>
				<Shade x="225" y="84" width="84" height="36" />
			</Table>
		</>
	);
}

// A tree that a recursive query walks through
function Ctes() {
	return (
		<>
			<path d="M180 44v14M110 72V58h140v14M75 108V96h70v12M110 96v-4" opacity="0.55" />
			<Box x={145} y={18} width={70} height={26} label="1" />
			<Box x={75} y={68} width={70} height={26} label="2" />
			<Box x={215} y={68} width={70} height={26} label="2" />
			<Box x={45} y={108} width={60} height={26} label="3" />
			<Box x={115} y={108} width={60} height={26} label="3" />
		</>
	);
}

// Every row stays, and a rank is added
function WindowFunctions() {
	return (
		<>
			{[1, 2, 3].map((rank, i) => (
				<g key={rank}>
					<rect x="70" y={24 + i * 36} width={170 - i * 45} height="28" rx="4" {...fill} />
					<circle cx="280" cy={38 + i * 36} r="13" {...fill} />
					<Label x={280} y={42 + i * 36}>{rank}</Label>
				</g>
			))}
		</>
	);
}

// One row is added, one is changed and one is removed
function Changes() {
	return (
		<>
			<Table x={70} y={30} columns={5} rows={5}>
				<Shade x="70" y="66" width="140" height="18" />
			</Table>
			<path d="M245 57h14M252 50v14" />
			<path d="M245 79l10-10l5 5l-10 10h-5z" {...fill} />
			<path d="M245 111h14" />
		</>
	);
}

// A foreign key points to a primary key
function Constraints() {
	return (
		<>
			<Table x={45} y={39} columns={3} rows={4}>
				<Shade x="101" y="57" width="28" height="54" />
			</Table>
			<path d="M129 84h50v-18h52m-7 -7l7 7l-7 7" opacity="0.6" />
			<Table x={236} y={39} columns={3} rows={4}>
				<Shade x="236" y="57" width="28" height="54" />
			</Table>
			<Label x={115} y={130}>FK</Label>
			<Label x={250} y={130}>PK</Label>
		</>
	);
}

// A view shows only some of the columns
function Views() {
	return (
		<>
			<Table x={45} y={39} columns={4} rows={4}>
				<Shade x="45" y="57" width="56" height="54" />
			</Table>
			<Arrow x={175} y={75} length={40} />
			<g strokeDasharray="4 4">
				<Table x={240} y={39} columns={2} rows={4} />
			</g>
		</>
	);
}

// A long bar and a short one: before and after an index
function Performance() {
	return (
		<>
			<Label x={78} y={56}>scan</Label>
			<rect x="110" y="38" width="205" height="28" rx="4" {...fill} />
			<Label x={78} y={104}>index</Label>
			<rect x="110" y="86" width="24" height="28" rx="4" fill="currentColor" fillOpacity="0.35" />
		</>
	);
}

// A question and its query
function InterviewQueries() {
	return (
		<>
			<path d="M50 28h110a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H80l-14 14V76H50a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6z" {...fill} />
			<Label x={105} y={56}>2nd highest?</Label>
			<rect x="185" y="62" width="130" height="62" rx="6" {...fill} />
			<Label x={250} y={88}>SELECT</Label>
			<path d="M205 104h90" opacity="0.55" />
		</>
	);
}

export default {
	"select-where-order-by": Select,
	"filtering-and-null": Null,
	"functions-and-case": Case,
	"group-by-and-having": GroupBy,
	joins: Joins,
	subqueries: Subqueries,
	"set-operations": SetOperations,
	"ctes-and-recursion": Ctes,
	"window-functions": WindowFunctions,
	"insert-update-delete": Changes,
	"tables-and-constraints": Constraints,
	"views-procedures-and-triggers": Views,
	"query-performance": Performance,
	"classic-interview-queries": InterviewQueries,
};
