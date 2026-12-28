import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";
import { useCopy } from "./useCopy";

export const CopyBox = ({ text }) => {
	const { copied, copy } = useCopy(text);
	const Icon = copied ? Check : Copy;

	return (
		<div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
			<div className="flex justify-end border-b border-neutral-800 px-2 py-1">
				<Button
					variant="ghost"
					onClick={copy}
					className="h-8 cursor-pointer gap-1.5 px-2 font-normal text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 dark:hover:bg-neutral-800"
				>
					<Icon className="size-4" />
					{copied ? "Copied" : "Copy"}
				</Button>
			</div>
			<pre className="max-h-56 overflow-y-auto p-4 font-mono text-sm break-words whitespace-pre-wrap text-neutral-200">
				{text}
			</pre>
		</div>
	);
};
