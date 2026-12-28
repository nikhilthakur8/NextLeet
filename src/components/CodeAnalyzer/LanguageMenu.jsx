import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { LANGUAGES } from "./languages";

export const LanguageMenu = ({ value, onChange }) => (
	<Select value={value} onValueChange={onChange}>
		<SelectTrigger
			size="sm"
			aria-label="Language"
			className="-ml-2 cursor-pointer border-0 bg-transparent px-2 text-neutral-200 shadow-none hover:bg-neutral-900 dark:bg-transparent dark:hover:bg-neutral-900"
		>
			<SelectValue />
		</SelectTrigger>
		<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
			{LANGUAGES.map(({ name }) => (
				<SelectItem key={name} value={name} className="cursor-pointer">
					{name}
				</SelectItem>
			))}
		</SelectContent>
	</Select>
);
