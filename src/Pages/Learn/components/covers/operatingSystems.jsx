/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
import { Arrow, Box, Database, Label, Shade, Table, fill } from "./shapes";

// Apps, the kernel and the hardware, one on top of the other
function Introduction() {
	return (
		<>
			<Box x={90} y={18} width={52} height={30} label="app" />
			<Box x={154} y={18} width={52} height={30} label="app" />
			<Box x={218} y={18} width={52} height={30} label="app" />
			<Box x={90} y={60} width={180} height={32} label="kernel" fillOpacity={0.3} />
			<Box x={90} y={104} width={180} height={30} label="hardware" />
		</>
	);
}

// One process creates two others
function Processes() {
	return (
		<>
			<path d="M180 52v20M100 92V72h160v20" opacity="0.55" />
			<Box x={135} y={18} width={90} height={34} label="parent" />
			<Box x={55} y={92} width={90} height={34} label="child" />
			<Box x={215} y={92} width={90} height={34} label="child" />
		</>
	);
}

// Three threads inside one process
function Threads() {
	return (
		<>
			<rect x="85" y="20" width="190" height="110" rx="8" {...fill} />
			{[130, 180, 230].map((x) => (
				<path key={x} d={`M${x} 35c-16 14 16 26 0 40s16 26 0 40`} />
			))}
		</>
	);
}

// A timeline of processes on the CPU
function Scheduling() {
	return (
		<>
			<Box x={40} y={50} width={90} label="P1" />
			<Box x={130} y={50} width={45} label="P2" />
			<Box x={175} y={50} width={75} label="P1" />
			<Box x={250} y={50} width={70} label="P3" />
			<path d="M40 104h280M40 99v10M130 99v10M175 99v10M250 99v10M320 99v10" opacity="0.55" />
		</>
	);
}

// Two threads wait at one lock
function Synchronization() {
	return (
		<>
			<Arrow x={110} y={45} length={45} />
			<Arrow x={110} y={105} length={45} />
			<Box x={45} y={29} width={55} height={32} label="T1" />
			<Box x={45} y={89} width={55} height={32} label="T2" />
			<path d="M196 68V52a19 19 0 0 1 38 0v16" />
			<rect x="183" y="68" width="64" height="46" rx="6" {...fill} />
			<path d="M215 86v10" />
		</>
	);
}

// A round table with five philosophers
function ClassicProblems() {
	const at = (i, radius) => {
		const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
		return [180 + radius * Math.cos(angle), 78 + radius * Math.sin(angle)];
	};
	return (
		<>
			<circle cx="180" cy="78" r="33" {...fill} />
			{[0, 1, 2, 3, 4].map((i) => {
				const [cx, cy] = at(i, 54);
				const [x1, y1] = at(i + 0.5, 20);
				const [x2, y2] = at(i + 0.5, 30);
				return (
					<g key={i}>
						<circle cx={cx} cy={cy} r="11" {...fill} />
						<path d={`M${x1} ${y1}L${x2} ${y2}`} />
					</g>
				);
			})}
		</>
	);
}

// Two processes, each waiting for the other
function Deadlocks() {
	return (
		<>
			<Box x={55} y={57} width={70} label="P1" />
			<Box x={235} y={57} width={70} label="P2" />
			<path d="M90 57V30h180v27m-6 -7l6 7l6 -7M270 93v27H90V93m-6 7l6 -7l6 7" opacity="0.6" />
			<Label x={180} y={79}>waits</Label>
		</>
	);
}

// Pages go into frames, in any order
function Memory() {
	return (
		<>
			{[0, 1, 2].map((i) => (
				<Box key={i} x={70} y={24 + i * 36} width={70} height={30} label={`page ${i}`} />
			))}
			{[1, "", 0, 2].map((page, i) => (
				<Box key={i} x={230} y={15 + i * 31} width={60} height={27} label={page} />
			))}
			<path d="M140 39L230 90M140 75L230 28M140 111L230 121" opacity="0.55" />
		</>
	);
}

// Some pages are in RAM, and the rest are on disk
function VirtualMemory() {
	return (
		<>
			<Table x={50} y={39} columns={3} rows={4}>
				<Shade x="50" y="57" width="84" height="36" />
			</Table>
			<Label x={92} y={130}>RAM</Label>
			<path d="M160 66h60m-7 -7l7 7l-7 7M220 88h-60m7 -7l-7 7l7 7" opacity="0.55" />
			<Database x={245} y={48} />
			<Label x={273} y={136}>disk</Label>
		</>
	);
}

// A folder with two files
function Files() {
	return (
		<>
			<path d="M60 50h28l8 10h44v44H60z" {...fill} />
			<path d="M140 82h40M180 82V48h30M180 82v34h30" opacity="0.55" />
			{[24, 92].map((y) => (
				<g key={y}>
					<path d={`M212 ${y}h26l12 12v32h-38z`} {...fill} />
					<path d={`M238 ${y}v12h12M220 ${y + 22}h20M220 ${y + 31}h20`} opacity="0.55" />
				</g>
			))}
		</>
	);
}

// A disk with its arm
function Disks() {
	return (
		<>
			<circle cx="160" cy="75" r="55" {...fill} />
			<circle cx="160" cy="75" r="38" opacity="0.5" />
			<circle cx="160" cy="75" r="22" opacity="0.5" />
			<circle cx="160" cy="75" r="6" />
			<path d="M255 120L188 62" strokeWidth="3" />
			<circle cx="255" cy="120" r="8" {...fill} />
		</>
	);
}

// A list with ticks
function Revision() {
	return (
		<>
			<rect x="115" y="15" width="130" height="120" rx="6" {...fill} />
			{[42, 75, 108].map((y) => (
				<path key={y} d={`M132 ${y}l6 6l10 -12M162 ${y}h64`} />
			))}
		</>
	);
}

export default {
	"introduction-to-operating-systems": Introduction,
	processes: Processes,
	threads: Threads,
	"cpu-scheduling": Scheduling,
	synchronization: Synchronization,
	"classic-synchronization-problems": ClassicProblems,
	deadlocks: Deadlocks,
	"memory-management": Memory,
	"virtual-memory": VirtualMemory,
	"file-systems": Files,
	"disks-and-io": Disks,
	"os-interview-revision": Revision,
};
