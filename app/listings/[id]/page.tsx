import type { Metadata } from "next";
import { listingMetadata } from "@/features/listings/server/listing-metadata";
import { ListingDetailsPage } from "@/features/listings/views/listing-details-page";

type Props = { params: Promise<{ id: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => listingMetadata((await params).id);

export default ListingDetailsPage;
