let db;

// Ensure DB is ready before usage
const dbReady = new Promise((resolve, reject) => {
	const request = indexedDB.open("LeetCodeTracker", 1);

	request.onupgradeneeded = function (event) {
		const db = event.target.result;
		if (!db.objectStoreNames.contains("isDone")) {
			db.createObjectStore("isDone", { keyPath: "slug" });
		}
	};

	request.onsuccess = function (event) {
		db = event.target.result;
		resolve();
	};

	request.onerror = function (e) {
		reject(`Error opening IndexedDB: ${e.target.error}`);
	};
});

export const addDoneQuestion = async (slug, isDone) => {
	await dbReady;

	const tx = db.transaction("isDone", "readwrite");
	const store = tx.objectStore("isDone");
	store.put({ slug, isDone });

	return new Promise((resolve) => {
		tx.oncomplete = () => {
			resolve(true);
		};
	});
};
export const getAllDoneQuestions = async () => {
	await dbReady;

	const tx = db.transaction("isDone", "readonly");
	const store = tx.objectStore("isDone");

	return new Promise((resolve, reject) => {
		const request = store.getAll();
		request.onsuccess = () => {
			const result = request.result
				.map((item) => (item.isDone ? item.slug : null))
				.filter(Boolean);
			resolve(result);
		};
		request.onerror = () => reject("Error fetching questions");
	});
};
