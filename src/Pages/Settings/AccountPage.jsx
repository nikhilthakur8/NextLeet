import { LogoutButton } from "../../components/Settings/LogoutButton";
import { NameForm } from "../../components/Settings/NameForm";
import { useUserContext } from "../../context/context";

export default function AccountPage() {
	const { user } = useUserContext().userData;

	return (
		<div className="max-w-lg space-y-6">
			<img
				src={
					user.picture ||
					`https://api.dicebear.com/9.x/pixel-art/svg?seed=${user.name}`
				}
				alt=""
				referrerPolicy="no-referrer"
				className="size-20 rounded-full bg-neutral-800 object-cover"
			/>
			<NameForm />
			<div>
				<h2 className="text-sm text-neutral-400">Email</h2>
				<p className="mt-1 break-all text-neutral-100">{user.email}</p>
			</div>
			<LogoutButton className="-ml-3 md:hidden" />
		</div>
	);
}
