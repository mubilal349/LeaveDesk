import { getAuth } from "@clerk/express";

export const getCurrentUser = (req, res) => {
  const { userId, sessionId, orgId } = getAuth(req);

  return res.status(200).json({
    success: true,
    message: "Authenticated successfully.",
    data: {
      clerkUserId: userId,
      sessionId,
      organizationId: orgId || null,
    },
  });
};
