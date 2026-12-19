import { HomePage } from "@/features/home/components/home-page";
import { publicListingService } from "@/features/listings/server";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <HomePage listings={await publicListingService.list()} />;
}
