"use client";
import { RoleOnly } from "@/features/auth/components/can";
import { CREATORS } from "@/features/auth/domain/roles";
import { AddUnitWizard } from "@/features/listings/wizard/add-unit-wizard";

export function NewListingPage() {
  return (
    <RoleOnly roles={CREATORS}>
      <AddUnitWizard />
    </RoleOnly>
  );
}
