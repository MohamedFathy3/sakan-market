import "server-only";
import { userPresenter, userRepository } from "@/features/auth/server";
import { store } from "@/lib/server/store";
import { PointsService } from "./points.service";

export const pointsService = new PointsService(userRepository, () => store.listings, userPresenter, () => store.pointsLog);
