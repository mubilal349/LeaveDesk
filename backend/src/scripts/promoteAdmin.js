import { clerkClient } from "@clerk/express";
import prisma from "../config/database.js";

const clerkUserId = process.argv[2];

const promoteFirstAdmin = async () => {
  if (!clerkUserId) {
    throw new Error("Usage: node src/scripts/promoteAdmin.js <clerkUserId>");
  }

  // Retrieve the account from Clerk.
  const clerkUser = await clerkClient.users.getUser(clerkUserId);

  const primaryEmail =
    clerkUser.emailAddresses.find(
      (email) => email.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress || clerkUser.emailAddresses[0]?.emailAddress;

  if (!primaryEmail) {
    throw new Error("The Clerk account must have an email address.");
  }

  const firstName =
    clerkUser.firstName?.trim() || primaryEmail.split("@")[0] || "Employee";

  const lastName = clerkUser.lastName?.trim() || "Employee";

  const imageUrl = clerkUser.imageUrl || null;

  // Create the first administrator or promote an existing profile.
  const employee = await prisma.$transaction(async (tx) => {
    const existingAdmin = await tx.user.findFirst({
      where: { role: "ADMIN" },
      select: { clerkUserId: true },
    });

    if (existingAdmin && existingAdmin.clerkUserId !== clerkUserId) {
      throw new Error(
        "An administrator already exists. First-admin setup is not allowed.",
      );
    }

    const existingEmployee = await tx.user.findUnique({
      where: { clerkUserId },
      select: { status: true },
    });

    if (existingEmployee?.status === "INACTIVE") {
      throw new Error("Cannot promote an inactive employee.");
    }

    return tx.user.upsert({
      where: { clerkUserId },
      create: {
        clerkUserId,
        firstName,
        lastName,
        email: primaryEmail.toLowerCase(),
        imageUrl,
        role: "ADMIN",
      },
      update: {
        firstName,
        lastName,
        email: primaryEmail.toLowerCase(),
        imageUrl,
        role: "ADMIN",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
      },
    });
  });

  console.log("\nFirst administrator setup completed:");
  console.table(employee);
};

try {
  await promoteFirstAdmin();
} catch (error) {
  console.error("\nAdministrator setup failed:");
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
