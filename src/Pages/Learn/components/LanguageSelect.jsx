import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

export function LanguageSelect({ languages, value, onChange, className = "" }) {
	if (!languages) return null;
	return (
		<Select value={value} onValueChange={onChange}>
			<SelectTrigger
				size="sm"
				aria-label="Programming language"
				className={`cursor-pointer rounded-full border-neutral-700 bg-neutral-900 text-xs text-neutral-200 hover:bg-neutral-800 ${className}`}
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
				{languages.map(({ slug, name }) => (
					<SelectItem
						key={slug}
						value={slug}
						className="cursor-pointer focus:bg-neutral-800 focus:text-white"
					>
						{name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
