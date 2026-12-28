import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useUserContext } from "../../context/context";
import { Button } from "../ui/button";

export const ProfileHeader = ({ user }) => {
	const { logout } = useUserContext();
	const navigate = useNavigate();
	const [leaving, setLeaving] = useState(false);

	const leave = async () => {
		setLeaving(true);
		await logout();
		setLeaving(false);
		navigate("/");
	};

	return (
		<header className="flex items-center gap-4">
			<img
				src={
					user.picture ||
					`https://api.dicebear.com/9.x/pixel-art/svg?seed=${user._id}`
				}
				alt=""
				referrerPolicy="no-referrer"
				className="size-14 shrink-0 rounded-full bg-neutral-800 object-cover md:size-20"
			/>
			<div className="min-w-0 flex-1">
				<h1 className="text-3xl leading-tight break-words font-bold text-neutral-100 md:text-5xl md:leading-tight">
					{user.name}
				</h1>
				<p className="mt-0.5 truncate text-neutral-400">{user.email}</p>
			</div>
			<Button
				variant="outline"
				onClick={leave}
				disabled={leaving}
				aria-label="Log out"
				className="h-9 cursor-pointer rounded-lg border-neutral-800 bg-transparent font-normal text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
			>
				<LogOut className="size-4" />
				<span className="hidden sm:inline">Log out</span>
			</Button>
		</header>
	);
};
