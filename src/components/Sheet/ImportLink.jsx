import { Link } from "react-router-dom";
import { Import } from "lucide-react";
import { Button } from "../ui/button";

export const ImportLink = () => (
	<Button
		asChild
		variant="outline"
		className="mt-3 hidden h-10 w-full rounded-lg border-neutral-800 bg-transparent font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 md:flex dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
	>
		<Link to="/docs/leetcode-sync">
			<Import className="size-4" />
			Import from LeetCode
		</Link>
	</Button>
);
