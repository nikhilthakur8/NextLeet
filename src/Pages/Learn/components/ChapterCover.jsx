import dbms from "./covers/dbms";
import oop from "./covers/oop";
import operatingSystems from "./covers/operatingSystems";
import sql from "./covers/sql";
import systemDesign from "./covers/systemDesign";

// The drawing at the top of a chapter's card, by subject and chapter slug.
const COVERS = {
	"system-design": {
		color: "bg-[#0d2136] text-[#7db9ee]",
		drawings: systemDesign,
	},
	oop: { color: "bg-[#25173a] text-[#c3a0f0]", drawings: oop },
	dbms: { color: "bg-[#10291d] text-[#86d6ab]", drawings: dbms },
	sql: { color: "bg-[#2e210c] text-[#ecc27a]", drawings: sql },
	"operating-systems": {
		color: "bg-[#33161a] text-[#f0a0a8]",
		drawings: operatingSystems,
	},
};

export function ChapterCover({ subject, chapter }) {
	const { color, drawings } = COVERS[subject.slug] || {};
	const Drawing = drawings?.[chapter.slug];
	if (!Drawing) return null;
	return (
		<div className={`mb-4 overflow-hidden rounded-lg ${color}`}>
			<svg
				viewBox="0 0 360 150"
				className="block w-full"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<Drawing />
			</svg>
		</div>
	);
}
