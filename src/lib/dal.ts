import { auth } from "./auth";
import { prisma } from "./prisma";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return { ...session.user, id: session.user.id };
}

export async function canAccessOrganization(
  userId: string,
  organizationId: string
): Promise<boolean> {
  const member = await prisma.organizationMember.findUnique({
    where: {
      userId_organizationId: { userId, organizationId },
    },
  });
  return !!member;
}

export async function canAccessProject(
  userId: string,
  projectId: string
): Promise<boolean> {
  const member = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: { userId, projectId },
    },
  });
  return !!member;
}

export async function requireProjectAccess(projectId: string) {
  const user = await requireAuth();
  const hasAccess = await canAccessProject(user.id, projectId);

  if (!hasAccess) {
    throw new Error("Forbidden: You do not have access to this project");
  }
  return user;
}

export async function requireOrganizationAccess(organizationId: string) {
  const user = await requireAuth();
  const hasAccess = await canAccessOrganization(user.id, organizationId);

  if (!hasAccess) {
    throw new Error(
      "Forbidden: You do not have access to this organization"
    );
  }
  return user;
}

export async function logActivity(
  userId: string,
  entityType: string,
  entityId: string,
  action: string,
  metadata?: Record<string, unknown>
) {
  return prisma.activityLog.create({
    data: {
      userId,
      entityType,
      entityId,
      action,
      metadata: metadata ? JSON.stringify(metadata) : null,
    },
  });
}
