import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getAllCompanies } from "../../api/companies";
import { addFavorites, getFavorites, removeFavorite } from "../../api/favorites";
import { useUserContext } from "../../context/context";

const OLD_STORAGE_KEY = "favoriteCompanies";

const moveOldFavorites = async () => {
	const names = JSON.parse(localStorage.getItem(OLD_STORAGE_KEY));
	if (names?.length) {
		const companies = await getAllCompanies();
		const slugs = names
			.map((name) => companies.find((company) => company.name === name)?.slug)
			.filter(Boolean);
		if (slugs.length) await addFavorites(slugs);
	}
	localStorage.removeItem(OLD_STORAGE_KEY);
};

export const useFavorites = () => {
	const { userData } = useUserContext();
	const userId = userData?.user?._id;
	const navigate = useNavigate();
	const [favorites, setFavorites] = useState([]);
	const [loaded, setLoaded] = useState(false);

	useEffect(() => {
		if (!userId) return;
		moveOldFavorites()
			.then(getFavorites)
			.then((companies) => {
				setFavorites(companies);
				setLoaded(true);
			})
			.catch(() => toast.error("Couldn't load your favourites."));
	}, [userId]);

	const isFavorite = (company) =>
		favorites.some(({ slug }) => slug === company.slug);
	const add = (company) => setFavorites((prev) => [...prev, company]);
	const remove = (company) =>
		setFavorites((prev) => prev.filter(({ slug }) => slug !== company.slug));

	const toggleFavorite = async (company) => {
		if (!userId) return navigate("/login");
		const removing = isFavorite(company);
		const [change, undo] = removing ? [remove, add] : [add, remove];
		change(company);
		try {
			await (removing
				? removeFavorite(company.slug)
				: addFavorites([company.slug]));
		} catch {
			undo(company);
			toast.error("Couldn't save your favourite. Please try again.");
		}
	};

	return {
		favorites,
		isFavorite,
		toggleFavorite,
		disabled: Boolean(userId) && !loaded,
	};
};
