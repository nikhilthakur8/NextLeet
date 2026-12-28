import { Link } from "react-router-dom";
import { Users } from "lucide-react";

export const BuddyLink = ({ company }) =>
	company && (
		<Link
			to={`/find-buddy?company=${company.slug}`}
			className="mt-3 flex items-center gap-3 rounded-lg border border-neutral-800 px-3 py-2.5 text-sm transition-colors hover:bg-neutral-900"
		>
			<Users className="size-4 shrink-0 text-neutral-400" />
			<span className="min-w-0">
				<span className="block truncate text-neutral-400">
					Preparing for {company.name}?
				</span>
				<span className="text-neutral-100">Find a buddy</span>
			</span>
		</Link>
	);
