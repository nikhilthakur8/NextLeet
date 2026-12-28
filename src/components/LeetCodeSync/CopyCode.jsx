import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";
import { useCopy } from "./useCopy";

export const CopyCode = ({ text }) => {
	const { copied, copy } = useCopy(text);
	const Icon = copied ? Check : Copy;

	return (
		<Button
			variant="outline"
			onClick={copy}
			aria-label={copied ? "Copied" : `Copy ${text}`}
			title={copied ? "Copied" : "Copy"}
			className="mx-0.5 h-7 cursor-pointer gap-2 rounded-md border-neutral-800 bg-neutral-900 px-2 align-middle font-mono text-sm font-normal text-neutral-100 hover:bg-neutral-800 hover:text-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
		>
			{text}
			<Icon className="size-3.5 text-neutral-400" />
		</Button>
	);
};
