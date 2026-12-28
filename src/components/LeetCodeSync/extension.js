const EXTENSION_IDS = [
	"efnlcfoemeonbhglejgmlmaompgelenb",
	"ednaheffcjabdliemenagbcdhjggmlai",
];
const NOT_INSTALLED = { error: "not-installed" };

const askExtension = (runtime, id) =>
	new Promise((resolve) => {
		runtime.sendMessage(id, { type: "get-solved-questions" }, (response) => {
			const isMissing = runtime.lastError || !response;
			resolve(isMissing ? NOT_INSTALLED : response);
		});
	});

export const readSolvedQuestions = async () => {
	const runtime = window.chrome?.runtime;
	if (!runtime?.sendMessage) return NOT_INSTALLED;

	for (const id of EXTENSION_IDS) {
		const response = await askExtension(runtime, id);
		if (response.error !== NOT_INSTALLED.error) return response;
	}
	return NOT_INSTALLED;
};
