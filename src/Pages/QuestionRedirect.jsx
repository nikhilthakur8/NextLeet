import { useNavigate, useParams } from "react-router-dom";
import { getQuestionSlugByNumber } from "../api/question";
import { useEffect } from "react";
import { LoadingIcon } from "../components/LoadingIcon";
import { toast } from "sonner";
export const QuestionRedirect = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	useEffect(() => {
		const fetchData = async () => {
			try {
				const titleSlug = await getQuestionSlugByNumber(id);
				if (titleSlug) {
					window.location.href = `https://leetcode.com/problems/${titleSlug}`;
				} else {
					navigate("/");
					toast.error("Question not found");
					return;
				}
			} catch (error) {
				navigate("/");
				toast.error("An error occurred");
			}
		};
		fetchData();
	}, [id]);
	return (
		<div className="flex flex-col text-xl items-center space-y-5 justify-center h-svh text-gray-200">
			<LoadingIcon />
			<div>Redirecting to Question No. {id} ......</div>
		</div>
	);
};
