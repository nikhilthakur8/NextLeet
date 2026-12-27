import { useIntersectionObserver } from "usehooks-ts";

export const LoadMore = ({ onVisible }) => {
	const { ref } = useIntersectionObserver({
		rootMargin: "100000px 0px 600px",
		onChange: (isVisible) => isVisible && onVisible(),
	});

	return <div ref={ref} />;
};
