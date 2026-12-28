import { FeatureRequestButton } from "./FeatureRequestButton";
import { ScrollToTop } from "./ScrollToTop";

export const FloatingButtons = () => (
	<div className="pointer-events-none fixed right-5 bottom-5 z-40 flex flex-col gap-2 *:pointer-events-auto md:right-8 md:bottom-8">
		<ScrollToTop />
		<FeatureRequestButton />
	</div>
);
