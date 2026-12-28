import { FeatureRequestButton } from "./FeatureRequestButton";
import { ScrollToTop } from "./ScrollToTop";

export const FloatingButtons = () => (
	<div className="pointer-events-none fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3 *:pointer-events-auto md:right-6 md:bottom-6">
		<ScrollToTop />
		<FeatureRequestButton />
	</div>
);
