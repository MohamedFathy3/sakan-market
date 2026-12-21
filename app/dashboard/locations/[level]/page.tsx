import { notFound } from "next/navigation";
import { LocationsPage } from "@/features/locations/views/locations-page";
import { LOCATION_LEVEL_SLUGS } from "@/features/locations/types/location.types";

type Props = { params: Promise<{ level: string }> };

export default async function LocationLevelPage({ params }: Props) {
  const { level: slug } = await params;
  const level = LOCATION_LEVEL_SLUGS[slug as keyof typeof LOCATION_LEVEL_SLUGS];
  if (!level) notFound();
  return <LocationsPage level={level} />;
}
