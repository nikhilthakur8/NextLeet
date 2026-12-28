import chaptersBySubject from "virtual:chapters";
import { SUBJECTS } from "../../content/subjects";
import { useProgress } from "../../Pages/Learn/useProgress";
import { ProgressRows } from "./ProgressRows";
import { Section } from "./Section";

export const LearnProgress = () => {
	const { progress } = useProgress();
	const rows = SUBJECTS.map(({ slug, title }) => {
		const chapters = chaptersBySubject[slug];
		return {
			to: `/learn/${slug}`,
			name: title,
			done: chapters.filter(({ slug }) => progress[slug]?.completed).length,
			total: chapters.length,
		};
	});

	return (
		<Section title="Chapters you finished" linkLabel="Open Learn" linkTo="/learn">
			<ProgressRows rows={rows} />
		</Section>
	);
};
