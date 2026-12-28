import { useState } from "react";
import { toast } from "sonner";

const COPIED_TIME = 2000;

export const useCopy = (text) => {
	const [copied, setCopied] = useState(false);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), COPIED_TIME);
		} catch {
			toast.error("Couldn't copy it. Please select the text instead.");
		}
	};

	return { copied, copy };
};
