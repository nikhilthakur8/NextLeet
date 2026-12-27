export const questionUrl = ({ titleSlug, isPaidOnly }) =>
	isPaidOnly
		? `https://code.nextleet.com/problem/${titleSlug}/`
		: `https://leetcode.com/problems/${titleSlug}`;
