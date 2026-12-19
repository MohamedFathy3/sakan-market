import "server-only";
import { store } from "@/lib/server/store";
import { AuthService } from "./auth.service";
import { PartnerDiscount } from "./partner-discount";
import { passwordHasher } from "./password-hasher";
import { SessionManager } from "./session-manager";
import { UserPresenter } from "./user-presenter";
import { InMemoryUserRepository } from "./user.repository";

// Composition root للحسابات: هنا بس بنوصّل التنفيذات ببعض
export const userRepository = new InMemoryUserRepository(() => store.users);
export const partnerDiscount = new PartnerDiscount(userRepository);
export const userPresenter = new UserPresenter(partnerDiscount);
export const authService = new AuthService(userRepository, passwordHasher, userPresenter);
export const sessionManager = new SessionManager(userRepository, userPresenter);

export const getSessionUser = () => sessionManager.currentUser();
