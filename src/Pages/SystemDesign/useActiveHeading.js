import { useEffect, useState } from "react";

const READING_LINE = 160; // px from the top of the window

// Returns the id of the last heading the reader has scrolled past.
export function useActiveHeading(ids) {
	const [activeId, setActiveId] = useState(null);

	useEffect(() => {
		const update = () => {
			const passed = ids.filter(
				(id) =>
					document.getElementById(id)?.getBoundingClientRect().top <=
					READING_LINE
			);
			setActiveId(passed.at(-1) || null);
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, [ids]);

	return activeId;
}
