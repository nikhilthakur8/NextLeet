import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { CopyBox } from "./CopyBox";
import { SETUPS, ZIP_URL } from "./setup";

export const DownloadSetup = () => {
	const [selected, setSelected] = useState(SETUPS[0].value);
	const { value, help, text } = SETUPS.find(({ value }) => value === selected);

	return (
		<Tabs value={selected} onValueChange={setSelected} className="gap-3">
			<TabsList className="bg-neutral-900">
				{SETUPS.map(({ value, label }) => (
					<TabsTrigger
						key={value}
						value={value}
						className="cursor-pointer px-4 data-[state=active]:bg-neutral-700"
					>
						{label}
					</TabsTrigger>
				))}
			</TabsList>
			<p>{help}</p>
			<CopyBox key={value} text={text} />
			<p className="text-sm">
				Or{" "}
				<a href={ZIP_URL} className="text-neutral-200 underline">
					download the zip
				</a>{" "}
				and unzip it.
			</p>
		</Tabs>
	);
};
