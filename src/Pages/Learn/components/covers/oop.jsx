/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
import { Box, Label, Person, fill, solid } from "./shapes";

// One dashed blueprint, two real objects
function ClassesAndObjects() {
	return (
		<>
			<Box x={50} y={50} width={100} height={50} label="Car" strokeDasharray="5 5" fillOpacity="0" />
			<path d="M150 75h30M180 75V43h30M180 75v32h30" opacity="0.55" />
			<Box x={210} y={25} width={100} label="myCar" />
			<Box x={210} y={89} width={100} label="yourCar" />
		</>
	);
}

// Locked data, reachable only through two methods
function Encapsulation() {
	return (
		<>
			<rect x="105" y="25" width="150" height="100" rx="16" {...fill} />
			<rect x="164" y="70" width="32" height="26" rx="4" fill="currentColor" fillOpacity="0.35" />
			<path d="M171 70v-8a9 9 0 0 1 18 0v8" />
			<circle cx="180" cy="83" r="2.5" {...solid} />
			<path d="M105 75H88M255 75h17" />
			<Label x={60} y={79}>get()</Label>
			<Label x={300} y={79}>set()</Label>
		</>
	);
}

// A simple button in front, the machinery hidden behind
function Abstraction() {
	const gear = (x, y, r) => (
		<g key={x}>
			<circle cx={x} cy={y} r={r} strokeDasharray="6 5" strokeWidth="6" strokeLinecap="butt" />
			<circle cx={x} cy={y} r={r - 5} />
			<circle cx={x} cy={y} r="4" />
		</g>
	);
	return (
		<>
			<Box x={45} y={55} width={100} height={40} label="start()" />
			<path d="M145 75h32" opacity="0.55" />
			<g opacity="0.4">
				<rect x="180" y="22" width="135" height="106" rx="8" strokeDasharray="5 5" />
				{gear(226, 64, 22)}
				{gear(270, 90, 18)}
			</g>
		</>
	);
}

// The child has everything the parent has, plus its own part
function Inheritance() {
	return (
		<>
			<Box x={50} y={42} width={100} label="Animal" />
			<Label x={100} y={98}>eat()</Label>
			<path d="M150 60l12-7v14z" />
			<path d="M162 60h48" />
			<Box x={210} y={24} width={100} label="Dog" />
			<path d="M210 60v64a4 4 0 0 0 4 4h92a4 4 0 0 0 4-4V60" />
			<Label x={260} y={84}>eat()</Label>
			<path d="M210 94h100" opacity="0.4" />
			<Label x={260} y={115}>bark()</Label>
		</>
	);
}

// One call, three answers
function Polymorphism() {
	return (
		<>
			<Box x={45} y={57} width={90} label="speak()" />
			<path d="M135 75h45M180 75V33h35M180 75h35M180 75v42h35" opacity="0.55" />
			<Box x={215} y={18} width={90} height={30} label="Woof" />
			<Box x={215} y={60} width={90} height={30} label="Meow" />
			<Box x={215} y={102} width={90} height={30} label="Moo" />
		</>
	);
}

// Any plug that fits the socket works
function Interfaces() {
	return (
		<>
			<path d="M40 75h52" opacity="0.55" />
			<path d="M92 50h30a18 18 0 0 1 18 18v14a18 18 0 0 1-18 18H92z" {...fill} />
			<path d="M140 65h24M140 85h24" strokeWidth="5" />
			<rect x="205" y="30" width="90" height="90" rx="12" {...fill} />
			<circle cx="250" cy="75" r="30" />
			<path d="M240 65h20M240 85h20" strokeWidth="5" />
		</>
	);
}

// Two independent people who know each other
function Association() {
	return (
		<>
			<Person x={100} y={66} />
			<Person x={260} y={66} />
			<path d="M136 68h88M144 61l-8 7 8 7M216 61l8 7-8 7" />
			<Label x={100} y={112}>Teacher</Label>
			<Label x={260} y={112}>Student</Label>
		</>
	);
}

// Players belong to a team, and one can leave it
function Aggregation() {
	return (
		<>
			<rect x="50" y="30" width="170" height="90" rx="12" strokeDasharray="5 5" />
			<Person x={90} y={70} />
			<Person x={135} y={70} />
			<Person x={180} y={70} />
			<Label x={135} y={110}>Team</Label>
			<path d="M232 72h30M255 65l7 7-7 7" opacity="0.55" />
			<Person x={295} y={70} />
		</>
	);
}

// A car and the engine it owns
function Composition() {
	return (
		<>
			<path
				d="M75 104H62a6 6 0 0 1-6-6V82a10 10 0 0 1 8-10l42-8 28-26a16 16 0 0 1 11-4h64a18 18 0 0 1 14 7l22 27 38 8a14 14 0 0 1 11 14v8a6 6 0 0 1-6 6h-13M119 104h118"
				{...fill}
			/>
			<path d="M182 34v32M112 66h132" opacity="0.4" />
			<circle cx="97" cy="104" r="20" fill="#25173a" />
			<circle cx="97" cy="104" r="7" />
			<circle cx="259" cy="104" r="20" fill="#25173a" />
			<circle cx="259" cy="104" r="7" />
			<rect x="133" y="74" width="80" height="24" rx="4" fill="currentColor" fillOpacity="0.35" />
			<Label x={173} y={90}>Engine</Label>
		</>
	);
}

export default {
	"classes-and-objects": ClassesAndObjects,
	encapsulation: Encapsulation,
	abstraction: Abstraction,
	inheritance: Inheritance,
	polymorphism: Polymorphism,
	interfaces: Interfaces,
	association: Association,
	aggregation: Aggregation,
	composition: Composition,
};
