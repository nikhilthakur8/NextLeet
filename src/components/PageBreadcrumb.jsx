import { Fragment } from "react";
import { Link } from "react-router-dom";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "./ui/breadcrumb";
import { Skeleton } from "./ui/skeleton";

export const PageBreadcrumb = ({ links, page, className }) => (
	<Breadcrumb className={className}>
		<BreadcrumbList className="text-neutral-500">
			{links.map(({ label, to }) => (
				<Fragment key={to}>
					<BreadcrumbItem>
						<BreadcrumbLink asChild className="hover:text-neutral-100">
							<Link to={to}>{label}</Link>
						</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
				</Fragment>
			))}
			<BreadcrumbItem>
				{page ? (
					<BreadcrumbPage className="text-neutral-300">{page}</BreadcrumbPage>
				) : (
					<Skeleton className="h-4 w-16 bg-neutral-800" />
				)}
			</BreadcrumbItem>
		</BreadcrumbList>
	</Breadcrumb>
);
