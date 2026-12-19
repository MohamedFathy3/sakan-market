import "server-only";
import { ListingFilter, type AvailabilityChecker } from "../domain/listing-filter";
import { PublicListingPresenter } from "../domain/public-listing-presenter";
import type { ListingReader } from "../repositories/listing.repository";
import type { Listing, ListingFilters } from "../types/listing.types";

// الإعلانات المنشورة للعامة: قراءة ← فلترة ← ترتيب ← إخفاء البيانات الخاصة
export class PublicListingService {
  constructor(
    private readonly reader: ListingReader,
    private readonly availability: AvailabilityChecker,
    private readonly presenter: PublicListingPresenter,
  ) {}

  async list(filters: ListingFilters = {}) {
    const published = (await this.reader.findAll()).filter(PublicListingPresenter.isPublic);
    return this.filterAndPresent(published, filters);
  }

  async listWithFacets(filters: ListingFilters = {}) {
    const published = (await this.reader.findAll()).filter(PublicListingPresenter.isPublic);
    return {
      cities: [...new Set(published.map((listing) => listing.city))],
      phases: [...new Set(published.flatMap((listing) => (listing.phase ? [listing.phase] : [])))],
      listings: this.filterAndPresent(published, filters),
    };
  }

  private filterAndPresent(published: Listing[], filters: ListingFilters) {
    return new ListingFilter(filters, this.availability)
      .apply(published)
      .sort((a, b) => PublicListingPresenter.rank(b) - PublicListingPresenter.rank(a))
      .map((listing) => this.presenter.present(listing));
  }

  // لإعلان جاي من مصدر تاني (زي الـ API الداخلي) ومحتاج يتحول لنسخة العامة
  present(listing: Listing) {
    return PublicListingPresenter.isPublic(listing) ? this.presenter.present(listing) : null;
  }

  async get(id: string) {
    const listing = await this.reader.findById(id);
    return listing && PublicListingPresenter.isPublic(listing) ? this.presenter.present(listing) : null;
  }
}
