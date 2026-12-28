import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { analyzeCode } from "../api/codeAnalyzer";
import { AnalysisResult } from "../components/CodeAnalyzer/AnalysisResult";
import { CodeEditor } from "../components/CodeAnalyzer/CodeEditor";
import { EXAMPLE_CODE, EXAMPLE_RESULT } from "../components/CodeAnalyzer/example";
import { LanguageMenu } from "../components/CodeAnalyzer/LanguageMenu";
import { detectLanguage } from "../components/CodeAnalyzer/languages";
import { Button } from "../components/ui/button";

const MAX_CODE_LENGTH = 10000;
const EXAMPLE = { code: EXAMPLE_CODE, result: EXAMPLE_RESULT };

export default function CodeAnalyzer() {
	const [code, setCode] = useState("");
	const [chosenLanguage, setChosenLanguage] = useState(null);
	const [analysis, setAnalysis] = useState(null);
	const [loading, setLoading] = useState(false);
	const resultRef = useRef(null);
	const isTooLong = code.length > MAX_CODE_LENGTH;
	const canAnalyze = code.trim() && !isTooLong && !loading;
	const result = analysis?.result;
	const isMarked = analysis?.code === code && !loading;

	useEffect(() => {
		document.title = "Code Analyzer | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	const show = (nextAnalysis) => {
		setCode(nextAnalysis?.code || "");
		setAnalysis(nextAnalysis);
		setChosenLanguage(null);
	};

	const analyze = async () => {
		if (!canAnalyze) return;
		setLoading(true);
		resultRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
		try {
			setAnalysis({ code, result: await analyzeCode(code) });
		} catch (error) {
			const { message, error: reason } = error.response?.data || {};
			toast.error(message || reason || "Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="mx-auto min-h-svh w-full max-w-7xl px-5 pt-28 pb-20 text-neutral-300">
			<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
				Code Analyzer
			</h1>
			<p className="mt-3 text-neutral-400">
				Paste your solution and see how fast it is.
			</p>

			<div className="mt-8 grid grid-cols-1 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 lg:min-h-[36rem] lg:grid-cols-[minmax(0,1fr)_23rem]">
				<section aria-label="Your code" className="flex min-w-0 flex-col">
					<div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-800 px-5">
						<LanguageMenu
							value={chosenLanguage || detectLanguage(code)}
							onChange={setChosenLanguage}
						/>
						<div className="flex items-center gap-5">
							<Button
								variant="link"
								onClick={() => show(code ? null : EXAMPLE)}
								disabled={loading}
								className="h-auto cursor-pointer p-0 font-normal text-neutral-400 hover:text-neutral-100 hover:no-underline"
							>
								{code ? "Clear" : "Try an example"}
							</Button>
							<Button
								size="sm"
								onClick={analyze}
								disabled={!canAnalyze}
								className="cursor-pointer rounded-lg bg-neutral-100 px-4 text-black hover:bg-neutral-300"
							>
								{loading ? "Analyzing" : "Analyze"}
							</Button>
						</div>
					</div>
					<div className="relative min-h-80 flex-1">
						<CodeEditor
							value={code}
							onChange={setCode}
							onSubmit={analyze}
							language={chosenLanguage || detectLanguage(code)}
							slowestLine={isMarked ? result?.slowestLine : null}
							cost={result?.timeComplexity}
						/>
					</div>
					{isTooLong ? (
						<p
							role="alert"
							className="border-t border-neutral-800 px-5 py-3 text-sm text-red-400"
						>
							{code.length.toLocaleString("en-IN")} of{" "}
							{MAX_CODE_LENGTH.toLocaleString("en-IN")} characters. Please shorten
							it.
						</p>
					) : (
						<p className="hidden border-t border-neutral-800 px-5 py-3 text-sm text-neutral-500 sm:block">
							Ctrl or ⌘ + Enter to analyze
						</p>
					)}
				</section>

				<section
					ref={resultRef}
					aria-label="Result"
					className="min-w-0 scroll-mt-24 scroll-mb-5 border-t border-neutral-800 lg:border-t-0 lg:border-l"
				>
					<AnalysisResult result={result} loading={loading} />
				</section>
			</div>
		</div>
	);
}
