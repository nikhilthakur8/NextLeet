const logo = (domain) =>
	`https://img.logo.dev/${domain}?token=pk_SZwSrcK7RbqFRDZt3Pe2yQ&format=png`;

export const COMPANIES = [
	{ name: "Google", slug: "google", logo: logo("google.com"), problems: 2280 },
	{ name: "Amazon", slug: "amazon", logo: logo("amazon.com"), problems: 2020 },
	{ name: "Meta", slug: "meta", logo: logo("meta.com"), problems: 1370 },
	{ name: "Microsoft", slug: "microsoft", logo: logo("microsoft.com"), problems: 1340 },
	{ name: "Bloomberg", slug: "bloomberg", logo: logo("bloomberg.com"), problems: 1200 },
	{ name: "Uber", slug: "uber", logo: logo("uber.com"), problems: 320 },
	{ name: "TikTok", slug: "tiktok", logo: logo("tiktok.com"), problems: 270 },
	{ name: "Apple", slug: "apple", logo: logo("apple.com"), problems: 270 },
	{ name: "Oracle", slug: "oracle", logo: logo("oracle.com"), problems: 270 },
];
