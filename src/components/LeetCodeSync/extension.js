const EXTENSION_ID = "ednaheffcjabdliemenagbcdhjggmlai";

export const readSolvedQuestions = () =>
	new Promise((resolve) => {
		const runtime = window.chrome?.runtime;
		if (!runtime?.sendMessage) {
			resolve({ error: "not-installed" });
			return;
		}
		runtime.sendMessage(
			EXTENSION_ID,
			{ type: "get-solved-questions" },
			(response) => {
				const isMissing = runtime.lastError || !response;
				resolve(isMissing ? { error: "not-installed" } : response);
			}
		);
	});
