import { useCallback, useEffect, useMemo, useState } from "react";
import { getAllCompanies } from "../../api/companies";

export const useCompanies = () => {
	const [companies, setCompanies] = useState([]);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		getAllCompanies()
			.then(setCompanies)
			.catch(() => setFailed(true));
	}, []);

	const bySlug = useMemo(
		() => new Map(companies.map((company) => [company.slug, company])),
		[companies]
	);
	const findCompany = useCallback(
		(slug) => bySlug.get(slug) || { slug, name: slug },
		[bySlug]
	);

	return { companies, failed, findCompany };
};
