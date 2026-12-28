import { NavLink } from "react-router-dom";
import { ChartNoAxesColumn, CreditCard, Import, UserRound } from "lucide-react";
import { Button } from "../ui/button";
import { LogoutButton } from "./LogoutButton";

const PAGES = [
	{ to: "/settings/progress", label: "Progress", Icon: ChartNoAxesColumn },
	{ to: "/settings/account", label: "Account", Icon: UserRound },
	{ to: "/settings/plan", label: "Plan", Icon: CreditCard },
	{ to: "/settings/leetcode", label: "LeetCode", Icon: Import },
];

export const SettingsNav = () => (
	<nav
		aria-label="Settings"
		className="flex border-b border-neutral-800 md:sticky md:top-24 md:flex-col md:gap-1 md:border-0"
	>
		{PAGES.map(({ to, label, Icon }) => (
			<Button
				key={to}
				asChild
				variant="ghost"
				className="h-10 flex-1 gap-3 rounded-none border-b-2 border-transparent px-2 font-normal text-neutral-400 hover:bg-transparent hover:text-neutral-100 aria-[current=page]:border-yellow-500 aria-[current=page]:text-neutral-100 md:flex-none md:justify-start md:rounded-lg md:border-0 md:px-3 md:hover:bg-neutral-900 md:aria-[current=page]:bg-neutral-800 dark:hover:bg-transparent md:dark:hover:bg-neutral-900"
			>
				<NavLink to={to}>
					<Icon className="hidden size-4 md:block" />
					{label}
				</NavLink>
			</Button>
		))}
		<LogoutButton className="hidden md:mt-4 md:flex" />
	</nav>
);
