import { useRef, useState } from "react";

const HIDE_DELAY = 800; // ms after the last scroll

// A sticky sidebar whose scrollbar shows only while it is being scrolled.
export function ScrollArea({ className, children }) {
	const [scrolling, setScrolling] = useState(false);
	const timer = useRef(null);

	const handleScroll = () => {
		setScrolling(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setScrolling(false), HIDE_DELAY);
	};

	return (
		<aside
			onScroll={handleScroll}
			className={`sd-side ${scrolling ? "is-scrolling" : ""} ${className}`}
		>
			{children}
		</aside>
	);
}
