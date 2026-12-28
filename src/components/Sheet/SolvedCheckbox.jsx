import { Checkbox } from "../ui/checkbox";

export const SolvedCheckbox = ({ title, checked, onChange }) => (
	<Checkbox
		checked={checked}
		onCheckedChange={onChange}
		aria-label={`Mark ${title} as solved`}
		className="relative flex size-5 cursor-pointer items-center justify-center rounded-full border-neutral-600 after:absolute after:-inset-2 hover:border-neutral-400 data-[state=checked]:border-green-500 data-[state=checked]:bg-green-500 data-[state=checked]:text-black dark:data-[state=checked]:border-green-500 dark:data-[state=checked]:bg-green-500"
	/>
);
