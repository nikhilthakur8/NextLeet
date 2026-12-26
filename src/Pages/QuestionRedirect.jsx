import { useNavigate, useParams } from "react-router-dom";
import { getQuestionSlugByNumber } from "../api/question";
import { useEffect, useState } from "react";
import { LoadingIcon } from "../components/LoadingIcon";
import { toast } from "sonner";
import { NotFound } from "./NotFound";
export const QuestionRedirect = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	// only question numbers redirect, like nextleet.com/1
	const [notFound, setNotFound] = useState(!/\d/.test(id));
	useEffect(() => {
		if (notFound) return;
		const fetchData = async () => {
			try {
				const titleSlug = await getQuestionSlugByNumber(id);
				if (titleSlug) {
					window.location.href = `https://leetcode.com/problems/${titleSlug}`;
				} else {
					setNotFound(true);
				}
			} catch {
				navigate("/");
				toast.error("An error occurred");
			}
		};
		fetchData();
	}, [id]);
	if (notFound) return <NotFound />;
	return (
		<div className="flex flex-col text-xl items-center space-y-5 justify-center h-svh text-gray-200">
			<LoadingIcon />
			<div>Redirecting to Question No. {id} ......</div>
		</div>
	);
};
