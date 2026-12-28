import { useEffect, useState } from "react";
import { getUserProgress } from "../../api/questionProgress";
import { CompanyProgress } from "../../components/Profile/CompanyProgress";
import { LearnProgress } from "../../components/Profile/LearnProgress";
import { PlanCard } from "../../components/Profile/PlanCard";
import { ProfileHeader } from "../../components/Profile/ProfileHeader";
import { ImportLink } from "../../components/Sheet/ImportLink";
import { ProgressCard } from "../../components/Sheet/ProgressCard";
import { useProgressSync } from "../../components/Sheet/useProgressSync";
import { useUserContext } from "../../context/context";

export default function Profile() {
	const { userData } = useUserContext();
	const synced = useProgressSync();
	const [progress, setProgress] = useState(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "Profile | NextLeet";
	}, []);

	useEffect(() => {
		if (synced)
			getUserProgress()
				.then(setProgress)
				.catch(() => setFailed(true));
	}, [synced]);

	return (
		<div className="mx-auto min-h-svh w-full max-w-7xl px-5 pt-28 pb-20 text-neutral-300">
			<ProfileHeader user={userData.user} />
			<div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
				<aside className="space-y-4 lg:order-last">
					<PlanCard subscription={userData.subscription} />
					{!failed && (
						<div>
							<ProgressCard progress={progress?.questions} />
							<ImportLink />
						</div>
					)}
				</aside>
				<div className="space-y-10">
					{failed ? (
						<p className="text-neutral-400">
							Couldn&apos;t load your progress. Please refresh the page.
						</p>
					) : (
						<CompanyProgress companies={progress?.companies} />
					)}
					<LearnProgress />
				</div>
			</div>
		</div>
	);
}
