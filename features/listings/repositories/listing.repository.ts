import type { CreateListingDto, Listing, ListingSettings, Moderation } from "../types/listing.types";

// ISP: اللي بيقرا بس (زي السيرفر العام) مش محتاج يعرف الكتابة
export interface ListingReader {
  findAll(): Promise<Listing[]>;
  findById(id: string): Promise<Listing | undefined>;
}

export interface ListingWriter {
  create(dto: CreateListingDto): Promise<Listing>;
  update(id: string, dto: CreateListingDto): Promise<Listing>;
  moderate(id: string, changes: Moderation): Promise<Listing>;
  saveSettings(id: string, changes: ListingSettings): Promise<Listing>;
  remove(id: string): Promise<null>;
}

export interface ListingRepository extends ListingReader, ListingWriter {
  findMine(): Promise<Listing[]>;
  findMarket(): Promise<Listing[]>; // الوحدات اللي السيلز بيسوّقها
}
