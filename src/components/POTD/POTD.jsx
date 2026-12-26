import { useEffect } from "react";
import { getPotd } from "../../api/question";
import { LoadingIcon } from "../LoadingIcon";

export const POTD = () => {
	useEffect(() => {
		document.title = "Problem of the Day | NextLeet";
		getPotd()
			.then(({ titleSlug }) =>
				window.location.replace(`https://leetcode.com/problems/${titleSlug}`)
			)
			.catch(() =>
				window.location.replace("https://leetcode.com/problemset/")
			);
	}, []);

	return (
		<div className="flex h-svh flex-col items-center justify-center space-y-5 text-xl text-gray-200">
			<LoadingIcon />
			<div>Opening the Problem of the Day...</div>
		</div>
	);
};
