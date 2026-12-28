import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useUserContext } from "../../context/context";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";

export const LogoutButton = ({ className }) => {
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
		<Button
			variant="ghost"
			onClick={leave}
			disabled={leaving}
			className={cn(
				"h-10 cursor-pointer justify-start gap-3 rounded-lg px-3 font-normal text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100 dark:hover:bg-neutral-900",
				className
			)}
		>
			<LogOut className="size-4" />
			Log out
		</Button>
	);
};
