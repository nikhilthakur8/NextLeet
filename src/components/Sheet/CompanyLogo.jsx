import { cn } from "../../service/utils";

export const CompanyLogo = ({ website, className }) => (
	<img
		src={`https://img.logo.dev/${website}?token=pk_SZwSrcK7RbqFRDZt3Pe2yQ&format=png`}
		alt=""
		loading="lazy"
		className={cn("shrink-0 bg-white", className)}
	/>
);
