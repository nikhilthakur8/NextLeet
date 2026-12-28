import { LANGUAGE_NAMES } from "./languages";

export const getBuddyInfo = ({ leetcodeData, preferredLanguage }) => {
	const { username, realName, userAvatar } = leetcodeData.profile;
	const { easySolved = 0, mediumSolved = 0, hardSolved = 0 } =
		leetcodeData.stats || {};
	return {
		username,
		name: realName || username,
		avatar: userAvatar,
		language: LANGUAGE_NAMES[preferredLanguage] || preferredLanguage,
		solved: easySolved + mediumSolved + hardSolved,
		levels: [
			{ name: "Easy", count: easySolved },
			{ name: "Medium", count: mediumSolved },
			{ name: "Hard", count: hardSolved },
		],
	};
};
