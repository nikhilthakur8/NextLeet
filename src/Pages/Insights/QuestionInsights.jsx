import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { getQuestionInsights } from "../../api/insights";
import { saveQuestionProgress } from "../../api/questionProgress";
import { CompaniesAsking } from "../../components/Insights/CompaniesAsking";
import { QuestionHeader } from "../../components/Insights/QuestionHeader";
import { SimilarQuestions } from "../../components/Insights/SimilarQuestions";
import { NoteDialog } from "../../components/Sheet/NoteDialog";
import { Skeleton } from "../../components/ui/skeleton";
import { NotFound } from "../NotFound";

const PageSkeleton = () => (
	<div role="status" aria-label="Loading the question">
		<Skeleton className="h-5 w-40 bg-neutral-800" />
		<Skeleton className="mt-4 h-9 w-3/4 bg-neutral-800 md:h-14 md:w-1/2" />
		<Skeleton className="mt-4 h-5 w-72 max-w-full bg-neutral-800" />
		<Skeleton className="mt-6 h-10 w-64 bg-neutral-800" />
		<div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
			<Skeleton className="h-96 rounded-xl bg-neutral-900" />
			<Skeleton className="h-64 rounded-xl bg-neutral-900" />
		</div>
	</div>
);

const Question = ({ titleSlug }) => {
	const [question, setQuestion] = useState(null);
	const [error, setError] = useState(null);
	const [isNoteOpen, setIsNoteOpen] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0);
		getQuestionInsights(titleSlug)
			.then((question) => {
				document.title = `${question.title} | NextLeet`;
				setQuestion(question);
			})
			.catch(setError);
	}, [titleSlug]);

	const update = (changes) => setQuestion((prev) => ({ ...prev, ...changes }));

	const toggleSolved = async (isSolved) => {
		update({ isSolved });
		try {
			await saveQuestionProgress([{ titleSlug, isSolved }]);
		} catch {
			update({ isSolved: !isSolved });
			toast.error("Couldn't save your progress. Please try again.");
		}
	};

	if (error?.response?.status === 404) return <NotFound />;

	return (
		<div className="mx-auto min-h-svh w-full max-w-7xl px-5 pt-28 pb-20 text-neutral-300">
			{error && (
				<p className="py-20 text-center text-neutral-400">
					Couldn&apos;t load this question. Please refresh the page.
				</p>
			)}
			{!error && !question && <PageSkeleton />}
			{question && (
				<>
					<QuestionHeader
						question={question}
						isSolved={question.isSolved}
						hasNote={question.hasNote}
						onToggleSolved={toggleSolved}
						onOpenNote={() => setIsNoteOpen(true)}
					/>
					<div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
						<CompaniesAsking companies={question.companies} />
						{question.similarQuestions.length > 0 && (
							<SimilarQuestions questions={question.similarQuestions} />
						)}
					</div>
				</>
			)}
			{isNoteOpen && (
				<NoteDialog
					question={question}
					onSaved={(_, hasNote) => update({ hasNote })}
					onClose={() => setIsNoteOpen(false)}
				/>
			)}
		</div>
	);
};

export default function QuestionInsights() {
	const { titleSlug } = useParams();
	return <Question key={titleSlug} titleSlug={titleSlug} />;
}
