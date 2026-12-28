import { cn } from "../../service/utils";
import { Badge } from "../ui/badge";

export const PremiumBadge = ({ className }) => (
	<Badge
		variant="secondary"
		title="Paid on LeetCode. You can open it here."
		className={cn("bg-violet-500/20 text-violet-300", className)}
	>
		Premium
	</Badge>
);
