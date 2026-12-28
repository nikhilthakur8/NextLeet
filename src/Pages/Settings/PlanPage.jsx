import { PlanCard } from "../../components/Settings/PlanCard";
import { useUserContext } from "../../context/context";

export default function PlanPage() {
	const { userData } = useUserContext();
	return (
		<div className="max-w-lg">
			<PlanCard subscription={userData.subscription} />
		</div>
	);
}
