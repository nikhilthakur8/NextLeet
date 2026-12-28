import { CompanyLogo } from "../Sheet/CompanyLogo";
import { ProgressRows, RowSkeletons } from "./ProgressRows";
import { Section } from "./Section";

const toRow = ({ name, slug, website, solved, total }) => ({
	to: `/sheet/${slug}`,
	icon: <CompanyLogo website={website} className="size-7 rounded-md" />,
	name,
	done: solved,
	total,
});

export const CompanyProgress = ({ companies }) => (
	<Section
		title="Your companies"
		linkLabel="Find a company"
		linkTo="/search/sheet"
	>
		{!companies && <RowSkeletons />}
		{companies?.length === 0 && (
			<p className="rounded-lg bg-neutral-900 p-5 text-neutral-400">
				Star the companies you&apos;re preparing for, and they show up here.
			</p>
		)}
		{companies?.length > 0 && <ProgressRows rows={companies.map(toRow)} />}
	</Section>
);
