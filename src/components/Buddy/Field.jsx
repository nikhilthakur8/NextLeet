import { Label } from "../ui/label";

export const Field = ({ id, label, hint, error, children }) => (
	<div>
		<Label htmlFor={id} className="text-sm font-medium text-neutral-100">
			{label}
		</Label>
		<div className="mt-2">{children}</div>
		{(error || hint) && (
			<p
				id={`${id}-note`}
				className={`mt-2 text-sm ${error ? "text-red-400" : "text-neutral-500"}`}
			>
				{error || hint}
			</p>
		)}
	</div>
);
