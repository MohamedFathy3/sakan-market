import { HomePage } from "@/components/home-page";
import { mockListings } from "@/data/mock-listings";

export default function Page() {
  return <HomePage initialListings={mockListings} />;
}
