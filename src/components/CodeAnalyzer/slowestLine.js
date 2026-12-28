import { Decoration, EditorView, WidgetType } from "@uiw/react-codemirror";

class CostWidget extends WidgetType {
	constructor(cost) {
		super();
		this.cost = cost;
	}

	eq(other) {
		return other.cost === this.cost;
	}

	toDOM() {
		const label = document.createElement("span");
		label.className = "cm-cost";
		label.textContent = this.cost;
		label.title = "This line decides the time complexity";
		return label;
	}
}

export const markSlowestLine = (lineNumber, cost) =>
	EditorView.decorations.compute(["doc"], ({ doc }) => {
		if (!(lineNumber >= 1 && lineNumber <= doc.lines)) return Decoration.none;
		const line = doc.line(lineNumber);
		return Decoration.set([
			Decoration.line({ class: "cm-slowest-line" }).range(line.from),
			Decoration.widget({ widget: new CostWidget(cost), side: 1 }).range(line.to),
		]);
	});
