import { useEffect, useState } from "react";

const getId = ({ _id, slug }) => _id ?? slug;

const appendNew = (items, pageItems) => {
	const ids = new Set(items.map(getId));
	return [...items, ...pageItems.filter((item) => !ids.has(getId(item)))];
};

export const usePagedList = (fetchPage, filters, enabled = true) => {
	const key = JSON.stringify(filters);
	const [request, setRequest] = useState({ key, page: 1, append: false });
	const [items, setItems] = useState([]);
	const [pagination, setPagination] = useState(null);
	const [status, setStatus] = useState("loading");

	useEffect(() => {
		setRequest((prev) => (prev.key === key ? prev : { key, page: 1, append: false }));
	}, [key]);

	useEffect(() => {
		if (!enabled) return;
		const controller = new AbortController();
		setStatus("loading");
		fetchPage(
			{ ...JSON.parse(request.key), page: request.page },
			controller.signal
		)
			.then(({ items: pageItems, pagination }) => {
				setItems((prev) =>
					request.append ? appendNew(prev, pageItems) : pageItems
				);
				setPagination(pagination);
				setStatus("ready");
			})
			.catch(() => {
				if (!controller.signal.aborted) setStatus("error");
			});
		return () => controller.abort();
	}, [fetchPage, request, enabled]);

	const loadPage = (page, append) => {
		setStatus("loading");
		setRequest((prev) => (prev === request ? { ...request, page, append } : prev));
	};

	const loading = status === "loading";
	const refreshing = loading && !request.append && items.length > 0;

	return {
		items,
		total: pagination?.total,
		hasMore: pagination?.hasMore,
		status,
		refreshing,
		loadingRows: loading && !refreshing,
		loadMore: (offset = items.length) =>
			loadPage(Math.floor(offset / pagination.limit) + 1, true),
		retry: () => loadPage(request.page, request.append),
	};
};
