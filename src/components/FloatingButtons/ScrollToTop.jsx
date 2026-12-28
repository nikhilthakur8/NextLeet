import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { FloatingButton } from "./FloatingButton";

const scrollToTop = () => {
	const reduceMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)"
	).matches;
	window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
};

export const ScrollToTop = () => {
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const update = () => setIsVisible(window.scrollY > window.innerHeight);
		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, []);

	return (
		<FloatingButton
			label="Back to top"
			icon={ArrowUp}
			onClick={scrollToTop}
			className={isVisible ? undefined : "invisible translate-y-2 opacity-0"}
		/>
	);
};
