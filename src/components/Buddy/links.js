const WEB_LINK = /^https?:\/\//i;
const LEETCODE_START = /^.*leetcode\.com\/(u\/)?/i;

const CONTACT_LINKS = [
	/^(t|telegram)\.me\/\+?[\w-]{4,}$/i,
	/^discord\.gg\/[\w-]+$/i,
	/^discord(app)?\.com\/(users\/\d+|invite\/[\w-]+)$/i,
	/^(x|twitter)\.com\/(?!(home|messages|settings|explore|notifications|i)$)\w{1,15}$/i,
	/^([a-z]{2}\.)?linkedin\.com\/in\/[^/]+$/i,
	/^instagram\.com\/(?!(direct|accounts|explore)$)[\w.]+$/i,
];

export const toLink = (text = "") => {
	const link = text.trim();
	return !link || WEB_LINK.test(link) ? link : `https://${link}`;
};

export const isLink = (text) => {
	try {
		const { hostname, username } = new URL(toLink(text));
		return hostname.includes(".") && !username;
	} catch {
		return false;
	}
};

export const isContactLink = (text) => {
	try {
		const { hostname, pathname } = new URL(toLink(text));
		const host = hostname.replace(/^(www|m|mobile)\./, "");
		const address = host + pathname.replace(/\/+$/, "");
		return CONTACT_LINKS.some((pattern) => pattern.test(address));
	} catch {
		return false;
	}
};

export const toUsername = (text = "") =>
	text.trim().replace(LEETCODE_START, "").replace(/^@/, "").split("/")[0];
