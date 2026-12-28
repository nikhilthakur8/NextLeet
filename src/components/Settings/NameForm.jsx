import { useState } from "react";
import { toast } from "sonner";
import { saveName } from "../../api/profile";
import { useUserContext } from "../../context/context";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/text-input";

export const NameForm = () => {
	const { userData, login } = useUserContext();
	const { user } = userData;
	const [name, setName] = useState(user.name);
	const [saving, setSaving] = useState(false);
	const isUnchanged = name.trim() === user.name;

	const save = async (event) => {
		event.preventDefault();
		setSaving(true);
		try {
			const savedName = await saveName(name);
			login({ ...userData, user: { ...user, name: savedName } });
			setName(savedName);
			toast.success("Name saved");
		} catch {
			toast.error("Couldn't save your name. Please try again.");
		} finally {
			setSaving(false);
		}
	};

	return (
		<form onSubmit={save}>
			<Label htmlFor="name" className="font-normal text-neutral-400">
				Name
			</Label>
			<div className="mt-2 flex gap-2">
				<Input
					id="name"
					value={name}
					onChange={(event) => setName(event.target.value)}
					maxLength={60}
					autoComplete="name"
					required
					className="h-10 rounded-lg border-neutral-800 bg-neutral-900 text-neutral-100 focus-visible:border-neutral-500 focus-visible:ring-0 dark:bg-neutral-900"
				/>
				<Button
					type="submit"
					disabled={saving || isUnchanged || !name.trim()}
					className="h-10 cursor-pointer rounded-lg bg-neutral-100 px-5 text-black hover:bg-neutral-300"
				>
					Save
				</Button>
			</div>
		</form>
	);
};
