import { useCallback, useEffect, useState } from "react";
import { getActivity, getUserProgress } from "../../api/questionProgress";
import { ActivityCard } from "../../components/Settings/ActivityCard";
import { ClearProgress } from "../../components/Settings/ClearProgress";
import { CompanyProgress } from "../../components/Settings/CompanyProgress";
import { RecentlySolved } from "../../components/Settings/RecentlySolved";
import { ProgressCard } from "../../components/Sheet/ProgressCard";
import { useProgressSync } from "../../components/Sheet/useProgressSync";

export default function ProgressPage() {
	const synced = useProgressSync();
	const [progress, setProgress] = useState(null);
	const [activity, setActivity] = useState(null);
	const [failed, setFailed] = useState(false);

	const load = useCallback(
		() =>
			Promise.all([
				getUserProgress().then(setProgress),
				getActivity().then(setActivity),
			]).catch(() => setFailed(true)),
		[]
	);

	useEffect(() => {
		if (synced) load();
	}, [synced, load]);

	if (failed)
		return (
			<p className="text-neutral-400">
				Couldn&apos;t load your progress. Please refresh the page.
			</p>
		);

	return (
		<div className="min-w-0 space-y-10">
			<div className="space-y-4">
				<ProgressCard progress={progress?.questions} isWide />
				<ActivityCard solvedDates={activity?.solvedDates} />
			</div>
			<RecentlySolved questions={activity?.recent} />
			<CompanyProgress companies={progress?.companies} />
			{progress && <ClearProgress onClear={load} />}
		</div>
	);
}
