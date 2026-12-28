import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "../../service/utils";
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
			onClick={scrollToTop}
			className={cn(
				"size-10 bg-white/10 text-neutral-200 backdrop-blur-md hover:bg-white/20 hover:text-white",
				!isVisible && "invisible translate-y-2 opacity-0"
			)}
		>
			<ArrowUp className="size-5" />
		</FloatingButton>
	);
};
