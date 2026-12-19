import type { Listing } from "../types/listing.types";

export type OwnerNameResolver = (ownerId: string) => string | undefined;

// اللي بيطلع للعامة: من غير العمولة وبيانات الدفع، واسم المالك بس
export class PublicListingPresenter {
  constructor(private readonly ownerName: OwnerNameResolver) {}

  present(listing: Listing): Listing {
    return {
      ...listing,
      commission: undefined,
      terms: listing.terms && { ...listing.terms, instapay: "", wallet: "", bank: "" },
      ownerName: listing.ownerName ?? this.ownerName(listing.ownerId),
    };
  }

  // الإعلان لازم يكون منشور وظاهر عشان العامة تشوفه
  static isPublic(listing: Listing) {
    return listing.status === "approved" && !listing.hidden;
  }

  // Elite أولاً ثم المميز، وباقي الترتيب زي ما هو
  static rank(listing: Listing) {
    return Number(!!listing.elite) * 2 + Number(!!listing.featured);
  }
}
