import { Button } from "../ui/button";
import { LoadMore } from "./LoadMore";

export const PagedListStatus = ({ list, emptyText }) => {
	const { items, status, hasMore, loadMore, retry } = list;

	if (status === "loading") return null;
	if (status === "error")
		return (
			<p className="py-10 text-center text-neutral-400">
				Couldn&apos;t load the list.{" "}
				<Button
					variant="link"
					onClick={retry}
					className="h-auto cursor-pointer p-0 text-base font-normal text-yellow-500"
				>
					Try again
				</Button>
			</p>
		);
	if (items.length === 0)
		return <p className="py-10 text-center text-neutral-400">{emptyText}</p>;
	return hasMore ? <LoadMore onVisible={loadMore} /> : null;
};
