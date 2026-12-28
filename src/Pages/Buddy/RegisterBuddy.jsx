import { useEffect, useState } from "react";
import { getMyBuddyProfile } from "../../api/buddies";
import { BuddyForm } from "../../components/Buddy/BuddyForm";
import { PageBreadcrumb } from "../../components/PageBreadcrumb";
import { Skeleton } from "../../components/ui/skeleton";

const BREADCRUMB_LINKS = [{ label: "Coding buddies", to: "/find-buddy" }];
const FIELDS = ["username", "language", "about", "contact"];

const FormSkeleton = () => (
	<div className="mt-10 max-w-2xl space-y-7">
		{FIELDS.map((field) => (
			<div key={field}>
				<Skeleton className="h-4 w-36 bg-neutral-800" />
				<Skeleton className="mt-3 h-10 w-full bg-neutral-900" />
			</div>
		))}
	</div>
);

export default function RegisterBuddy() {
	const [status, setStatus] = useState("loading");
	const [profile, setProfile] = useState(null);

	useEffect(() => {
		document.title = "Your Buddy Profile | NextLeet";
		window.scrollTo(0, 0);
		getMyBuddyProfile()
			.then((saved) => {
				setProfile(saved);
				setStatus("ready");
			})
			.catch(() => setStatus("error"));
	}, []);

	return (
		<div className="mx-auto min-h-svh w-full max-w-5xl px-5 pt-28">
			<PageBreadcrumb links={BREADCRUMB_LINKS} page="Your profile" />
			<h1 className="mt-5 text-3xl font-bold text-neutral-100 md:text-5xl">
				{profile ? "Edit your profile" : "Join coding buddies"}
			</h1>
			<p className="mt-3 text-base text-neutral-400">
				Tell others what you&apos;re preparing for, so they can reach out.
			</p>
			{status === "loading" && <FormSkeleton />}
			{status === "error" && (
				<p className="mt-10 text-neutral-400">
					Couldn&apos;t load your profile. Please refresh the page.
				</p>
			)}
			{status === "ready" && <BuddyForm profile={profile} />}
		</div>
	);
}
