import "server-only";
import { ListingFilter, type AvailabilityChecker } from "../domain/listing-filter";
import { PublicListingPresenter } from "../domain/public-listing-presenter";
import type { ListingReader } from "../repositories/listing.repository";
import type { Listing, ListingFilters } from "../types/listing.types";
import { searchListings } from "./listing-search";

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

  // صفحة النتايج. ids: لو الصفحة لوحدات معينة بس (زي وحدات المسوق)
  async search(filters: ListingFilters, ids?: string[]) {
    const published = this.sortAndPresent((await this.reader.findAll()).filter((l) => PublicListingPresenter.isPublic(l) && (!ids || ids.includes(l.id))));
    return {
      cities: [...new Set(published.map((listing) => listing.city))],
      phases: [...new Set(published.flatMap((listing) => (listing.phase ? [listing.phase] : [])))],
      result: searchListings(published, filters, this.availability),
    };
  }

  private filterAndPresent(published: Listing[], filters: ListingFilters) {
    return this.sortAndPresent(new ListingFilter(filters, this.availability).apply(published));
  }

  private sortAndPresent(listings: Listing[]) {
    return [...listings]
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
